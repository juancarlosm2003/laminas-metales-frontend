import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import {
  obtenerResumenReportes,
  obtenerProductosMasVendidos,
  obtenerVentasPorFecha
} from "../services/reporteService";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";
import { exportarResumenReportesPDF } from "../utils/exportarReportesPDF";
import {
  exportarProductosMasVendidosExcel,
  exportarVentasPorFechaExcel
} from "../utils/exportarReportesExcel";

export default function Reportes() {
  const [resumen, setResumen] = useState(null);
  const [productosMasVendidos, setProductosMasVendidos] = useState([]);
  const [ventasPorFecha, setVentasPorFecha] = useState([]);
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(true);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setMensaje("");

      const [dataResumen, dataProductos, dataVentas] = await Promise.all([
        obtenerResumenReportes(),
        obtenerProductosMasVendidos(),
        obtenerVentasPorFecha(fechaInicio, fechaFin)
      ]);

      setResumen(dataResumen);
      setProductosMasVendidos(Array.isArray(dataProductos) ? dataProductos : []);
      setVentasPorFecha(Array.isArray(dataVentas) ? dataVentas : []);
    } catch (error) {
      console.error("Error al cargar reportes:", error);
      setMensaje("Error al cargar reportes");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const filtrarVentas = async () => {
    try {
      setMensaje("");
      const data = await obtenerVentasPorFecha(fechaInicio, fechaFin);
      setVentasPorFecha(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al filtrar ventas:", error);
      setMensaje("Error al filtrar ventas");
    }
  };

  const datosResumenGrafica = useMemo(() => {
    if (!resumen) return [];
    return [
      { nombre: "Ventas", total: Number(resumen.ventas_total) },
      { nombre: "Compras", total: Number(resumen.compras_total) },
      { nombre: "Ganancia", total: Number(resumen.ganancia_total) }
    ];
  }, [resumen]);

  const datosProductosGrafica = useMemo(() => {
    return productosMasVendidos.map((producto) => ({
      nombre: producto.codigo,
      cantidad: Number(producto.cantidad_vendida)
    }));
  }, [productosMasVendidos]);

  const datosVentasGrafica = useMemo(() => {
    return ventasPorFecha
      .slice()
      .reverse()
      .map((venta) => ({
        fecha: venta.fecha,
        total: Number(venta.total_vendido)
      }));
  }, [ventasPorFecha]);

  const datosPastel = useMemo(() => {
    if (!resumen) return [];
    return [
      {
        nombre: "Pendiente por cobrar",
        valor: Number(resumen.cuentas_por_cobrar)
      },
      {
        nombre: "Ventas cobradas",
        valor: Math.max(
          Number(resumen.ventas_total) - Number(resumen.cuentas_por_cobrar),
          0
        )
      }
    ];
  }, [resumen]);

  const coloresPastel = ["#d1454a", "#2d8a4a"];

  return (
    <Layout>
      <div className="mb-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <h1 className="mb-3">Reportes</h1>
          {mensaje && <div className="alert alert-info">{mensaje}</div>}
        </div>

        {resumen && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => exportarResumenReportesPDF({ resumen })}
          >
            Exportar resumen PDF
          </button>
        )}
      </div>

      {cargando || !resumen ? (
        <p>Cargando reportes...</p>
      ) : (
        <>
          <div className="row mb-4">
            <div className="col-md-4 mb-3">
              <div className="card shadow-sm p-3">
                <h6>Ventas totales</h6>
                <h3>L {Number(resumen.ventas_total).toFixed(2)}</h3>
              </div>
            </div>

            <div className="col-md-4 mb-3">
              <div className="card shadow-sm p-3">
                <h6>Compras totales</h6>
                <h3>L {Number(resumen.compras_total).toFixed(2)}</h3>
              </div>
            </div>

            <div className="col-md-4 mb-3">
              <div className="card shadow-sm p-3">
                <h6>Ganancia estimada</h6>
                <h3>L {Number(resumen.ganancia_total).toFixed(2)}</h3>
              </div>
            </div>

            <div className="col-md-4 mb-3">
              <div className="card shadow-sm p-3">
                <h6>Cuentas por cobrar</h6>
                <h3>L {Number(resumen.cuentas_por_cobrar).toFixed(2)}</h3>
              </div>
            </div>

            <div className="col-md-4 mb-3">
              <div className="card shadow-sm p-3">
                <h6>Total facturas</h6>
                <h3>{resumen.total_facturas}</h3>
              </div>
            </div>

            <div className="col-md-4 mb-3">
              <div className="card shadow-sm p-3">
                <h6>Total compras</h6>
                <h3>{resumen.total_compras}</h3>
              </div>
            </div>
          </div>

          <div className="row mb-4">
            <div className="col-lg-8 mb-4">
              <div className="card shadow-sm p-4 h-100">
                <h2 className="mb-3">Ventas vs Compras vs Ganancia</h2>
                <div style={{ width: "100%", height: 320 }}>
                  <ResponsiveContainer>
                    <BarChart data={datosResumenGrafica}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="nombre" />
                      <YAxis />
                      <Tooltip formatter={(value) => `L ${Number(value).toFixed(2)}`} />
                      <Legend />
                      <Bar dataKey="total" name="Totales" radius={[8, 8, 0, 0]}>
                        {datosResumenGrafica.map((entry, index) => {
                          let color = "#234d9b";
                          if (entry.nombre === "Compras") color = "#2d8a4a";
                          if (entry.nombre === "Ganancia") color = "#d1454a";
                          return <Cell key={index} fill={color} />;
                        })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="col-lg-4 mb-4">
              <div className="card shadow-sm p-4 h-100">
                <h2 className="mb-3">Cobrado vs Pendiente</h2>
                <div style={{ width: "100%", height: 320 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={datosPastel}
                        dataKey="valor"
                        nameKey="nombre"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={({ name, value }) =>
                          `${name}: L ${Number(value).toFixed(2)}`
                        }
                      >
                        {datosPastel.map((_, index) => (
                          <Cell
                            key={index}
                            fill={coloresPastel[index % coloresPastel.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `L ${Number(value).toFixed(2)}`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          <div className="card shadow-sm p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <h2 className="mb-0">Productos más vendidos</h2>
              <button
                type="button"
                className="btn btn-success"
                onClick={() => exportarProductosMasVendidosExcel(productosMasVendidos)}
                disabled={productosMasVendidos.length === 0}
              >
                Exportar Excel
              </button>
            </div>

            {productosMasVendidos.length === 0 ? (
              <p>No hay ventas registradas.</p>
            ) : (
              <>
                <div style={{ width: "100%", height: 320 }} className="mb-4">
                  <ResponsiveContainer>
                    <BarChart data={datosProductosGrafica}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="nombre" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar
                        dataKey="cantidad"
                        name="Cantidad vendida"
                        fill="#2d8a4a"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="table-responsive">
                  <table className="table table-bordered table-hover align-middle">
                    <thead className="table-dark">
                      <tr>
                        <th>ID</th>
                        <th>Código</th>
                        <th>Producto</th>
                        <th>Cantidad vendida</th>
                        <th>Total vendido</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productosMasVendidos.map((producto) => (
                        <tr key={producto.id}>
                          <td>{producto.id}</td>
                          <td>{producto.codigo}</td>
                          <td>{producto.nombre}</td>
                          <td>{producto.cantidad_vendida}</td>
                          <td>L {Number(producto.total_vendido).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          <div className="card shadow-sm p-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <h2 className="mb-0">Ventas por fecha</h2>
              <button
                type="button"
                className="btn btn-success"
                onClick={() => exportarVentasPorFechaExcel(ventasPorFecha)}
                disabled={ventasPorFecha.length === 0}
              >
                Exportar Excel
              </button>
            </div>

            <div className="row mb-3">
              <div className="col-md-3">
                <label className="form-label">Fecha inicio</label>
                <input
                  type="date"
                  className="form-control"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">Fecha fin</label>
                <input
                  type="date"
                  className="form-control"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                />
              </div>

              <div className="col-md-2 d-flex align-items-end">
                <button
                  type="button"
                  className="btn btn-primary w-100"
                  onClick={filtrarVentas}
                >
                  Filtrar
                </button>
              </div>
            </div>

            {ventasPorFecha.length === 0 ? (
              <p>No hay ventas registradas en ese rango.</p>
            ) : (
              <>
                <div style={{ width: "100%", height: 320 }} className="mb-4">
                  <ResponsiveContainer>
                    <LineChart data={datosVentasGrafica}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="fecha" />
                      <YAxis />
                      <Tooltip formatter={(value) => `L ${Number(value).toFixed(2)}`} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="total"
                        name="Total vendido"
                        stroke="#234d9b"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="table-responsive">
                  <table className="table table-bordered table-hover align-middle">
                    <thead className="table-dark">
                      <tr>
                        <th>Fecha</th>
                        <th>Cantidad de facturas</th>
                        <th>Total vendido</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ventasPorFecha.map((venta, index) => (
                        <tr key={index}>
                          <td>{venta.fecha}</td>
                          <td>{venta.cantidad_facturas}</td>
                          <td>L {Number(venta.total_vendido).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}