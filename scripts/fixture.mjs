import { PDFDocument, degrees } from "pdf-lib";
export async function fixture(n, base = 400) {
  const pdf = await PDFDocument.create();
  for (let i = 1; i <= n; i++) {
    const page = pdf.addPage([base + i, 700]);
    page.drawText("Page " + (base + i), { x: 20, y: 640 });
    if (i === 2) page.setRotation(degrees(90));
  }
  return {
    name: "sample-" + n + ".pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  };
}
