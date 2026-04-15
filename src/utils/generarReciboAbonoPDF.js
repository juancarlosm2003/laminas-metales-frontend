import jsPDF from "jspdf";

export function generarReciboAbonoPDF(data) {
  const { cuenta, abono } = data;

  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Láminas y Metales de Honduras", 14, 18);

  doc.setFontSize(11);
  doc.text("Recibo de Abono", 14, 28);

  doc.text(`Cuenta #: ${cuenta.id}`, 14, 40);
  doc.text(`Factura #: ${cuenta.factura_id}`, 14, 48);
  doc.text(`Cliente: ${cuenta.cliente}`, 14, 56);
  doc.text(`RTN: ${cuenta.rtn || "-"}`, 14, 64);
  doc.text(`Teléfono: ${cuenta.telefono || "-"}`, 14, 72);

  doc.text(`Fecha del abono: ${new Date(abono.fecha).toLocaleString()}`, 14, 84);
  doc.text(`Monto abonado: L ${Number(abono.monto).toFixed(2)}`, 14, 92);
  doc.text(`Observación: ${abono.observacion || "-"}`, 14, 100);
  doc.text(`Registrado por: ${abono.usuario || "-"}`, 14, 108);

  doc.text(`Saldo actual: L ${Number(cuenta.saldo).toFixed(2)}`, 14, 120);
  doc.text(`Estado de la cuenta: ${cuenta.estado}`, 14, 128);

  doc.setFontSize(10);
  doc.text("Gracias por su pago.", 14, 145);

  doc.save(`recibo_abono_cuenta_${cuenta.id}_abono_${abono.id}.pdf`);
}