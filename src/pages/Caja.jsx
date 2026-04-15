import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Alerta from "../components/Alerta";
import Loader from "../components/Loader";
import ConfirmModal from "../components/ConfirmModal";
import {
  abrirCaja,
  cerrarCaja,
  obtenerCajaDelDia,
  obtenerHistorialCaja
} from "../services/cajaService";

export default function Caja() {
  const [cajaHoy, setCajaHoy] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });

  const [montoInicial, setMontoInicial] = useState("");
  const [montoContado, setMontoContado] = useState("");
  const [observacion, setObservacion] = useState("");

  const [modalAbrir, setModalAbrir] = useState(false);
  const [modalCerrar, setModalCerrar] = useState(false);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setAlerta({ tipo: "", mensaje: "" });

      const [hoy, hist] = await Promise.all([
        obtenerCajaDelDia(),
        obtenerHistorialCaja()
      ]);

      setCajaHoy(hoy);
      setHistorial(Array.isArray(hist) ? hist : []);
    } catch (error) {
      console.error("Error al cargar caja:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al cargar caja"
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const confirmarAbrirCaja = async () => {
    try {
      await abrirCaja({
        monto_inicial: Number(montoInicial || 0),
        observacion
      });

      setAlerta({
        tipo: "success",
        mensaje: "Caja abierta correctamente"
      });

      setMontoInicial("");
      setObservacion("");
      setModalAbrir(false);
      await cargarDatos();
    } catch (error) {
      console.error("Error al abrir caja:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al abrir caja"
      });
    }
  };

  const confirmarCerrarCaja = async () => {
    try {
      await cerrarCaja({
        monto_contado: Number(montoContado || 0),
        observacion
      });

      setAlerta({
        tipo: "success",
        mensaje: "Caja cerrada correctamente"
      });

      setMontoContado("");
      setObservacion("");
      setModalCerrar(false);
      await cargarDatos();
    } catch (error) {
      console.error("Error al cerrar caja:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al cerrar caja"
      });
    }
  };

  const caja = cajaHoy?.caja || null;
  const abierta = cajaHoy?.abierta;

  return (
    <Layout>
      <div className="card shadow-sm p-4 mb-4">
        <h1 className="mb-4">Caja</h1>

        <Alerta
          tipo={alerta.tipo}
          mensaje={alerta.mensaje}
          onClose={() => setAlerta({ tipo: "", mensaje: "" })}
        />

        {cargando ? (
          <Loader texto="Cargando caja..." />
        ) : !abierta ? (
          <div>
            <p>No hay caja abierta hoy.</p>

            <div className="row">
              <div className="col-md-3 mb-3">
                <label className="form-label">Monto inicial</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control"
                  value={montoInicial}
                  onChange={(e) => setMontoInicial(e.target.value)}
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
                  onClick={() => setModalAbrir(true)}
                >
                  Abrir caja
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h3 className="mb-3">Caja abierta</h3>

            <div className="row">
              <div className="col-md-4 mb-3">
                <div className="card p-3 h-100">
                  <h6 className="text-muted">Monto inicial</h6>
                  <h4>L {Number(caja.monto_inicial || 0).toFixed(2)}</h4>
                </div>
              </div>

              <div className="col-md-4 mb-3">
                <div className="card p-3 h-100">
                  <h6 className="text-muted">Ventas contado</h6>
                  <h4>L {Number(caja.ventas_contado || 0).toFixed(2)}</h4>
                </div>
              </div>

              <div className="col-md-4 mb-3">
                <div className="card p-3 h-100">
                  <h6 className="text-muted">Ventas crédito</h6>
                  <h4>L {Number(caja.ventas_credito || 0).toFixed(2)}</h4>
                </div>
              </div>

              <div className="col-md-4 mb-3">
                <div className="card p-3 h-100">
                  <h6 className="text-muted">Efectivo esperado</h6>
                  <h4>L {Number(caja.efectivo_esperado || 0).toFixed(2)}</h4>
                </div>
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Monto contado real</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control"
                  value={montoContado}
                  onChange={(e) => setMontoContado(e.target.value)}
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Observación</label>
                <input
                  type="text"
                  className="form-control"
                  value={observacion}
                  onChange={(e) => setObservacion(e.target.value)}
                />
              </div>
            </div>

            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setModalCerrar(true)}
            >
              Cerrar caja
            </button>
          </div>
        )}
      </div>

      <div className="card shadow-sm p-4">
        <h2 className="mb-4">Historial de caja</h2>

        {cargando ? (
          <Loader texto="Cargando historial..." />
        ) : historial.length === 0 ? (
          <p>No hay registros de caja.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Fecha</th>
                  <th>Usuario</th>
                  <th>Inicial</th>
                  <th>Contado</th>
                  <th>Crédito</th>
                  <th>Esperado</th>
                  <th>Contado real</th>
                  <th>Diferencia</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {historial.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{new Date(item.fecha_apertura).toLocaleString()}</td>
                    <td>{item.usuario}</td>
                    <td>L {Number(item.monto_inicial || 0).toFixed(2)}</td>
                    <td>L {Number(item.ventas_contado || 0).toFixed(2)}</td>
                    <td>L {Number(item.ventas_credito || 0).toFixed(2)}</td>
                    <td>L {Number(item.efectivo_esperado || 0).toFixed(2)}</td>
                    <td>
                      {item.monto_contado !== null
                        ? `L ${Number(item.monto_contado).toFixed(2)}`
                        : "-"}
                    </td>
                    <td
                      className={
                        Number(item.diferencia || 0) < 0
                          ? "text-danger fw-bold"
                          : Number(item.diferencia || 0) > 0
                          ? "text-success fw-bold"
                          : ""
                      }
                    >
                      {item.diferencia !== null
                        ? `L ${Number(item.diferencia).toFixed(2)}`
                        : "-"}
                    </td>
                    <td>{item.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        show={modalAbrir}
        titulo="Abrir caja"
        mensaje="¿Deseas abrir la caja con este monto inicial?"
        textoConfirmar="Abrir"
        textoCancelar="Cancelar"
        variant="success"
        onConfirm={confirmarAbrirCaja}
        onCancel={() => setModalAbrir(false)}
      />

      <ConfirmModal
        show={modalCerrar}
        titulo="Cerrar caja"
        mensaje="¿Deseas cerrar la caja con el monto contado ingresado?"
        textoConfirmar="Cerrar"
        textoCancelar="Cancelar"
        variant="danger"
        onConfirm={confirmarCerrarCaja}
        onCancel={() => setModalCerrar(false)}
      />
    </Layout>
  );
}