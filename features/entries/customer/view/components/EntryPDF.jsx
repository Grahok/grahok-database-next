
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  Font,
} from "@react-pdf/renderer";
import formatDate from "@/utils/formatDate";

Font.register({
  family: "SolaimanLipi",
  fonts: [
    {
      src: "/fonts/SolaimanLipi_22-02-2012.ttf",
      fontWeight: "normal",
    },
    {
      src: "/fonts/SolaimanLipi_Bold_10-03-12.ttf",
      fontWeight: "bold",
    },
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: 18,
    fontSize: 8.5,
    fontFamily: "SolaimanLipi",
    flexDirection: "row",
    backgroundColor: "#f8faf8",
  },
  half: {
    flex: 1,
    paddingHorizontal: 12,
    flexDirection: "column",
  },
  divider: {
    width: 1,
    borderLeftWidth: 1,
    borderLeftColor: "#bdcbc5",
    marginHorizontal: 3,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#1f625b",
  },
  logoSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 7,
  },
  logo: {
    width: 34,
    height: 34,
    marginRight: 8,
  },
  brandName: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#173a3a",
  },
  contactSection: {
    marginTop: 2,
  },
  contactRow: {
    flexDirection: "row",
    marginTop: 1,
  },
  contactLabel: {
    fontSize: 8,
    color: "#596b68",
  },
  contactValue: {
    fontSize: 8,
    color: "#294744",
  },
  copySection: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 2,
    backgroundColor: "#1f4d49",
    alignItems: "center",
    justifyContent: "center",
  },
  copyText: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#ffffff",
  },
  copyDetails: {
    alignItems: "flex-end",
    marginLeft: 8,
    paddingBottom: 7,
  },
  cnNumber: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: "bold",
    color: "#173a3a",
  },
  section: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#173a3a",
  },
  infoHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
    marginBottom: 6,
    paddingHorizontal: 6,
    paddingVertical: 5,
    backgroundColor: "#eaf1ed",
  },
  infoRow: {
    flexDirection: "row",
    paddingVertical: 2,
  },
  infoLabel: {
    width: 96,
    color: "#596b68",
    fontSize: 10,
  },
  infoValue: {
    flex: 1,
    color: "#243e3b",
    fontSize: 10.5,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2.5,
  },
  label: {
    color: "#596b68",
    fontSize: 8,
  },
  value: {
    fontWeight: "normal",
    color: "#243e3b",
    fontSize: 8.5,
  },

  // Modern product table
  table: {
    marginTop: 5,
    marginBottom: 8,
    overflow: "hidden",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#dce7e1",
    backgroundColor: "#ffffff",
  },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1f4d49",
    paddingVertical: 8,
    paddingHorizontal: 7,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 29,
    paddingVertical: 7,
    paddingHorizontal: 7,
    borderBottomWidth: 1,
    borderBottomColor: "#edf2ef",
  },
  tableRowAlt: {
    backgroundColor: "#f5f8f6",
  },
  col0: {
    width: "5%",
    textAlign: "center",
  },
  col1: {
    width: "37%",
    paddingRight: 3,
  },
  col2: {
    width: "9%",
    textAlign: "center",
  },
  col3: {
    width: "15%",
    textAlign: "right",
    paddingRight: 3,
  },
  col4: {
    width: "17%",
    textAlign: "right",
    paddingRight: 3,
  },
  col5: {
    width: "17%",
    textAlign: "right",
  },
  headerText: {
    fontWeight: "bold",
    fontSize: 7.5,
    color: "#ffffff",
  },
  tableCell: {
    fontSize: 8,
    color: "#294744",
  },
  tableIndex: {
    fontSize: 7.5,
    color: "#84958e",
  },
  tableTotal: {
    fontWeight: "bold",
    color: "#173a3a",
  },
  tableFooter: {
    backgroundColor: "#eaf1ed",
    paddingVertical: 6,
    paddingHorizontal: 7,
    borderTopWidth: 1,
    borderTopColor: "#d5e2da",
  },

  totalSection: {
    marginTop: 3,
    paddingTop: 5,
    paddingHorizontal: 6,
    borderTopWidth: 1,
    borderTopColor: "#1f625b",
    backgroundColor: "#eaf1ed",
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 7.5,
    fontWeight: "bold",
  },
  totalLabel: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#173a3a",
  },
  totalValue: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#173a3a",
  },
  signature: {
    marginTop: "auto",
    marginBottom: 6,
    paddingTop: 4,
    width: 82,
    alignSelf: "flex-end",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#9bada6",
  },
  signatureText: {
    fontSize: 8,
    color: "#596b68",
  },
  generatedAt: {
  marginTop: "auto",
  marginBottom: 6,
  paddingTop: 4,
  alignSelf: "flex-start",
  borderTopWidth: 1,
  borderTopColor: "#9bada6",
},
generatedAtText: {
  fontSize: 7,
  color: "#84958e",
},
generatedAtValue: {
  fontSize: 7.5,
  fontWeight: "bold",
  color: "#294744",
},
});

const statusConfig = {
  Pending: { bg: "#fef3c7", color: "#92400e" },
  Confirmed: { bg: "#dbeafe", color: "#1e40af" },
  Shipped: { bg: "#e0f2fe", color: "#075985" },
  Delivered: { bg: "#dcfce7", color: "#166534" },
};

