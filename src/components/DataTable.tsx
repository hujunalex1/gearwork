import React from 'react';
import type { TableData } from '../types';

export const DataTable: React.FC<{ data: TableData }> = ({ data }) => {
  return (
    <div className="my-5 rounded-xl border overflow-hidden bg-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left border-collapse text-[13px] sm:text-[13.5px]">
          <thead>
            <tr className="border-b bg-sunken">
              {data.headers.map((h, i) => (
                <th key={i} className="px-3.5 sm:px-4 py-2.5 font-semibold text-foreground whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, rIdx) => (
              <tr key={rIdx} className="border-b last:border-b-0 hover:bg-sunken/60 transition-colors">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-3.5 sm:px-4 py-2.5 leading-5 ${
                      cIdx === 0 ? 'font-medium text-foreground whitespace-nowrap' : 'text-muted-foreground'
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.caption && (
        <div className="px-4 py-2 border-t bg-sunken text-[12px] text-faint-foreground">
          {data.caption}
        </div>
      )}
    </div>
  );
};
