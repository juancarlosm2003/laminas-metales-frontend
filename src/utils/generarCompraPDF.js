import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function generarCompraPDF(data) {
  const { compra, detalles } = data;

  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Láminas y Metales de Honduras", 14, 18);

  doc.setFontSize(11);
  doc.text("Comprobante de Compra", 14, 28);

  doc.text(`Compra #: ${compra.id}`, 14, 40);
  doc.text(`Fecha: ${new Date(compra.fecha).toLocaleString()}`, 14, 48);
  doc.text(`Proveedor: ${compra.proveedor}`, 14, 56);
  doc.text(`RTN: ${compra.rtn || "-"}`, 14, 64);
  doc.text(`Teléfono: ${compra.telefono || "-"}`, 14, 72);
  doc.text(`Dirección: ${compra.direccion || "-"}`, 14, 80);

  autoTable(doc, {
    startY: 90,
    head: [["Código", "Producto", "Cantidad", "Costo Unitario", "Subtotal"]],
    body: detalles.map((item) => [
      item.codigo,
      item.nombre,
      String(item.cantidad),
      `L ${Number(item.costo_unitario).toFixed(2)}`,
      `L ${Number(item.subtotal).toFixed(2)}`
    ]),
    styles: {
      fontSize: 10
    },
    headStyles: {
      fillColor: [33, 37, 41]
    }
  });

  const finalY = doc.lastAutoTable.finalY + 10;

  doc.setFontSize(11);
  doc.text(`Subtotal: L ${Number(compra.subtotal).toFixed(2)}`, 140, finalY);
  doc.text(`Impuesto: L ${Number(compra.impuesto).toFixed(2)}`, 140, finalY + 7);

  doc.setFontSize(13);
  doc.text(`Total: L ${Number(compra.total).toFixed(2)}`, 140, finalY + 16);

  doc.save(`compra_${compra.id}.pdf`);
}