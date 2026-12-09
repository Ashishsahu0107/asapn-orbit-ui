import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DataTable, type DataTableColumn } from "@asapn/react";
import { DataTablePlayground } from "@/components/data-table-playground";

interface InvoiceRow {
  id: string;
  invoice: string;
  amount: string;
  status: string;
}

const invoiceColumns: DataTableColumn<InvoiceRow>[] = [
  { id: "invoice", header: "Invoice", accessorKey: "invoice" },
  { id: "status", header: "Status", accessorKey: "status" },
  { id: "amount", header: "Amount", accessorKey: "amount", align: "right" },
];

export default function DataTableDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Data Table</h1>
      <p className="docs-lead">
        Accessible, typed Data Table engine supporting sorting, multi-column sorting, global search,
        column visibility, row selection, bulk actions, expandable rows, pagination, loading
        skeletons, CSV/JSON export callbacks, and server-side manual control.
      </p>

      <h2 id="interactive-playground">Interactive Playground</h2>
      <p>
        Explore table variants, density modes, row selection, expandable sub-rows, column
        visibility toggles, and CSV/JSON exports.
      </p>
      <DataTablePlayground />

      <h2 id="empty-and-error-states">Empty &amp; Error States</h2>
      <p>
        Pass <code>emptyMessage</code> or <code>error</code> to render accessible status and alert
        states cleanly.
      </p>
      <div className="docs-preview-stack" style={{ display: "grid", gap: "1rem" }}>
        <DataTable
          data={[] as InvoiceRow[]}
          columns={invoiceColumns}
          emptyMessage="No invoices match your filters."
        />
      </div>

      <h2 id="server-side-control">Server-Side Operations</h2>
      <p>
        Enable <code>manualSorting</code>, <code>manualFiltering</code>, and{" "}
        <code>manualPagination</code> along with <code>pageCount</code>, <code>totalRows</code>,
        and controlled callbacks to delegate data fetching to your backend.
      </p>

      <Link className="docs-next" href="/docs/components/file-upload">
        Continue to File Upload <ArrowRight size={15} />
      </Link>
    </article>
  );
}
