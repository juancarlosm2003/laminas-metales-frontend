import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

function descargarWorkbook(workbook, nombreArchivo) {
  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array"
  });

  const data = new Blob(
    [excelBuffer],
    {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8"
    }
  );

  saveAs(data, nombreArchivo);
}

export function exportarProductosMasVendidosExcel(productos) {
  const data = productos.map((producto) => ({
    ID: producto.id,
    Código: producto.codigo,
    Producto: producto.nombre,
    "Cantidad vendida": Number(producto.cantidad_vendida),
    "Total vendido": Number(producto.total_vendido)
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "MasVendidos");
  descargarWorkbook(workbook, "productos_mas_vendidos.xlsx");
}

export function exportarVentasPorFechaExcel(ventas) {
  const data = ventas.map((venta) => ({
    Fecha: venta.fecha,
    "Cantidad de facturas": Number(venta.cantidad_facturas),
    "Total vendido": Number(venta.total_vendido)
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "VentasPorFecha");
  descargarWorkbook(workbook, "ventas_por_fecha.xlsx");
}