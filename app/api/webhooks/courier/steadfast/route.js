import { timingSafeEqual } from "node:crypto";
import * as Sentry from "@sentry/nextjs";
import { connectToDatabase } from "@/lib/mongoose";
import CustomerEntry from "@/models/CustomerEntry";

export const runtime = "nodejs";

// Steadfast delivery status -> ORDER_STATUSES (constants/orderStatuses.js).
// Statuses not listed here (e.g. "*_approval_pending", "unknown") are acknowledged but ignored.
const STATUS_MAP = {
  in_review: "Confirmed",
  pending: "Shipped",
  delivered: "Delivered",
  partial_delivered: "Delivered",
  cancelled: "Cancelled",
  hold: "On Hold",
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-type": "application/json" },
  });
}

function isAuthorized(authHeader) {
  const expected = process.env.STEADFAST_WEBHOOK_TOKEN;
  if (!expected || !authHeader?.startsWith("Bearer ")) return false;

  const received = Buffer.from(authHeader.slice(7));
  const secret = Buffer.from(expected);

  return received.length === secret.length && timingSafeEqual(received, secret);
}

export async function POST(req) {
  if (!isAuthorized(req.headers.get("authorization"))) {
    return jsonResponse({ status: "error", message: "Unauthorized" }, 401);
  }

  let payload;
  try {
    payload = await req.json();
  } catch {
    return jsonResponse({ status: "error", message: "Invalid JSON" }, 400);
  }

  // Tracking updates carry no status change; acknowledge so Steadfast doesn't retry.
  if (payload?.notification_type !== "delivery_status") {
    return jsonResponse({ status: "success", message: "Webhook received" });
  }

  if (!payload.consignment_id || !payload.status) {
    return jsonResponse({ status: "error", message: "Invalid payload" }, 400);
  }

  const newStatus = STATUS_MAP[String(payload.status).toLowerCase()];
  if (!newStatus) {
    return jsonResponse({ status: "success", message: "Status ignored" });
  }

  try {
    await connectToDatabase();

    // cnNumber holds the Steadfast consignment_id (set when the order is sent to Steadfast).
    const entry = await CustomerEntry.findOneAndUpdate(
      { cnNumber: String(payload.consignment_id) },
      { orderStatus: newStatus },
      { new: true },
    );

    if (!entry) {
      console.error("Steadfast webhook: entry not found", payload.consignment_id);
      Sentry.captureMessage("Steadfast webhook: entry not found", {
        level: "warning",
        tags: { webhook: "steadfast" },
        extra: { consignmentId: payload.consignment_id, status: payload.status },
      });
      return jsonResponse({ status: "error", message: "Entry not found" }, 404);
    }

    return jsonResponse({ status: "success", message: "Order status updated" });
  } catch (error) {
    console.error("Steadfast webhook error:", error);
    Sentry.captureException(error, {
      tags: { webhook: "steadfast" },
      extra: { consignmentId: payload?.consignment_id, status: payload?.status },
    });
    return jsonResponse({ status: "error", message: "Internal server error" }, 500);
  }
}