const SITE_NAME = "Grahok";
const CONTACT_MOBILE = process.env.NEXT_PUBLIC_CONTACT_MOBILE_NUMBER;
const CONTACT_ADDRESS = process.env.NEXT_PUBLIC_CONTACT_ADDRESS;

function formatOrderDate(orderDate) {
  if (!orderDate) {
    return "N/A";
  }

  if (
    typeof orderDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(orderDate)
  ) {
    const [year, month, day] = orderDate.split("-");
    return `${day}/${month}/${year}`;
  }

  const formatted = formatDate(orderDate);

  if (!formatted || formatted === "Invalid Date") {
    return "N/A";
  }

  return formatted;
}

function getGeneratedAt() {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
}

export default function EntryPDF({ entry }) {
  if (!entry) {
    return null;
  }

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <EntryPDFContent entry={entry} isCustomerCopy={true} />
        <View style={styles.divider} />
        <EntryPDFContent entry={entry} isCustomerCopy={false} />
      </Page>
    </Document>
  );
}

function EntryPDFContent({ entry, isCustomerCopy }) {
  const status = statusConfig[entry.orderStatus] || {
    bg: "#f3f4f6",
    color: "#374151",
  };

  return (
    <View style={styles.half}>
      <View style={styles.header}>
        <View style={styles.logoSection}>
          <Image src="/logo.png" style={styles.logo} />
          <View>
            <Text style={styles.brandName}>{SITE_NAME}</Text>
            <View style={styles.contactSection}>
              <View style={styles.contactRow}>
                <Text style={styles.contactLabel}>Mobile: </Text>
                <Text style={styles.contactValue}>{CONTACT_MOBILE}</Text>
              </View>
              <View style={styles.contactRow}>
                <Text style={styles.contactLabel}>Address: </Text>
                <Text style={styles.contactValue}>{CONTACT_ADDRESS}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.copyDetails}>
          <View style={styles.copySection}>
            <Text style={styles.copyText}>
              {isCustomerCopy ? "Customer Copy" : "Office Copy"}
            </Text>
          </View>
          {entry.cnNumber && (
            <Text style={styles.cnNumber}>{entry.cnNumber}</Text>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.infoHeading}>
          <Text style={styles.sectionTitle}>
            Customer & Delivery Information
          </Text>

          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.color }]}>
              {entry.orderStatus.charAt(0).toUpperCase() +
                entry.orderStatus.slice(1)}
            </Text>
          </View>
        </View>

        {entry.customer && (
          <>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name:</Text>
              <Text style={styles.infoValue}>{entry.customer.name}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone:</Text>
              <Text style={styles.infoValue}>
                {entry.customer.mobileNumber}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Address:</Text>
              <Text style={styles.infoValue}>{entry.customer.address}</Text>
            </View>
          </>
        )}

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Shipping Method:</Text>
          <Text style={styles.infoValue}>
            {entry.shippingMethod || "N/A"}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Order Date:</Text>
          <Text style={styles.infoValue}>
            {formatOrderDate(entry.orderDate)}
          </Text>
        </View>
      </View>

      {/* Modern Product Table */}
      <View style={styles.section}>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.col0, styles.headerText]}>SL</Text>
            <Text style={[styles.col1, styles.headerText]}>Product</Text>
            <Text style={[styles.col2, styles.headerText]}>Qty</Text>
            <Text style={[styles.col3, styles.headerText]}>Price</Text>
            <Text style={[styles.col4, styles.headerText]}>Discount</Text>
            <Text style={[styles.col5, styles.headerText]}>Total</Text>
          </View>

          {entry.products.map((item, index) => (
            <View
              key={index}
              style={[
                styles.tableRow,
                index % 2 === 1 && styles.tableRowAlt,
              ]}
            >
              <Text style={[styles.col0, styles.tableIndex]}>
                {String(index + 1).padStart(2, "0")}
              </Text>

              <Text style={[styles.col1, styles.tableCell]}>
                {item.product?.name || `Product ${index + 1}`}
              </Text>

              <Text style={[styles.col2, styles.tableCell]}>
                {item.quantity}
              </Text>

              <Text style={[styles.col3, styles.tableCell]}>
                {item.sellPrice}
              </Text>

              <Text style={[styles.col4, styles.tableCell]}>
                {item.discount}
              </Text>

              <Text style={[styles.col5, styles.tableCell, styles.tableTotal]}>
                {item.subtotal}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Subtotal</Text>
          <Text style={styles.value}>{entry.subtotal}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Shipping Charge</Text>
          <Text style={styles.value}>
            {entry.shippingCustomer > 0 ? entry.shippingCustomer : "Free"}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Total Discount</Text>
          <Text style={styles.value}>{entry.totalDiscount}</Text>
        </View>

        {entry.courierTax > 0 && (
          <View style={styles.row}>
            <Text style={styles.label}>Courier Tax</Text>
            <Text style={styles.value}>{entry.courierTax}</Text>
          </View>
        )}

        <View style={[styles.row, styles.totalSection]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>
            {entry.subtotal +
              entry.shippingCustomer -
              entry.overallDiscount}
          </Text>
        </View>
      </View>

      <View
  style={{
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: "auto",
    marginBottom: 6,
  }}
>
  <View style={styles.generatedAt}>
    <Text style={styles.generatedAtText}>Generated at</Text>
    <Text style={styles.generatedAtValue}>
      {getGeneratedAt()}
    </Text>
  </View>

  <View style={styles.signature}>
    <Text style={styles.signatureText}>Signature</Text>
  </View>
</View>
    </View>
  );
}
