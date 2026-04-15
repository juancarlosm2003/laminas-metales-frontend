import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import Alerta from "../components/Alerta";
import Loader from "../components/Loader";
import { obtenerResumenDashboard } from "../services/dashboardService";
import { Line, Bar } from "react-chartjs-2";
import "chart.js/auto";

function claseAlerta(tipo) {
  if (tipo === "danger") return "alert-danger";
  if (tipo === "warning") return "alert-warning";
  return "alert-success";
}

function formatearFecha(fecha) {
  const date = new Date(fecha);
  return date.toLocaleDateString();
}

function MetricCard({ titulo, valor, subtitulo }) {
  return (
    <div className="metric-card">
      <div className="metric-card-body">
        <p className="metric-card-title">{titulo}</p>
        <h3 className="metric-card-value">{valor}</h3>
        {subtitulo ? <span className="metric-card-subtitle">{subtitulo}</span> : null}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });
  const [cargando, setCargando] = useState(true);

  const cargar = async () => {
    try {
      setCargando(true);
      setAlerta({ tipo: "", mensaje: "" });

      const respuesta = await obtenerResumenDashboard();
      setData(respuesta);
    } catch (error) {
      console.error("Error al cargar dashboard:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al cargar dashboard"
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const metricas = data?.metricas || {
    ventasHoy: 0,
    ventasMes: 0,
    facturasRegistradas: 0,
    productosActivos: 0,
    cuentasPendientes: 0,
    saldoPorCobrar: 0
  };

  const ventasChartData = useMemo(() => {
    const ventas = data?.ventasPorDia || [];

    return {
      labels: ventas.map((item) => formatearFecha(item.fecha)),
      datasets: [
        {
          label: "Ventas por día",
          data: ventas.map((item) => Number(item.total || 0)),
          tension: 0.35,
          borderWidth: 3,
          pointRadius: 4
        }
      ]
    };
  }, [data]);

  const comprasChartData = useMemo(() => {
    const compras = data?.comprasPorDia || [];

    return {
      labels: compras.map((item) => formatearFecha(item.fecha)),
      datasets: [
        {
          label: "Compras por día",
          data: compras.map((item) => Number(item.total || 0)),
          tension: 0.35,
          borderWidth: 3,
          pointRadius: 4
        }
      ]
    };
  }, [data]);

  const productosVendidosChartData = useMemo(() => {
    const productos = data?.productosMasVendidos || [];

    return {
      labels: productos.map((item) => item.nombre),
      datasets: [
        {
          label: "Cantidad vendida",
          data: productos.map((item) => Number(item.total_vendido || 0)),
          borderWidth: 1
        }
      ]
    };
  }, [data]);

  const opcionesLine = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true
      }
    }
  };

  const opcionesBar = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true
      }
    }
  };

  return (
    <Layout>
      <div className="dashboard-hero dashboard-hero-modern mb-4">
        <div className="dashboard-hero-content">
          <div>
            <p className="dashboard-hero-label">Panel ejecutivo</p>
            <h1 className="dashboard-hero-title">Dashboard</h1>
            <p className="dashboard-hero-text">
              Consulta ventas, compras, alertas fiscales, inventario y el comportamiento general del negocio.
            </p>
          </div>
        </div>
      </div>

      <Alerta
        tipo={alerta.tipo}
        mensaje={alerta.mensaje}
        onClose={() => setAlerta({ tipo: "", mensaje: "" })}
      />

      {data?.alertaCAI && (
        <div className={`alert ${claseAlerta(data.alertaCAI.tipo)} mb-4`}>
          <strong>{data.alertaCAI.titulo}:</strong> {data.alertaCAI.mensaje}
        </div>
      )}

      {cargando ? (
        <Loader texto="Cargando dashboard..." />
      ) : (
        <>
          {(data?.cuentasVencidas || []).length > 0 && (
            <div className="alert alert-danger mb-4">
              <strong>💸 Cuentas vencidas:</strong>
              <ul className="mb-0 mt-2">
                {data.cuentasVencidas.map((cuenta) => (
                  <li key={cuenta.id}>
                    {cuenta.cliente} - L {Number(cuenta.saldo).toFixed(2)} - venció el{" "}
                    {new Date(cuenta.fecha_vencimiento).toLocaleDateString()}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(data?.cuentasPorVencer || []).length > 0 && (
            <div className="alert alert-warning mb-4">
              <strong>⏳ Cuentas por vencer:</strong>
              <ul className="mb-0 mt-2">
                {data.cuentasPorVencer.map((cuenta) => (
                  <li key={cuenta.id}>
                    {cuenta.cliente} - L {Number(cuenta.saldo).toFixed(2)} - vence el{" "}
                    {new Date(cuenta.fecha_vencimiento).toLocaleDateString()}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(data?.productosBajoStock || []).length > 0 && (
            <div className="alert alert-danger mb-4">
              <strong>⚠️ Productos con bajo stock:</strong>
              <ul className="mb-0 mt-2">
                {data.productosBajoStock.map((producto) => (
                  <li key={producto.id}>
                    {producto.codigo} - {producto.nombre} (Stock: {producto.stock})
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="dashboard-metrics-grid mb-4">
            <MetricCard
              titulo="Ventas de hoy"
              valor={`L ${metricas.ventasHoy.toFixed(2)}`}
              subtitulo="Facturación del día actual"
            />
            <MetricCard
              titulo="Ventas del mes"
              valor={`L ${metricas.ventasMes.toFixed(2)}`}
              subtitulo="Acumulado mensual"
            />
            <MetricCard
              titulo="Facturas registradas"
              valor={metricas.facturasRegistradas}
              subtitulo="Documentos emitidos"
            />
            <MetricCard
              titulo="Productos activos"
              valor={metricas.productosActivos}
              subtitulo="Inventario disponible"
            />
            <MetricCard
              titulo="Cuentas pendientes"
              valor={metricas.cuentasPendientes}
              subtitulo="Clientes por cobrar"
            />
            <MetricCard
              titulo="Saldo por cobrar"
              valor={`L ${metricas.saldoPorCobrar.toFixed(2)}`}
              subtitulo="Total pendiente"
            />
          </div>

          <div className="row g-4 mb-4">
            <div className="col-lg-6">
              <div className="dashboard-panel h-100">
                <div className="dashboard-panel-header">
                  <h4>Ventas por día</h4>
                  <span>Últimos registros</span>
                </div>

                <div className="dashboard-chart-box">
                  {(data?.ventasPorDia || []).length > 0 ? (
                    <Line data={ventasChartData} options={opcionesLine} />
                  ) : (
                    <p>No hay datos de ventas para mostrar.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="dashboard-panel h-100">
                <div className="dashboard-panel-header">
                  <h4>Compras por día</h4>
                  <span>Entradas de inventario</span>
                </div>

                <div className="dashboard-chart-box">
                  {(data?.comprasPorDia || []).length > 0 ? (
                    <Line data={comprasChartData} options={opcionesLine} />
                  ) : (
                    <p>No hay datos de compras para mostrar.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-lg-6">
              <div className="dashboard-panel h-100">
                <div className="dashboard-panel-header">
                  <h4>Productos más vendidos</h4>
                  <span>Top 5</span>
                </div>

                <div className="dashboard-chart-box">
                  {(data?.productosMasVendidos || []).length > 0 ? (
                    <Bar data={productosVendidosChartData} options={opcionesBar} />
                  ) : (
                    <p>No hay ventas registradas para calcular productos más vendidos.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="dashboard-panel h-100">
                <div className="dashboard-panel-header">
                  <h4>Productos con existencia baja</h4>
                  <span>Atención requerida</span>
                </div>

                {(data?.productosBajoStock || []).length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-bordered table-hover align-middle dashboard-table">
                      <thead className="table-dark">
                        <tr>
                          <th>Código</th>
                          <th>Producto</th>
                          <th>Existencia</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.productosBajoStock.map((producto) => (
                          <tr key={producto.id}>
                            <td>{producto.codigo}</td>
                            <td>{producto.nombre}</td>
                            <td>{producto.stock}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p>No hay productos con existencia baja.</p>
                )}
              </div>
            </div>
          </div>

          <div className="dashboard-panel">
            <div className="dashboard-panel-header">
              <h4>Últimas facturas</h4>
              <span>Actividad reciente</span>
            </div>

            {(data?.ultimasFacturas || []).length > 0 ? (
              <div className="table-responsive">
                <table className="table table-bordered table-hover align-middle dashboard-table">
                  <thead className="table-dark">
                    <tr>
                      <th>Número</th>
                      <th>Fecha</th>
                      <th>Cliente</th>
                      <th>Tipo pago</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.ultimasFacturas.map((factura) => (
                      <tr key={factura.id}>
                        <td>{factura.numero_factura || factura.id}</td>
                        <td>{new Date(factura.fecha).toLocaleString()}</td>
                        <td>{factura.cliente}</td>
                        <td>{factura.tipo_pago}</td>
                        <td>L {Number(factura.total).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>No hay facturas registradas.</p>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}