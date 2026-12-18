import TransactionTableRow from "./TransactionTableRow";

const headings = [
  "S. No.",
  "Transaction ID",
  "Status",
  "Needs review",
  "Biller code",
  "Card biller",
  "Customer name",
  "Masked card",
  "Masked mobile",
  "Amount",
  "Base charge",
  "GST %",
  "GST amount",
  "Total charge",
  "BBPS order ID",
  "Operator reference",
  "Error code",
  "Error message",
  "Next check",
  "Created at",
  "Updated at",
  "Details",
];

const columnWidths = [
  64, 190, 115, 100, 90, 180, 170, 110, 120, 100, 95,
  70, 95, 100, 180, 180, 110, 220, 90, 150, 150, 90,
];

const rightAlignedHeadings = new Set(["Amount", "Base charge", "GST %", "GST amount", "Total charge"]);

export default function TransactionTable({ items, page = 1, limit = 20 }) {
  return (
    <>
      <div
        className="overflow-x-auto rounded-card border border-line"
        tabIndex={0}
        aria-label="Transaction history table; scroll horizontally to view all columns"
      >
        <table
          className="w-full min-w-[2770px] table-fixed border-separate border-spacing-0 text-left"
          aria-label="Transaction history"
        >
          <colgroup>
            {columnWidths.map((width, index) => (
              <col key={index} style={{ width }} />
            ))}
          </colgroup>
          <thead className="sticky top-0 z-10 bg-canvas">
            <tr>
              {headings.map((heading, index) => (
                <th
                  key={heading}
                  scope="col"
                  className={`whitespace-nowrap border-b border-r border-line bg-canvas px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-muted ${
                    rightAlignedHeadings.has(heading) ? "text-right" : "text-left"
                  } ${
                    index === 0
                      ? "sticky left-0 z-20 w-16 min-w-16"
                      : index === 1
                        ? "sticky left-16 z-20 min-w-[190px] shadow-[4px_0_8px_-6px_rgba(15,23,42,0.45)]"
                        : ""
                  }`}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((transaction, index) => (
              <TransactionTableRow
                key={transaction.id}
                transaction={transaction}
                serialNumber={(page - 1) * limit + index + 1}
              />
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 px-1 text-[11px] text-muted">
        Scroll horizontally to view all transaction fields. S. No. and Transaction ID stay visible.
      </p>
    </>
  );
}
