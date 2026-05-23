import PDFDocument from 'pdfkit';

export const generatePDFReport = (title, data, res) => {
  const doc = new PDFDocument({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${title.replace(/\s/g, '_')}.pdf"`);
  doc.pipe(res);

  doc.fontSize(20).text(title, { align: 'center' });
  doc.moveDown();
  doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
  doc.moveDown(2);

  if (Array.isArray(data)) {
    data.forEach((row, i) => {
      doc.fontSize(11).text(`${i + 1}. ${JSON.stringify(row)}`);
      doc.moveDown(0.5);
    });
  } else {
    Object.entries(data).forEach(([key, value]) => {
      doc.fontSize(12).text(`${key}: ${value}`);
    });
  }

  doc.end();
};

export const generateCSV = (headers, rows) => {
  const headerLine = headers.join(',');
  const dataLines = rows.map((row) =>
    headers.map((h) => {
      const val = row[h] ?? '';
      return `"${String(val).replace(/"/g, '""')}"`;
    }).join(',')
  );
  return [headerLine, ...dataLines].join('\n');
};
