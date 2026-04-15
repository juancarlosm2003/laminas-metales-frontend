import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export async function generarFacturaPDF(data) {
  const { factura, detalles, configuracion } = data;

  if (!factura) {
    throw new Error("No se encontró la factura");
  }

  if (!Array.isArray(detalles)) {
    throw new Error("No se encontraron los detalles de la factura");
  }

  const doc = new jsPDF();

  const empresa = configuracion?.nombre_empresa || "LÁMINAS Y METALES DE HONDURAS";
  const rtnEmpresa = configuracion?.rtn || "-";
  const telefono = configuracion?.telefono || "-";
  const direccion = configuracion?.direccion || "-";
  const cai = configuracion?.cai || "-";

  const fecha = factura.fecha
    ? new Date(factura.fecha).toLocaleString()
    : "-";

  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(String(empresa).toUpperCase(), 105, 16, { align: "center" });

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`RTN: ${rtnEmpresa}`, 105, 24, { align: "center" });
  doc.text(`Teléfono: ${telefono}`, 105, 30, { align: "center" });
  doc.text(`${direccion}`, 105, 36, { align: "center" });
  doc.text(`CAI: ${cai}`, 105, 42, { align: "center" });

  doc.setDrawColor(120);
  doc.rect(145, 14, 50, 18);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("FACTURA", 170, 20, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.text(`No: ${factura.numero_factura || factura.id || "-"}`, 170, 27, {
    align: "center"
  });

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("Lugar y Fecha:", 14, 52);
  doc.text("Cliente:", 14, 58);
  doc.text("Dirección:", 14, 64);
  doc.text("RTN Cliente:", 140, 58);

  doc.setFont("helvetica", "normal");
  doc.text(String(fecha), 42, 52);
  doc.text(String(factura.cliente || "-"), 42, 58);
  doc.text(String(factura.direccion || "-"), 42, 64);
  doc.text(String(factura.rtn || "-"), 165, 58);

  autoTable(doc, {
    startY: 72,
    head: [["Cantidad", "Descripción", "P. Unitario", "Total"]],
    body: detalles.map((item) => [
      String(item.cantidad ?? 0),
      String(item.nombre || "-"),
      `L ${Number(item.precio_unitario || 0).toFixed(2)}`,
      `L ${Number(item.subtotal || 0).toFixed(2)}`
    ]),
    styles: {
      fontSize: 10,
      cellPadding: 3
    },
    headStyles: {
      fillColor: [24, 56, 111]
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 25 },
      1: { cellWidth: 95 },
      2: { halign: "right", cellWidth: 35 },
      3: { halign: "right", cellWidth: 35 }
    }
  });

  const finalY = (doc.lastAutoTable?.finalY || 100) + 10;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Subtotal: L ${Number(factura.subtotal || 0).toFixed(2)}`, 140, finalY);
  doc.text(`Impuesto: L ${Number(factura.impuesto || 0).toFixed(2)}`, 140, finalY + 6);

  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(`TOTAL: L ${Number(factura.total || 0).toFixed(2)}`, 140, finalY + 14);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("La factura es beneficio de todos, EXÍJALA", 105, finalY + 28, {
    align: "center"
  });

  doc.save(`factura_${factura.numero_factura || factura.id || "sin_id"}.pdf`);
}