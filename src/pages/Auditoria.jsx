import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { obtenerAuditoria } from "../services/auditoriaService";

const filtrosIniciales = {
  modulo: "",
  accion: "",
  usuario: "",
  fecha_inicio: "",
  fecha_fin: ""
};

export default function Auditoria() {
  const [registros, setRegistros] = useState([]);
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(true);

  const cargarAuditoria = async (filtrosActuales = filtros) => {
    try {
      setCargando(true);
      setMensaje("");

      const data = await obtenerAuditoria(filtrosActuales);
      setRegistros(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar auditoría:", error);
      setMensaje(error.response?.data?.mensaje || "Error al cargar auditoría");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarAuditoria();
  }, []);

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFiltros((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const aplicarFiltros = (e) => {
    e.preventDefault();
    cargarAuditoria(filtros);
  };

  const limpiarFiltros = async () => {
    setFiltros(filtrosIniciales);
    await cargarAuditoria(filtrosIniciales);
  };

  return (
    <Layout>
      <div className="dashboard-hero mb-4">
        <div className="dashboard-hero-content">
          <div>
            <p className="dashboard-hero-label">Auditoría</p>
            <h1 className="dashboard-hero-title">Historial del sistema</h1>
            <p className="dashboard-hero-text">
              Consulta las acciones realizadas por los usuarios dentro del sistema.
            </p>
          </div>
        </div>
      </div>

      {mensaje && <div className="alert alert-info">{mensaje}</div>}

      <div className="card shadow-sm p-4 mb-4">
        <h4 className="mb-3">Filtros</h4>

        <form onSubmit={aplicarFiltros}>
          <div className="row">
            <div className="col-md-3 mb-3">
              <label className="form-label">Módulo</label>
              <select
                className="form-select"
                name="modulo"
                value={filtros.modulo}
                onChange={manejarCambio}
              >
                <option value="">Todos</option>
                <option value="FACTURAS">FACTURAS</option>
                <option value="USUARIOS">USUARIOS</option>
                <option value="CONFIGURACION">CONFIGURACION</option>
                <option value="COTIZACIONES">COTIZACIONES</option>
                <option value="CUENTAS">CUENTAS</option>
              </select>
            </div>

            <div className="col-md-3 mb-3">
              <label className="form-label">Acción</label>
              <select
                className="form-select"
                name="accion"
                value={filtros.accion}
                onChange={manejarCambio}
              >
                <option value="">Todas</option>
                <option value="CREAR">CREAR</option>
                <option value="EDITAR">EDITAR</option>
                <option value="CONVERTIR">CONVERTIR</option>
                <option value="ABONO">ABONO</option>
              </select>
            </div>

            <div className="col-md-3 mb-3">
              <label className="form-label">Usuario</label>
              <input
                type="text"
                className="form-control"
                name="usuario"
                value={filtros.usuario}
                onChange={manejarCambio}
                placeholder="Ej: admin"
              />
            </div>

            <div className="col-md-3 mb-3">
              <label className="form-label">Fecha inicio</label>
              <input
                type="date"
                className="form-control"
                name="fecha_inicio"
                value={filtros.fecha_inicio}
                onChange={manejarCambio}
              />
            </div>

            <div className="col-md-3 mb-3">
              <label className="form-label">Fecha fin</label>
              <input
                type="date"
                className="form-control"
                name="fecha_fin"
                value={filtros.fecha_fin}
                onChange={manejarCambio}
              />
            </div>
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-primary">
              Filtrar
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={limpiarFiltros}
            >
              Limpiar
            </button>
          </div>
        </form>
      </div>

      <div className="card shadow-sm p-4">
        <h4 className="mb-3">Registros de auditoría</h4>

        {cargando ? (
          <p>Cargando auditoría...</p>
        ) : registros.length === 0 ? (
          <p>No hay registros disponibles.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Usuario</th>
                  <th>Acción</th>
                  <th>Módulo</th>
                  <th>Descripción</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {registros.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.usuario_nombre || "Sin usuario"}</td>
                    <td>{item.accion}</td>
                    <td>{item.modulo}</td>
                    <td>{item.descripcion}</td>
                    <td>{new Date(item.fecha).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}