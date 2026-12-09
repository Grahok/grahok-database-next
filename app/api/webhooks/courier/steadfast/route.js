
import { timingSafeEqual, randomUUID } from "node:crypto";
import * as Sentry from "@sentry/nextjs";
import { connectToDatabase } from "@/lib/mongoose";
import CustomerEntry from "@/models/CustomerEntry";

export const runtime = "nodejs";

const STATUS_MAP = {
  in_review: "Confirmed",
  pending: "Shipped",
  delivered: "Delivered",
  partial_delivered: "Delivered",
  cancelled: "Cancelled",
  hold: "On Hold",
};

// --------------------------------------------------
// Logging utility
// --------------------------------------------------

function log(stage, data = {}) {
  console.log(
    JSON.stringify({
      service: "steadfast-webhook",
      timestamp: new Date().toISOString(),
      stage,
      ...data,
    })
  );
}

function logError(stage, error, data = {}) {
  console.error(
    JSON.stringify({
      service: "steadfast-webhook",
      timestamp: new Date().toISOString(),
      stage,
      error: {
        name: error?.name,
        message: error?.message,
        stack: error?.stack,
      },
      ...data,
    })
  );
}

// --------------------------------------------------
// Response utility
// --------------------------------------------------

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

// --------------------------------------------------
// Authentication
// --------------------------------------------------

function isAuthorized(authHeader) {
  const expected = process.env.STEADFAST_WEBHOOK_TOKEN;

  if (!expected) {
    log("AUTH_CONFIG_ERROR", {
      message: "STEADFAST_WEBHOOK_TOKEN is not configured",
    });

    return false;
  }

  if (!authHeader?.startsWith("Bearer ")) {
    return false;
  }

  const received = Buffer.from(authHeader.slice(7));
  const secret = Buffer.from(expected);

  return (
    received.length === secret.length &&
    timingSafeEqual(received, secret)
  );
}

// --------------------------------------------------
// Main webhook handler
// --------------------------------------------------

