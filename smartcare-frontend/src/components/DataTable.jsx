import { Inbox } from "lucide-react";
import { cn } from "@/lib/cn";

const isAction = (c) => /^action/i.test(c.header);

// Responsive table. columns: [{ header, key?, render?(row), className? }]
// md and up: a normal table. Below md: one card per row (first column = title,
// other columns = label/value pairs, "Action" column = buttons at the bottom).
export default function DataTable({ columns, rows = [], rowKey, empty = "No records found" }) {
  const data = rows || [];
  const cell = (c, row) => (c.render ? c.render(row) : row[c.key]);
  const [first, ...rest] = columns.filter((c) => !isAction(c));
  const action = columns.find(isAction);

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line bg-surface px-4 py-12 text-center text-sm text-muted">
        <Inbox className="size-8 opacity-60" aria-hidden="true" />
        {empty}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-2 text-xs tracking-wide text-muted uppercase">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.header}
                  scope="col"
                  className="px-4 py-3 font-semibold whitespace-nowrap"
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.map((row, i) => (
              <tr
                key={rowKey ? row[rowKey] : i}
                className="transition-colors hover:bg-surface-2/60"
              >
                {columns.map((c) => (
                  <td key={c.header} className={cn("px-4 py-3 whitespace-nowrap", c.className)}>
                    {cell(c, row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line md:hidden">
        {data.map((row, i) => (
          <li key={rowKey ? row[rowKey] : i} className="space-y-2 p-4">
            {first && <div className="text-base font-semibold text-fg">{cell(first, row)}</div>}
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              {rest.map((c) => (
                <div key={c.header} className="contents">
                  <dt className="text-muted">{c.header}</dt>
                  <dd className="min-w-0 text-right break-words text-fg">{cell(c, row)}</dd>
                </div>
              ))}
            </dl>
            {action && cell(action, row) !== "-" && (
              <div className="flex flex-wrap justify-end gap-2 pt-1">{cell(action, row)}</div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
