import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Alerta from "../components/Alerta";
import Loader from "../components/Loader";
import ConfirmModal from "../components/ConfirmModal";
import {
  obtenerProveedores,
  crearProveedor,
  actualizarProveedor,
  actualizarEstadoProveedor
} from "../services/proveedorService";

const estadoInicial = {
  nombre: "",
  rtn: "",
  telefono: "",
  direccion: "",
  correo: "",
  contacto: "",
  activo: true
};

export default function Proveedores() {
  const [proveedores, setProveedores] = useState([]);
  const [formulario, setFormulario] = useState(estadoInicial);

  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });
  const [cargando, setCargando] = useState(true);

  const [modalGuardarVisible, setModalGuardarVisible] = useState(false);
  const [modalEstadoVisible, setModalEstadoVisible] = useState(false);
  const [proveedorEstado, setProveedorEstado] = useState(null);

  const [modalEditarVisible, setModalEditarVisible] = useState(false);
  const [proveedorEditando, setProveedorEditando] = useState(null);
  const [formEditar, setFormEditar] = useState(estadoInicial);

  const cargarProveedores = async () => {
    try {
      setCargando(true);
      setAlerta({ tipo: "", mensaje: "" });

      const data = await obtenerProveedores();
      setProveedores(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar proveedores:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al cargar proveedores"
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProveedores();
  }, []);

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;

    setFormulario((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const manejarCambioEditar = (e) => {
    const { name, value, type, checked } = e.target;

    setFormEditar((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const limpiarFormulario = () => {
    setFormulario(estadoInicial);
  };

  const guardarProveedor = async () => {
    setModalGuardarVisible(false);

    try {
      await crearProveedor(formulario);

      setAlerta({
        tipo: "success",
        mensaje: "Proveedor creado correctamente"
      });

      limpiarFormulario();
      await cargarProveedores();
    } catch (error) {
      console.error("Error al crear proveedor:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al crear proveedor"
      });
    }
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setAlerta({ tipo: "", mensaje: "" });

    if (!formulario.nombre) {
      setAlerta({
        tipo: "warning",
        mensaje: "El nombre del proveedor es obligatorio"
      });
      return;
    }

    setModalGuardarVisible(true);
  };

  const abrirModalEstado = (proveedor) => {
    setProveedorEstado(proveedor);
    setModalEstadoVisible(true);
  };

  const confirmarCambioEstado = async () => {
    if (!proveedorEstado) return;

    try {
      await actualizarEstadoProveedor(proveedorEstado.id, !proveedorEstado.activo);

      setAlerta({
        tipo: "success",
        mensaje: `Proveedor ${proveedorEstado.activo ? "desactivado" : "activado"} correctamente`
      });

      setModalEstadoVisible(false);
      setProveedorEstado(null);
      await cargarProveedores();
    } catch (error) {
      console.error("Error al actualizar estado del proveedor:", error);
      setAlerta({
        tipo: "danger",
        mensaje:
          error.response?.data?.mensaje || "Error al actualizar estado del proveedor"
      });
    }
  };

  const abrirModalEditar = (proveedor) => {
    setProveedorEditando(proveedor);
    setFormEditar({
      nombre: proveedor.nombre || "",
      rtn: proveedor.rtn || "",
      telefono: proveedor.telefono || "",
      direccion: proveedor.direccion || "",
      correo: proveedor.correo || "",
      contacto: proveedor.contacto || "",
      activo: Boolean(proveedor.activo)
    });
    setModalEditarVisible(true);
  };

  const guardarEdicion = async () => {
    if (!proveedorEditando) return;

    if (!formEditar.nombre) {
      setAlerta({
        tipo: "warning",
        mensaje: "El nombre del proveedor es obligatorio"
      });
      return;
    }

    try {
      await actualizarProveedor(proveedorEditando.id, formEditar);

      setAlerta({
        tipo: "success",
        mensaje: "Proveedor actualizado correctamente"
      });

      setModalEditarVisible(false);
      setProveedorEditando(null);
      await cargarProveedores();
    } catch (error) {
      console.error("Error al actualizar proveedor:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al actualizar proveedor"
      });
    }
  };

  return (
    <Layout>
      <div className="card shadow-sm p-4 mb-4">
        <h1 className="mb-4">Proveedores</h1>

        <Alerta
          tipo={alerta.tipo}
          mensaje={alerta.mensaje}
          onClose={() => setAlerta({ tipo: "", mensaje: "" })}
        />

        <form onSubmit={manejarSubmit}>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Nombre</label>
              <input
                type="text"
                className="form-control"
                name="nombre"
                value={formulario.nombre}
                onChange={manejarCambio}
                required
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">RTN</label>
              <input
                type="text"
                className="form-control"
                name="rtn"
                value={formulario.rtn}
                onChange={manejarCambio}
              />
            </div>

            <div className="col-md-4 mb-3">
              <label className="form-label">Teléfono</label>
              <input
                type="text"
                className="form-control"
                name="telefono"
                value={formulario.telefono}
                onChange={manejarCambio}
              />
            </div>

            <div className="col-md-4 mb-3">
              <label className="form-label">Correo</label>
              <input
                type="email"
                className="form-control"
                name="correo"
                value={formulario.correo}
                onChange={manejarCambio}
              />
            </div>

            <div className="col-md-4 mb-3">
              <label className="form-label">Contacto</label>
              <input
                type="text"
                className="form-control"
                name="contacto"
                value={formulario.contacto}
                onChange={manejarCambio}
              />
            </div>

            <div className="col-md-12 mb-3">
              <label className="form-label">Dirección</label>
              <input
                type="text"
                className="form-control"
                name="direccion"
                value={formulario.direccion}
                onChange={manejarCambio}
              />
            </div>

            <div className="col-md-12 mb-3">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="activo"
                  checked={formulario.activo}
                  onChange={manejarCambio}
                  id="activoProveedor"
                />
                <label className="form-check-label" htmlFor="activoProveedor">
                  Activo
                </label>
              </div>
            </div>
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-success">
              Guardar proveedor
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={limpiarFormulario}
            >
              Limpiar
            </button>
          </div>
        </form>
      </div>

      <div className="card shadow-sm p-4">
        <h2 className="mb-4">Listado de proveedores</h2>

        {cargando ? (
          <Loader texto="Cargando proveedores..." />
        ) : proveedores.length === 0 ? (
          <p>No hay proveedores registrados.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>RTN</th>
                  <th>Teléfono</th>
                  <th>Correo</th>
                  <th>Contacto</th>
                  <th>Dirección</th>
                  <th>Activo</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {proveedores.map((proveedor) => (
                  <tr key={proveedor.id}>
                    <td>{proveedor.id}</td>
                    <td>{proveedor.nombre}</td>
                    <td>{proveedor.rtn || "-"}</td>
                    <td>{proveedor.telefono || "-"}</td>
                    <td>{proveedor.correo || "-"}</td>
                    <td>{proveedor.contacto || "-"}</td>
                    <td>{proveedor.direccion || "-"}</td>
                    <td>
                      <span
                        className={`estado-badge ${
                          proveedor.activo ? "estado-pagado" : "estado-pendiente"
                        }`}
                      >
                        {proveedor.activo ? "Sí" : "No"}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => abrirModalEditar(proveedor)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className={`btn btn-sm ${
                            proveedor.activo ? "btn-warning" : "btn-success"
                          }`}
                          onClick={() => abrirModalEstado(proveedor)}
                        >
                          {proveedor.activo ? "Desactivar" : "Activar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        show={modalGuardarVisible}
        titulo="Guardar proveedor"
        mensaje="¿Deseas guardar este proveedor?"
        textoConfirmar="Guardar"
        textoCancelar="Cancelar"
        variant="success"
        onConfirm={guardarProveedor}
        onCancel={() => setModalGuardarVisible(false)}
      />

      <ConfirmModal
        show={modalEstadoVisible}
        titulo={proveedorEstado?.activo ? "Desactivar proveedor" : "Activar proveedor"}
        mensaje={
          proveedorEstado
            ? `¿Deseas ${proveedorEstado.activo ? "desactivar" : "activar"} al proveedor ${proveedorEstado.nombre}?`
            : "¿Deseas cambiar el estado del proveedor?"
        }
        textoConfirmar={proveedorEstado?.activo ? "Desactivar" : "Activar"}
        textoCancelar="Cancelar"
        variant={proveedorEstado?.activo ? "danger" : "success"}
        onConfirm={confirmarCambioEstado}
        onCancel={() => {
          setModalEstadoVisible(false);
          setProveedorEstado(null);
        }}
      />

      {modalEditarVisible && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h4 className="mb-3">Editar proveedor</h4>

            <div className="row">
              <div className="col-md-12 mb-3">
                <label className="form-label">Nombre</label>
                <input
                  type="text"
                  className="form-control"
                  name="nombre"
                  value={formEditar.nombre}
                  onChange={manejarCambioEditar}
                />
              </div>

              <div className="col-md-12 mb-3">
                <label className="form-label">RTN</label>
                <input
                  type="text"
                  className="form-control"
                  name="rtn"
                  value={formEditar.rtn}
                  onChange={manejarCambioEditar}
                />
              </div>

              <div className="col-md-12 mb-3">
                <label className="form-label">Teléfono</label>
                <input
                  type="text"
                  className="form-control"
                  name="telefono"
                  value={formEditar.telefono}
                  onChange={manejarCambioEditar}
                />
              </div>

              <div className="col-md-12 mb-3">
                <label className="form-label">Correo</label>
                <input
                  type="email"
                  className="form-control"
                  name="correo"
                  value={formEditar.correo}
                  onChange={manejarCambioEditar}
                />
              </div>

              <div className="col-md-12 mb-3">
                <label className="form-label">Contacto</label>
                <input
                  type="text"
                  className="form-control"
                  name="contacto"
                  value={formEditar.contacto}
                  onChange={manejarCambioEditar}
                />
              </div>

              <div className="col-md-12 mb-3">
                <label className="form-label">Dirección</label>
                <input
                  type="text"
                  className="form-control"
                  name="direccion"
                  value={formEditar.direccion}
                  onChange={manejarCambioEditar}
                />
              </div>

              <div className="col-md-12 mb-3">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    name="activo"
                    checked={formEditar.activo}
                    onChange={manejarCambioEditar}
                    id="activoProveedorEditar"
                  />
                  <label
                    className="form-check-label"
                    htmlFor="activoProveedorEditar"
                  >
                    Activo
                  </label>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setModalEditarVisible(false);
                  setProveedorEditando(null);
                }}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={guardarEdicion}
              >
                Guardar cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}