export async function POST(req) {
  const requestId = randomUUID();
  const startedAt = Date.now();

  let currentStage = "REQUEST_RECEIVED";
  let payload = null;

  const context = {
    requestId,
  };

  try {
    // STEP 1: Request received

    log("REQUEST_RECEIVED", {
      ...context,
      method: req.method,
      url: req.url,
      contentType: req.headers.get("content-type"),
      userAgent: req.headers.get("user-agent"),
    });

    // STEP 2: Authentication

    currentStage = "AUTH_CHECK";

    const authHeader = req.headers.get("authorization");

    const authorized = isAuthorized(authHeader);

    log("AUTH_CHECK", {
      ...context,
      authorized,
    });

    if (!authorized) {
      log("REQUEST_REJECTED", {
        ...context,
        reason: "Unauthorized",
        durationMs: Date.now() - startedAt,
      });

      return jsonResponse(
        {
          status: "error",
          message: "Unauthorized",
          requestId,
        },
        401
      );
    }

    // STEP 3: Parse request payload

    currentStage = "PAYLOAD_PARSE";

    try {
      payload = await req.json();

      log("PAYLOAD_PARSED", {
        ...context,
        notificationType: payload?.notification_type,
        consignmentId: payload?.consignment_id,
        incomingStatus: payload?.status,
        invoice: payload?.invoice,
        updatedAt: payload?.updated_at,
        payload,
      });
    } catch (error) {
      logError("PAYLOAD_PARSE_FAILED", error, context);

      return jsonResponse(
        {
          status: "error",
          message: "Invalid JSON",
          requestId,
        },
        400
      );
    }

    // STEP 4: Notification type validation

    currentStage = "NOTIFICATION_CHECK";

    if (payload?.notification_type !== "delivery_status") {
      log("NOTIFICATION_IGNORED", {
        ...context,
        receivedNotificationType: payload?.notification_type,
        expectedNotificationType: "delivery_status",
      });

      return jsonResponse({
        status: "success",
        message: "Webhook received. Notification ignored.",
        requestId,
      });
    }

    log("NOTIFICATION_VALIDATED", {
      ...context,
      notificationType: payload.notification_type,
    });

    // STEP 5: Payload validation

    currentStage = "PAYLOAD_VALIDATION";

    if (
      payload?.consignment_id === undefined ||
      payload?.consignment_id === null ||
      String(payload.consignment_id).trim() === "" ||
      typeof payload?.status !== "string" ||
      !payload.status.trim()
    ) {
      log("PAYLOAD_VALIDATION_FAILED", {
        ...context,
        consignmentId: payload?.consignment_id,
        status: payload?.status,
      });

      return jsonResponse(
        {
          status: "error",
          message: "Invalid payload",
          requestId,
        },
        400
      );
    }

    // STEP 6: Status mapping

    currentStage = "STATUS_MAPPING";

    const incomingStatus = payload.status.trim().toLowerCase();

    const newStatus = STATUS_MAP[incomingStatus];

    log("STATUS_MAPPING", {
      ...context,
      incomingStatus,
      mappedStatus: newStatus ?? null,
      mappingFound: Boolean(newStatus),
    });

    if (!newStatus) {
      log("STATUS_IGNORED", {
        ...context,
        incomingStatus,
        reason: "No matching status in STATUS_MAP",
      });

      return jsonResponse({
        status: "success",
        message: "Status ignored",
        requestId,
      });
    }

    // STEP 7: Prepare database query

    currentStage = "DATABASE_PREPARATION";

    const consignmentId = String(payload.consignment_id).trim();

    log("DATABASE_QUERY_PREPARED", {
      ...context,
      collection: CustomerEntry.collection.name,
      field: "cnNumber",
      value: consignmentId,
      mappedStatus: newStatus,
    });

    // STEP 8: Database connection

    currentStage = "DATABASE_CONNECT";

    const dbStartedAt = Date.now();

    log("DATABASE_CONNECTING", context);

    await connectToDatabase();

    log("DATABASE_CONNECTED", {
      ...context,
      durationMs: Date.now() - dbStartedAt,
      readyState: CustomerEntry.db.readyState,
    });

    // STEP 9: Find existing order

    currentStage = "ORDER_LOOKUP";

    const lookupStartedAt = Date.now();

    log("ORDER_LOOKUP_STARTED", {
      ...context,
      consignmentId,
    });

    const existingEntry = await CustomerEntry.findOne({
      cnNumber: consignmentId,
    })
      .select("_id cnNumber orderStatus")
      .lean();

    log("ORDER_LOOKUP_COMPLETED", {
      ...context,
      found: Boolean(existingEntry),
      durationMs: Date.now() - lookupStartedAt,
      entryId: existingEntry?._id?.toString() ?? null,
      cnNumber: existingEntry?.cnNumber ?? null,
      currentStatus: existingEntry?.orderStatus ?? null,
    });

    if (!existingEntry) {
      log("ORDER_NOT_FOUND", {
        ...context,
        consignmentId,
      });

      Sentry.captureMessage(
        "Steadfast webhook: entry not found",
        {
          level: "warning",
          tags: {
            webhook: "steadfast",
            stage: "ORDER_LOOKUP",
          },
          extra: {
            requestId,
            consignmentId,
            incomingStatus,
          },
        }
      );

      return jsonResponse(
        {
          status: "error",
          message: "Entry not found",
          requestId,
        },
        404
      );
    }

    // STEP 10: Update database

    currentStage = "DATABASE_UPDATE";

    const updateStartedAt = Date.now();

    log("DATABASE_UPDATE_STARTED", {
      ...context,
      entryId: existingEntry._id.toString(),
      previousStatus: existingEntry.orderStatus,
      newStatus,
    });

    const updatedEntry = await CustomerEntry.findOneAndUpdate(
      {
        _id: existingEntry._id,
        cnNumber: consignmentId,
      },
      {
        $set: {
          orderStatus: newStatus,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .select("_id cnNumber orderStatus")
      .lean();

    log("DATABASE_UPDATE_COMPLETED", {
      ...context,
      updated: Boolean(updatedEntry),
      durationMs: Date.now() - updateStartedAt,
      entryId: updatedEntry?._id?.toString() ?? null,
      previousStatus: existingEntry.orderStatus,
      expectedStatus: newStatus,
      actualStatus: updatedEntry?.orderStatus ?? null,
      statusMatched: updatedEntry?.orderStatus === newStatus,
    });

    if (!updatedEntry) {
      throw new Error(
        `Order disappeared during update. Consignment ID: ${consignmentId}`
      );
    }

    if (updatedEntry.orderStatus !== newStatus) {
      throw new Error(
        `Status mismatch. Expected: ${newStatus}, Actual: ${updatedEntry.orderStatus}`
      );
    }

    // STEP 11: Completed

    currentStage = "WEBHOOK_COMPLETED";

    const totalDuration = Date.now() - startedAt;

    log("WEBHOOK_COMPLETED", {
      ...context,
      consignmentId,
      incomingStatus,
      previousStatus: existingEntry.orderStatus,
      updatedStatus: updatedEntry.orderStatus,
      durationMs: totalDuration,
    });

    return jsonResponse({
      status: "success",
      message: "Order status updated",
      requestId,
      data: {
        consignmentId,
        previousStatus: existingEntry.orderStatus,
        newStatus: updatedEntry.orderStatus,
      },
    });

  } catch (error) {
    // STEP 12: Global error handler

    logError("WEBHOOK_FAILED", error, {
      ...context,
      failedStage: currentStage,
      consignmentId: payload?.consignment_id ?? null,
      incomingStatus: payload?.status ?? null,
      durationMs: Date.now() - startedAt,
    });

    Sentry.captureException(error, {
      tags: {
        webhook: "steadfast",
        stage: currentStage,
      },
      extra: {
        requestId,
        consignmentId: payload?.consignment_id,
        status: payload?.status,
        failedStage: currentStage,
      },
    });

    return jsonResponse(
      {
        status: "error",
        message: "Internal server error",
        requestId,
      },
      500
    );
  }
}
