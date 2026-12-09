"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  Badge,
  DataTable,
  type DataTableColumn,
  type DataTableDensity,
  type DataTableVariant,
} from "@asapn/react";

interface MemberRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Pending" | "Suspended";
  team: string;
}

const sampleUsers: MemberRow[] = [
  { id: "1", name: "Aarav Mehta", email: "aarav@asapn.dev", role: "Admin", status: "Active", team: "Platform" },
  { id: "2", name: "Elena Rostova", email: "elena@asapn.dev", role: "Engineer", status: "Active", team: "Design Systems" },
  { id: "3", name: "Marcus Chen", email: "marcus@asapn.dev", role: "Designer", status: "Pending", team: "Brand" },
  { id: "4", name: "Sofia Alvarez", email: "sofia@asapn.dev", role: "Product", status: "Active", team: "Growth" },
  { id: "5", name: "Liam O'Connor", email: "liam@asapn.dev", role: "Engineer", status: "Suspended", team: "Infra" },
  { id: "6", name: "Yuki Tanaka", email: "yuki@asapn.dev", role: "QA", status: "Active", team: "Quality" },
];

const variants: DataTableVariant[] = [
  "default",
  "striped",
  "bordered",
  "minimal",
  "compact",
  "card",
];
const densities: DataTableDensity[] = ["compact", "comfortable", "spacious"];

function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button type="button" className="docs-copy-btn" onClick={copy}>
      {copied ? <Check size={14} /> : <Copy size={14} />}
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

const columns: DataTableColumn<MemberRow>[] = [
  { id: "name", header: "Name", accessorKey: "name", sortable: true },
  { id: "email", header: "Email", accessorKey: "email", sortable: true },
  { id: "role", header: "Role", accessorKey: "role", sortable: true },
  {
    id: "status",
    header: "Status",
    accessorKey: "status",
    sortable: true,
    cell: ({ value }) => {
      const status = String(value);
      const variant =
        status === "Active" ? "success" : status === "Pending" ? "warning" : "danger";
      return (
        <Badge size="sm" variant={variant}>
          {status}
        </Badge>
      );
    },
  },
];

export function DataTablePlayground() {
  const [variant, setVariant] = useState<DataTableVariant>("striped");
  const [density, setDensity] = useState<DataTableDensity>("comfortable");
  const [selectable, setSelectable] = useState(true);
  const [loading, setLoading] = useState(false);
  const [lastExport, setLastExport] = useState<string>("");
  const [tab, setTab] = useState<"react" | "html">("react");

  const reactCode = `<DataTable
  data={users}
  columns={columns}
  variant="${variant}"
  density="${density}"
  searchable
  selectable={${selectable}}
  showColumnVisibility
  pagination={{ page: 1, pageSize: 4 }}
  bulkActions={[{ id: "archive", label: "Archive" }]}
  onBulkAction={(action, rows) => console.log(action, rows)}
/>`;

  const htmlCode = `<div class="asapn-dt-wrap asapn-dt-variant-${variant} asapn-dt-density-${density}">
  <div class="asapn-dt-scroll">
    <table class="asapn-dt-table">
      <thead class="asapn-dt-thead">
        <tr class="asapn-dt-tr">
          <th scope="col" class="asapn-dt-th">Name</th>
          <th scope="col" class="asapn-dt-th">Role</th>
        </tr>
      </thead>
      <tbody class="asapn-dt-tbody">
        <tr class="asapn-dt-tr">
          <td class="asapn-dt-td">Aarav Mehta</td>
          <td class="asapn-dt-td">Admin</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>`;

  const activeCode = tab === "react" ? reactCode : htmlCode;

  return (
    <div className="docs-playground">
      <div className="docs-playground-controls">
        <label className="docs-control-field">
          <span>Variant</span>
          <select value={variant} onChange={(e) => setVariant(e.target.value as DataTableVariant)}>
            {variants.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="docs-control-field">
          <span>Density</span>
          <select value={density} onChange={(e) => setDensity(e.target.value as DataTableDensity)}>
            {densities.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <label className="docs-control-check">
          <input
            type="checkbox"
            checked={selectable}
            onChange={(e) => setSelectable(e.target.checked)}
          />
          <span>Selectable</span>
        </label>
        <label className="docs-control-check">
          <input
            type="checkbox"
            checked={loading}
            onChange={(e) => setLoading(e.target.checked)}
          />
          <span>Loading skeletons</span>
        </label>
      </div>

      <div className="docs-playground-preview" style={{ display: "grid", gap: "1rem" }}>
        <DataTable
          data={sampleUsers}
          columns={columns}
          variant={variant}
          density={density}
          selectable={selectable}
          searchable
          showColumnVisibility
          loading={loading}
          defaultPagination={{ page: 1, pageSize: 4 }}
          pagination
          bulkActions={[{ id: "archive", label: "Archive" }]}
          onBulkAction={(action, rows) =>
            setLastExport(`Triggered "${action}" on ${rows.length} row(s).`)
          }
          onExportCsv={(csv) => setLastExport(`Exported CSV (${csv.split("\n").length} lines).`)}
          onExportJson={(json) => setLastExport(`Exported JSON (${json.length} chars).`)}
          renderSubRow={(row) => (
            <div>
              Team: <strong>{row.team}</strong> — Contact: {row.email}
            </div>
          )}
        />
        {lastExport ? (
          <p className="asapn-upload-helper" role="status">
            {lastExport}
          </p>
        ) : null}
      </div>

      <div className="docs-code-panel">
        <div className="docs-code-tabs">
          <div className="docs-tab-list">
            <button
              type="button"
              className={tab === "react" ? "active" : ""}
              onClick={() => setTab("react")}
            >
              React
            </button>
            <button
              type="button"
              className={tab === "html" ? "active" : ""}
              onClick={() => setTab("html")}
            >
              HTML / CSS
            </button>
          </div>
          <CopyButton code={activeCode} />
        </div>
        <pre className="docs-code-pre">
          <code>{activeCode}</code>
        </pre>
      </div>
    </div>
  );
}
