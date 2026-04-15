import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Alerta from "../components/Alerta";
import Loader from "../components/Loader";
import ConfirmModal from "../components/ConfirmModal";
import {
  obtenerUsuarios,
  obtenerRoles,
  crearUsuario,
  actualizarEstadoUsuario,
  cambiarPasswordUsuario,
  actualizarRolUsuario
} from "../services/usuarioService";

const estadoInicial = {
  nombre: "",
  usuario: "",
  password: "",
  rol_id: "",
  activo: true
};

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [formulario, setFormulario] = useState(estadoInicial);

  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });
  const [cargando, setCargando] = useState(true);

  const [modalEstadoVisible, setModalEstadoVisible] = useState(false);
  const [usuarioEstado, setUsuarioEstado] = useState(null);

  const [modalRolVisible, setModalRolVisible] = useState(false);
  const [usuarioRol, setUsuarioRol] = useState(null);
  const [nuevoRolId, setNuevoRolId] = useState("");

  const [modalPasswordVisible, setModalPasswordVisible] = useState(false);
  const [usuarioPassword, setUsuarioPassword] = useState(null);
  const [nuevaPassword, setNuevaPassword] = useState("");

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setAlerta({ tipo: "", mensaje: "" });

      const [dataUsuarios, dataRoles] = await Promise.all([
        obtenerUsuarios(),
        obtenerRoles()
      ]);

      setUsuarios(Array.isArray(dataUsuarios) ? dataUsuarios : []);
      setRoles(Array.isArray(dataRoles) ? dataRoles : []);
    } catch (error) {
      console.error("Error al cargar usuarios:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al cargar usuarios"
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;

    setFormulario((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const limpiarFormulario = () => {
    setFormulario(estadoInicial);
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setAlerta({ tipo: "", mensaje: "" });

    if (!formulario.nombre || !formulario.usuario || !formulario.password || !formulario.rol_id) {
      setAlerta({
        tipo: "warning",
        mensaje: "Completa todos los campos obligatorios"
      });
      return;
    }

    try {
      await crearUsuario({
        nombre: formulario.nombre,
        usuario: formulario.usuario,
        password: formulario.password,
        rol_id: Number(formulario.rol_id),
        activo: formulario.activo
      });

      setAlerta({
        tipo: "success",
        mensaje: "Usuario creado correctamente"
      });

      limpiarFormulario();
      await cargarDatos();
    } catch (error) {
      console.error("Error al crear usuario:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al crear usuario"
      });
    }
  };

  const abrirModalEstado = (usuario) => {
    setUsuarioEstado(usuario);
    setModalEstadoVisible(true);
  };

  const confirmarCambioEstado = async () => {
    if (!usuarioEstado) return;

    try {
      await actualizarEstadoUsuario(usuarioEstado.id, !usuarioEstado.activo);

      setAlerta({
        tipo: "success",
        mensaje: `Usuario ${usuarioEstado.activo ? "desactivado" : "activado"} correctamente`
      });

      setModalEstadoVisible(false);
      setUsuarioEstado(null);
      await cargarDatos();
    } catch (error) {
      console.error("Error al actualizar estado:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al actualizar estado"
      });
    }
  };

  const abrirModalRol = (usuario) => {
    setUsuarioRol(usuario);
    setNuevoRolId(String(usuario.rol_id || ""));
    setModalRolVisible(true);
  };

  const confirmarCambioRol = async () => {
    if (!usuarioRol || !nuevoRolId) {
      setAlerta({
        tipo: "warning",
        mensaje: "Selecciona un rol válido"
      });
      return;
    }

    try {
      await actualizarRolUsuario(usuarioRol.id, Number(nuevoRolId));

      setAlerta({
        tipo: "success",
        mensaje: "Rol actualizado correctamente"
      });

      setModalRolVisible(false);
      setUsuarioRol(null);
      setNuevoRolId("");
      await cargarDatos();
    } catch (error) {
      console.error("Error al actualizar rol:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al actualizar rol"
      });
    }
  };

  const abrirModalPassword = (usuario) => {
    setUsuarioPassword(usuario);
    setNuevaPassword("");
    setModalPasswordVisible(true);
  };

  const confirmarCambioPassword = async () => {
    if (!usuarioPassword || !nuevaPassword) {
      setAlerta({
        tipo: "warning",
        mensaje: "Escribe una nueva contraseña"
      });
      return;
    }

    try {
      await cambiarPasswordUsuario(usuarioPassword.id, nuevaPassword);

      setAlerta({
        tipo: "success",
        mensaje: "Contraseña actualizada correctamente"
      });

      setModalPasswordVisible(false);
      setUsuarioPassword(null);
      setNuevaPassword("");
    } catch (error) {
      console.error("Error al cambiar contraseña:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al cambiar contraseña"
      });
    }
  };

  return (
    <Layout>
      <div className="card shadow-sm p-4 mb-4">
        <h1 className="mb-4">Usuarios</h1>

        <Alerta
          tipo={alerta.tipo}
          mensaje={alerta.mensaje}
          onClose={() => setAlerta({ tipo: "", mensaje: "" })}
        />

        <form onSubmit={manejarSubmit}>
          <div className="row">
            <div className="col-md-4 mb-3">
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

            <div className="col-md-4 mb-3">
              <label className="form-label">Usuario</label>
              <input
                type="text"
                className="form-control"
                name="usuario"
                value={formulario.usuario}
                onChange={manejarCambio}
                required
              />
            </div>

            <div className="col-md-4 mb-3">
              <label className="form-label">Contraseña</label>
              <input
                type="password"
                className="form-control"
                name="password"
                value={formulario.password}
                onChange={manejarCambio}
                required
              />
            </div>

            <div className="col-md-3 mb-3">
              <label className="form-label">Rol</label>
              <select
                className="form-select"
                name="rol_id"
                value={formulario.rol_id}
                onChange={manejarCambio}
                required
              >
                <option value="">Seleccione</option>
                {roles.map((rol) => (
                  <option key={rol.id} value={rol.id}>
                    {rol.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-12 mb-3">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="activo"
                  checked={formulario.activo}
                  onChange={manejarCambio}
                  id="activoUsuario"
                />
                <label className="form-check-label" htmlFor="activoUsuario">
                  Activo
                </label>
              </div>
            </div>
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-success">
              Guardar usuario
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
        <h2 className="mb-4">Listado de usuarios</h2>

        {cargando ? (
          <Loader texto="Cargando usuarios..." />
        ) : usuarios.length === 0 ? (
          <p>No hay usuarios registrados.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Activo</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((usuario) => (
                  <tr key={usuario.id}>
                    <td>{usuario.id}</td>
                    <td>{usuario.nombre}</td>
                    <td>{usuario.usuario}</td>
                    <td>{usuario.rol}</td>
                    <td>
                      <span
                        className={`estado-badge ${
                          usuario.activo ? "estado-pagado" : "estado-pendiente"
                        }`}
                      >
                        {usuario.activo ? "Sí" : "No"}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => abrirModalRol(usuario)}
                        >
                          Cambiar rol
                        </button>

                        <button
                          type="button"
                          className={`btn btn-sm ${
                            usuario.activo ? "btn-warning" : "btn-success"
                          }`}
                          onClick={() => abrirModalEstado(usuario)}
                        >
                          {usuario.activo ? "Desactivar" : "Activar"}
                        </button>

                        <button
                          type="button"
                          className="btn btn-info btn-sm"
                          onClick={() => abrirModalPassword(usuario)}
                        >
                          Cambiar contraseña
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
        show={modalEstadoVisible}
        titulo={usuarioEstado?.activo ? "Desactivar usuario" : "Activar usuario"}
        mensaje={
          usuarioEstado
            ? `¿Deseas ${usuarioEstado.activo ? "desactivar" : "activar"} al usuario ${usuarioEstado.usuario}?`
            : "¿Deseas cambiar el estado del usuario?"
        }
        textoConfirmar={usuarioEstado?.activo ? "Desactivar" : "Activar"}
        textoCancelar="Cancelar"
        variant={usuarioEstado?.activo ? "danger" : "success"}
        onConfirm={confirmarCambioEstado}
        onCancel={() => {
          setModalEstadoVisible(false);
          setUsuarioEstado(null);
        }}
      />

      {modalRolVisible && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h4 className="mb-3">Cambiar rol</h4>

            <p className="mb-3">
              {usuarioRol
                ? `Selecciona el nuevo rol para ${usuarioRol.usuario}.`
                : "Selecciona un nuevo rol."}
            </p>

            <div className="mb-3">
              <label className="form-label">Rol</label>
              <select
                className="form-select"
                value={nuevoRolId}
                onChange={(e) => setNuevoRolId(e.target.value)}
              >
                <option value="">Seleccione</option>
                {roles.map((rol) => (
                  <option key={rol.id} value={rol.id}>
                    {rol.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setModalRolVisible(false);
                  setUsuarioRol(null);
                  setNuevoRolId("");
                }}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={confirmarCambioRol}
              >
                Guardar cambio
              </button>
            </div>
          </div>
        </div>
      )}

      {modalPasswordVisible && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h4 className="mb-3">Cambiar contraseña</h4>

            <p className="mb-3">
              {usuarioPassword
                ? `Escribe la nueva contraseña para ${usuarioPassword.usuario}.`
                : "Escribe la nueva contraseña."}
            </p>

            <div className="mb-3">
              <label className="form-label">Nueva contraseña</label>
              <input
                type="password"
                className="form-control"
                value={nuevaPassword}
                onChange={(e) => setNuevaPassword(e.target.value)}
              />
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setModalPasswordVisible(false);
                  setUsuarioPassword(null);
                  setNuevaPassword("");
                }}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="btn btn-info"
                onClick={confirmarCambioPassword}
              >
                Guardar contraseña
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}