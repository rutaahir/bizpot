export interface ExportColumn<T = Record<string, any>> {
  header: string;
  key: string;
  align?: 'left' | 'right' | 'center';
  format?: (row: T) => string | number;
}

function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolveCell<T>(row: T, col: ExportColumn<T>): string {
  const raw = col.format ? col.format(row) : (row as any)?.[col.key];
  return raw === null || raw === undefined ? '' : String(raw);
}

export function exportToExcel<T>({
  filename,
  title,
  dateRangeLabel,
  columns,
  rows,
}: {
  filename: string;
  title: string;
  dateRangeLabel: string;
  columns: ExportColumn<T>[];
  rows: T[];
}) {
  const headerCells = columns
    .map(
      (c) =>
        `<th style="background:#1E2A5E;color:#FFFFFF;font-weight:bold;padding:8px 10px;border:1px solid #D5DCE6;text-align:${c.align || 'left'};">${escapeHtml(c.header)}</th>`
    )
    .join('');

  const bodyRows = rows
    .map((row, idx) => {
      const bg = idx % 2 === 1 ? '#FFFBF6' : '#FFFFFF';
      const cells = columns
        .map((c) => {
          const val = resolveCell(row, c);
          const isNum = typeof (c.format ? c.format(row) : (row as any)?.[c.key]) === 'number';
          const numStyle = isNum ? '' : 'mso-number-format:"\\@";';
          return `<td style="background:${bg};padding:6px 10px;border:1px solid #EBE4DA;text-align:${c.align || 'left'};${numStyle}">${escapeHtml(val)}</td>`;
        })
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');

  const html = `\uFEFF<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8" /></head>
<body>
  <table style="border-collapse:collapse;font-family:Segoe UI,Arial,sans-serif;font-size:12px;">
    <tr><td colspan="${columns.length}" style="font-size:16px;font-weight:bold;color:#1E2A5E;padding:6px 0;">${escapeHtml(title)}</td></tr>
    <tr><td colspan="${columns.length}" style="font-size:11px;color:#5B6280;padding:0 0 10px 0;">Date Range: ${escapeHtml(dateRangeLabel)} | Total Records: ${rows.length} | Exported: ${escapeHtml(new Date().toLocaleString())}</td></tr>
    <thead><tr>${headerCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
  </table>
</body>
</html>`;

  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportToPdf<T>({
  title,
  subtitle,
  dateRangeLabel,
  columns,
  rows,
}: {
  title: string;
  subtitle?: string;
  dateRangeLabel: string;
  columns: ExportColumn<T>[];
  rows: T[];
}) {
  const headerCells = columns
    .map(
      (c) =>
        `<th style="text-align:${c.align || 'left'};">${escapeHtml(c.header)}</th>`
    )
    .join('');

  const bodyRows = rows
    .map((row) => {
      const cells = columns
        .map(
          (c) =>
            `<td style="text-align:${c.align || 'left'};">${escapeHtml(resolveCell(row, c))}</td>`
        )
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: landscape; margin: 12mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1B2140; margin: 0; padding: 16px; }
    .hdr { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #E2682B; padding-bottom: 10px; margin-bottom: 14px; }
    .hdr h1 { margin: 0; font-size: 18px; color: #1E2A5E; }
    .hdr p { margin: 3px 0 0; font-size: 11px; color: #5B6280; }
    .meta { text-align: right; font-size: 11px; color: #5B6280; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th { background: #1E2A5E; color: #fff; padding: 7px 8px; font-weight: 600; border: 1px solid #1E2A5E; white-space: nowrap; }
    td { padding: 6px 8px; border: 1px solid #EBE4DA; vertical-align: top; }
    tr:nth-child(even) td { background: #FFFBF6; }
  </style>
</head>
<body>
  <div class="hdr">
    <div>
      <h1>${escapeHtml(title)}</h1>
      ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}
    </div>
    <div class="meta">
      <div><strong>Date Range:</strong> ${escapeHtml(dateRangeLabel)}</div>
      <div><strong>Total Records:</strong> ${rows.length} · <strong>Generated:</strong> ${escapeHtml(new Date().toLocaleString())}</div>
    </div>
  </div>
  <table>
    <thead><tr>${headerCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
  </table>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (doc && iframe.contentWindow) {
    doc.open();
    doc.write(html);
    doc.close();
    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow?.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 200);
  }
}
