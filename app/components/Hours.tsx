import { useEffect, useState } from "react";
import { store, type DayKey } from "@content/store";
import { DAY_LABELS, WEEK, formatTime, istNow } from "~/lib/hours";

/** The week's hours as a small table, with today in bold once the page has loaded. */
export function Hours() {
  const [today, setToday] = useState<DayKey | null>(null);
  useEffect(() => setToday(istNow().day), []);
  return (
    <table className="w-full max-w-sm text-sm">
      <tbody>
        {WEEK.map((d) => {
          const h = store.hours[d];
          return (
            <tr key={d} className={`border-b border-line ${d === today ? "font-semibold" : ""}`}>
              <th scope="row" className="py-1.5 pr-4 text-left font-[inherit]">
                {DAY_LABELS[d]}
              </th>
              <td className="py-1.5 text-right">
                {h ? `${formatTime(h.open)} – ${formatTime(h.close)}` : "Closed"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
