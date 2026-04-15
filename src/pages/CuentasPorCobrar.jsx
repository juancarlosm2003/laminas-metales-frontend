import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Alerta from "../components/Alerta";
import Loader from "../components/Loader";
import {
  obtenerCuentas,
  obtenerDetalleCuenta,
  registrarAbono
} from "../services/cuentaService";
import { generarReciboAbonoPDF } from "../utils/generarReciboAbonoPDF";

export default function CuentasPorCobrar() {
  const [cuentas, setCuentas] = useState([]);
  const [detalleVisible, setDetalleVisible] = useState(null);
  const [montoAbono, setMontoAbono] = useState("");
  const [observacion, setObservacion] = useState("");
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState("TODAS");

  const usuarioGuardado = JSON.parse(localStorage.getItem("usuario"));

  const cargarCuentas = async () => {
    try {
      setCargando(true);
      setAlerta({ tipo: "", mensaje: "" });

      const data = await obtenerCuentas();
      setCuentas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar cuentas:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al cargar cuentas"
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCuentas();
  }, []);

  const verDetalle = async (id) => {
    try {
      const data = await obtenerDetalleCuenta(id);
      setDetalleVisible(data);
      setMontoAbono("");
      setObservacion("");
    } catch (error) {
      console.error("Error al obtener detalle:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al obtener detalle"
      });
    }
  };

  const guardarAbono = async () => {
    try {
      if (!detalleVisible?.cuenta?.id) return;

      if (!montoAbono || Number(montoAbono) <= 0) {
        setAlerta({
          tipo: "warning",
          mensaje: "Ingresa un monto válido para el abono"
        });
        return;
      }

      const data = await registrarAbono(detalleVisible.cuenta.id, {
        monto: Number(montoAbono),
        observacion,
        usuario_id: usuarioGuardado?.id || null
      });

      setAlerta({
        tipo: "success",
        mensaje: `Abono registrado. Nuevo saldo: L ${Number(data.nuevo_saldo).toFixed(2)}`
      });

      const nuevoDetalle = await obtenerDetalleCuenta(detalleVisible.cuenta.id);
      setDetalleVisible(nuevoDetalle);
      setMontoAbono("");
      setObservacion("");

      await cargarCuentas();
    } catch (error) {
      console.error("Error al registrar abono:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al registrar abono"
      });
    }
  };

  const descargarReciboAbono = (abono) => {
    if (!detalleVisible?.cuenta) return;

    generarReciboAbonoPDF({
      cuenta: detalleVisible.cuenta,
      abono
    });
  };

  const cuentasFiltradas = cuentas.filter((cuenta) => {
    if (filtro === "TODAS") return true;
    return (cuenta.estado_calculado || cuenta.estado) === filtro;
  });

  const renderEstado = (cuenta) => {
    const estado = cuenta.estado_calculado || cuenta.estado;

    if (estado === "VENCIDA") {
      return <span className="badge bg-danger">VENCIDA</span>;
    }

    if (estado === "PAGADA") {
      return <span className="badge bg-success">PAGADA</span>;
    }

    return <span className="badge bg-warning text-dark">PENDIENTE</span>;
  };

  return (
    <Layout>
      <div className="card shadow-sm p-4 mb-4">
        <h1 className="mb-4">Cuentas por Cobrar</h1>

        <Alerta
          tipo={alerta.tipo}
          mensaje={alerta.mensaje}
          onClose={() => setAlerta({ tipo: "", mensaje: "" })}
        />

        <div className="mb-3">
          <label className="form-label">Filtrar por estado</label>
          <select
            className="form-select w-auto"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          >
            <option value="TODAS">Todas</option>
            <option value="PENDIENTE">Pendientes</option>
            <option value="VENCIDA">Vencidas</option>
            <option value="PAGADA">Pagadas</option>
          </select>
        </div>

        {cargando ? (
          <Loader texto="Cargando cuentas..." />
        ) : cuentasFiltradas.length === 0 ? (
          <p>No hay cuentas por cobrar registradas.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Factura</th>
                  <th>Cliente</th>
                  <th>Total factura</th>
                  <th>Saldo</th>
                  <th>Fecha factura</th>
                  <th>Vencimiento</th>
                  <th>Días atraso</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cuentasFiltradas.map((cuenta) => (
                  <tr key={cuenta.id}>
                    <td>{cuenta.id}</td>
                    <td>#{cuenta.factura_id}</td>
                    <td>{cuenta.cliente}</td>
                    <td>L {Number(cuenta.total_factura || 0).toFixed(2)}</td>
                    <td>L {Number(cuenta.saldo).toFixed(2)}</td>
                    <td>
                      {cuenta.fecha_factura
                        ? new Date(cuenta.fecha_factura).toLocaleDateString()
                        : cuenta.fecha_inicio
                        ? new Date(cuenta.fecha_inicio).toLocaleDateString()
                        : "-"}
                    </td>
                    <td>
                      {cuenta.fecha_vencimiento
                        ? new Date(cuenta.fecha_vencimiento).toLocaleDateString()
                        : "-"}
                    </td>
                    <td>
                      {Number(cuenta.dias_atraso || 0) > 0 ? (
                        <span className="text-danger fw-bold">
                          {cuenta.dias_atraso} días
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>{renderEstado(cuenta)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-info btn-sm"
                        onClick={() => verDetalle(cuenta.id)}
                      >
                        Ver / Abonar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detalleVisible && (
        <div className="card shadow-sm p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2>Detalle cuenta #{detalleVisible.cuenta.id}</h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setDetalleVisible(null)}
            >
              Cerrar
            </button>
          </div>

          <div className="mb-4">
            <p><strong>Cliente:</strong> {detalleVisible.cuenta.cliente}</p>
            <p><strong>Factura:</strong> #{detalleVisible.cuenta.factura_id}</p>
            <p><strong>Total factura:</strong> L {Number(detalleVisible.cuenta.total_factura || 0).toFixed(2)}</p>
            <p><strong>Saldo:</strong> L {Number(detalleVisible.cuenta.saldo).toFixed(2)}</p>
            <p>
              <strong>Fecha de vencimiento:</strong>{" "}
              {detalleVisible.cuenta.fecha_vencimiento
                ? new Date(detalleVisible.cuenta.fecha_vencimiento).toLocaleDateString()
                : "-"}
            </p>
            <p>
              <strong>Días de atraso:</strong>{" "}
              {Number(detalleVisible.cuenta.dias_atraso || 0) > 0
                ? `${detalleVisible.cuenta.dias_atraso} día(s)`
                : "-"}
            </p>
            <p><strong>Estado:</strong> {detalleVisible.cuenta.estado_calculado || detalleVisible.cuenta.estado}</p>
          </div>

          {(detalleVisible.cuenta.estado_calculado || detalleVisible.cuenta.estado) !== "PAGADA" && (
            <div className="card border p-3 mb-4">
              <h4 className="mb-3">Registrar abono</h4>
              <div className="row">
                <div className="col-md-3 mb-3">
                  <label className="form-label">Monto</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={montoAbono}
                    onChange={(e) => setMontoAbono(e.target.value)}
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label className="form-label">Observación</label>
                  <input
                    type="text"
                    className="form-control"
                    value={observacion}
                    onChange={(e) => setObservacion(e.target.value)}
                  />
                </div>

                <div className="col-md-3 mb-3 d-flex align-items-end">
                  <button
                    type="button"
                    className="btn btn-success w-100"
                    onClick={guardarAbono}
                  >
                    Guardar abono
                  </button>
                </div>
              </div>
            </div>
          )}

          <h4 className="mb-3">Historial de abonos</h4>

          {detalleVisible.abonos.length === 0 ? (
            <p>No hay abonos registrados.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover align-middle">
                <thead className="table-dark">
                  <tr>
                    <th>ID</th>
                    <th>Fecha</th>
                    <th>Monto</th>
                    <th>Observación</th>
                    <th>Usuario</th>
                    <th>PDF</th>
                  </tr>
                </thead>
                <tbody>
                  {detalleVisible.abonos.map((abono) => (
                    <tr key={abono.id}>
                      <td>{abono.id}</td>
                      <td>{new Date(abono.fecha).toLocaleString()}</td>
                      <td>L {Number(abono.monto).toFixed(2)}</td>
                      <td>{abono.observacion || "-"}</td>
                      <td>{abono.usuario || "-"}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => descargarReciboAbono(abono)}
                        >
                          PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}