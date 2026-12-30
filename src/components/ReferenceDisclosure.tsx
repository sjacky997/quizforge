import type { ReferenceTable } from '../types/content';

export function ReferenceDisclosure({ table }: { table: ReferenceTable }) {
  const rowCount = table.rowUnit ? `（${table.rows.length} ${table.rowUnit}）` : '';

  return (
    <details className="ptbox">
      <summary>
        {table.summaryPrefix}
        {rowCount}
      </summary>
      <div className="ptscroll">
        <table>
          <caption className="sr-only">{table.title}</caption>
          <thead>
            <tr>
              {table.columns.map(column => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
