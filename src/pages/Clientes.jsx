import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Alerta from "../components/Alerta";
import Loader from "../components/Loader";
import ConfirmModal from "../components/ConfirmModal";
import {
  obtenerClientes,
  crearCliente,
  actualizarCliente,
  actualizarEstadoCliente
} from "../services/clienteService";

const estadoInicial = {
  nombre: "",
  rtn: "",
  telefono: "",
  direccion: "",
  correo: "",
  activo: true
};

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [formulario, setFormulario] = useState(estadoInicial);

  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });
  const [cargando, setCargando] = useState(true);

  const [modalGuardarVisible, setModalGuardarVisible] = useState(false);
  const [modalEstadoVisible, setModalEstadoVisible] = useState(false);
  const [clienteEstado, setClienteEstado] = useState(null);

  const [modalEditarVisible, setModalEditarVisible] = useState(false);
  const [clienteEditando, setClienteEditando] = useState(null);
  const [formEditar, setFormEditar] = useState(estadoInicial);

  const cargarClientes = async () => {
    try {
      setCargando(true);
      setAlerta({ tipo: "", mensaje: "" });

      const data = await obtenerClientes();
      setClientes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar clientes:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al cargar clientes"
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarClientes();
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

  const guardarCliente = async () => {
    setModalGuardarVisible(false);

    try {
      await crearCliente(formulario);

      setAlerta({
        tipo: "success",
        mensaje: "Cliente creado correctamente"
      });

      limpiarFormulario();
      await cargarClientes();
    } catch (error) {
      console.error("Error al crear cliente:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al crear cliente"
      });
    }
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setAlerta({ tipo: "", mensaje: "" });

    if (!formulario.nombre) {
      setAlerta({
        tipo: "warning",
        mensaje: "El nombre del cliente es obligatorio"
      });
      return;
    }

    setModalGuardarVisible(true);
  };

  const abrirModalEstado = (cliente) => {
    setClienteEstado(cliente);
    setModalEstadoVisible(true);
  };

  const confirmarCambioEstado = async () => {
    if (!clienteEstado) return;

    try {
      await actualizarEstadoCliente(clienteEstado.id, !clienteEstado.activo);

      setAlerta({
        tipo: "success",
        mensaje: `Cliente ${clienteEstado.activo ? "desactivado" : "activado"} correctamente`
      });

      setModalEstadoVisible(false);
      setClienteEstado(null);
      await cargarClientes();
    } catch (error) {
      console.error("Error al actualizar estado del cliente:", error);
      setAlerta({
        tipo: "danger",
        mensaje:
          error.response?.data?.mensaje || "Error al actualizar estado del cliente"
      });
    }
  };

  const abrirModalEditar = (cliente) => {
    setClienteEditando(cliente);
    setFormEditar({
      nombre: cliente.nombre || "",
      rtn: cliente.rtn || "",
      telefono: cliente.telefono || "",
      direccion: cliente.direccion || "",
      correo: cliente.correo || "",
      activo: Boolean(cliente.activo)
    });
    setModalEditarVisible(true);
  };

  const guardarEdicion = async () => {
    if (!clienteEditando) return;

    if (!formEditar.nombre) {
      setAlerta({
        tipo: "warning",
        mensaje: "El nombre del cliente es obligatorio"
      });
      return;
    }

    try {
      await actualizarCliente(clienteEditando.id, formEditar);

      setAlerta({
        tipo: "success",
        mensaje: "Cliente actualizado correctamente"
      });

      setModalEditarVisible(false);
      setClienteEditando(null);
      await cargarClientes();
    } catch (error) {
      console.error("Error al actualizar cliente:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al actualizar cliente"
      });
    }
  };

  return (
    <Layout>
      <div className="card shadow-sm p-4 mb-4">
        <h1 className="mb-4">Clientes</h1>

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
                  id="activoCliente"
                />
                <label className="form-check-label" htmlFor="activoCliente">
                  Activo
                </label>
              </div>
            </div>
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-success">
              Guardar cliente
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
        <h2 className="mb-4">Listado de clientes</h2>

        {cargando ? (
          <Loader texto="Cargando clientes..." />
        ) : clientes.length === 0 ? (
          <p>No hay clientes registrados.</p>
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
                  <th>Dirección</th>
                  <th>Activo</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((cliente) => (
                  <tr key={cliente.id}>
                    <td>{cliente.id}</td>
                    <td>{cliente.nombre}</td>
                    <td>{cliente.rtn || "-"}</td>
                    <td>{cliente.telefono || "-"}</td>
                    <td>{cliente.correo || "-"}</td>
                    <td>{cliente.direccion || "-"}</td>
                    <td>
                      <span
                        className={`estado-badge ${
                          cliente.activo ? "estado-pagado" : "estado-pendiente"
                        }`}
                      >
                        {cliente.activo ? "Sí" : "No"}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => abrirModalEditar(cliente)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className={`btn btn-sm ${
                            cliente.activo ? "btn-warning" : "btn-success"
                          }`}
                          onClick={() => abrirModalEstado(cliente)}
                        >
                          {cliente.activo ? "Desactivar" : "Activar"}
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
        titulo="Guardar cliente"
        mensaje="¿Deseas guardar este cliente?"
        textoConfirmar="Guardar"
        textoCancelar="Cancelar"
        variant="success"
        onConfirm={guardarCliente}
        onCancel={() => setModalGuardarVisible(false)}
      />

      <ConfirmModal
        show={modalEstadoVisible}
        titulo={clienteEstado?.activo ? "Desactivar cliente" : "Activar cliente"}
        mensaje={
          clienteEstado
            ? `¿Deseas ${clienteEstado.activo ? "desactivar" : "activar"} al cliente ${clienteEstado.nombre}?`
            : "¿Deseas cambiar el estado del cliente?"
        }
        textoConfirmar={clienteEstado?.activo ? "Desactivar" : "Activar"}
        textoCancelar="Cancelar"
        variant={clienteEstado?.activo ? "danger" : "success"}
        onConfirm={confirmarCambioEstado}
        onCancel={() => {
          setModalEstadoVisible(false);
          setClienteEstado(null);
        }}
      />

      {modalEditarVisible && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h4 className="mb-3">Editar cliente</h4>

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
                    id="activoClienteEditar"
                  />
                  <label
                    className="form-check-label"
                    htmlFor="activoClienteEditar"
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
                  setClienteEditando(null);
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