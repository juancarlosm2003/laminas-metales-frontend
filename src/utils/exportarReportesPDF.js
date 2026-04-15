import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function exportarResumenReportesPDF({ resumen }) {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Láminas y Metales de Honduras", 14, 18);

  doc.setFontSize(12);
  doc.text("Reporte General", 14, 28);

  autoTable(doc, {
    startY: 38,
    head: [["Concepto", "Valor"]],
    body: [
      ["Ventas totales", `L ${Number(resumen.ventas_total).toFixed(2)}`],
      ["Compras totales", `L ${Number(resumen.compras_total).toFixed(2)}`],
      ["Ganancia estimada", `L ${Number(resumen.ganancia_total).toFixed(2)}`],
      ["Cuentas por cobrar", `L ${Number(resumen.cuentas_por_cobrar).toFixed(2)}`],
      ["Total facturas", String(resumen.total_facturas)],
      ["Total compras", String(resumen.total_compras)]
    ],
    styles: { fontSize: 11 },
    headStyles: { fillColor: [33, 37, 41] }
  });

  doc.save("reporte_general.pdf");
}