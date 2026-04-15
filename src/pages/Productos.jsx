import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Alerta from "../components/Alerta";
import Loader from "../components/Loader";
import ConfirmModal from "../components/ConfirmModal";
import {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  actualizarEstadoProducto
} from "../services/productoService";

const estadoInicial = {
  codigo: "",
  nombre: "",
  descripcion: "",
  precio_compra: "",
  precio_venta: "",
  stock: 0,
  activo: true
};

const filtrosIniciales = {
  busqueda: "",
  activo: "",
  bajo_stock: ""
};

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [formulario, setFormulario] = useState(estadoInicial);
  const [formEditar, setFormEditar] = useState(estadoInicial);
  const [filtros, setFiltros] = useState(filtrosIniciales);

  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });
  const [cargando, setCargando] = useState(true);

  const [modalGuardarVisible, setModalGuardarVisible] = useState(false);
  const [modalEditarVisible, setModalEditarVisible] = useState(false);
  const [modalEstadoVisible, setModalEstadoVisible] = useState(false);

  const [productoEditando, setProductoEditando] = useState(null);
  const [productoEstado, setProductoEstado] = useState(null);

  const cargarProductos = async (filtrosActuales = filtros) => {
    try {
      setCargando(true);
      setAlerta({ tipo: "", mensaje: "" });

      const data = await obtenerProductos(filtrosActuales);
      setProductos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al cargar productos:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al cargar productos"
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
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

  const manejarCambioFiltro = (e) => {
    const { name, value } = e.target;

    setFiltros((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const limpiarFormulario = () => {
    setFormulario(estadoInicial);
  };

  const aplicarFiltros = async (e) => {
    e.preventDefault();
    await cargarProductos(filtros);
  };

  const limpiarFiltros = async () => {
    setFiltros(filtrosIniciales);
    await cargarProductos(filtrosIniciales);
  };

  const manejarSubmit = (e) => {
    e.preventDefault();
    setAlerta({ tipo: "", mensaje: "" });

    if (!formulario.codigo || !formulario.nombre || formulario.precio_venta === "") {
      setAlerta({
        tipo: "warning",
        mensaje: "Código, nombre y precio de venta son obligatorios"
      });
      return;
    }

    setModalGuardarVisible(true);
  };

  const guardarProducto = async () => {
    setModalGuardarVisible(false);

    try {
      await crearProducto({
        ...formulario,
        precio_compra: Number(formulario.precio_compra || 0),
        precio_venta: Number(formulario.precio_venta || 0),
        stock: Number(formulario.stock || 0)
      });

      setAlerta({
        tipo: "success",
        mensaje: "Producto creado correctamente"
      });

      limpiarFormulario();
      await cargarProductos();
    } catch (error) {
      console.error("Error al crear producto:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al crear producto"
      });
    }
  };

  const abrirModalEditar = (producto) => {
    setProductoEditando(producto);
    setFormEditar({
      codigo: producto.codigo || "",
      nombre: producto.nombre || "",
      descripcion: producto.descripcion || "",
      precio_compra: producto.precio_compra ?? "",
      precio_venta: producto.precio_venta ?? "",
      stock: producto.stock ?? 0,
      activo: Boolean(producto.activo)
    });
    setModalEditarVisible(true);
  };

  const guardarEdicion = async () => {
    if (!productoEditando) return;

    if (!formEditar.codigo || !formEditar.nombre || formEditar.precio_venta === "") {
      setAlerta({
        tipo: "warning",
        mensaje: "Código, nombre y precio de venta son obligatorios"
      });
      return;
    }

    try {
      await actualizarProducto(productoEditando.id, {
        ...formEditar,
        precio_compra: Number(formEditar.precio_compra || 0),
        precio_venta: Number(formEditar.precio_venta || 0),
        stock: Number(formEditar.stock || 0)
      });

      setAlerta({
        tipo: "success",
        mensaje: "Producto actualizado correctamente"
      });

      setModalEditarVisible(false);
      setProductoEditando(null);
      await cargarProductos();
    } catch (error) {
      console.error("Error al actualizar producto:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al actualizar producto"
      });
    }
  };

  const abrirModalEstado = (producto) => {
    setProductoEstado(producto);
    setModalEstadoVisible(true);
  };

  const confirmarCambioEstado = async () => {
    if (!productoEstado) return;

    try {
      await actualizarEstadoProducto(productoEstado.id, !productoEstado.activo);

      setAlerta({
        tipo: "success",
        mensaje: `Producto ${productoEstado.activo ? "desactivado" : "activado"} correctamente`
      });

      setModalEstadoVisible(false);
      setProductoEstado(null);
      await cargarProductos();
    } catch (error) {
      console.error("Error al actualizar estado del producto:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al actualizar estado del producto"
      });
    }
  };

  return (
    <Layout>
      <div className="card shadow-sm p-4 mb-4">
        <h1 className="mb-4">Productos</h1>

        <Alerta
          tipo={alerta.tipo}
          mensaje={alerta.mensaje}
          onClose={() => setAlerta({ tipo: "", mensaje: "" })}
        />

        <form onSubmit={manejarSubmit}>
          <div className="row">
            <div className="col-md-3 mb-3">
              <label className="form-label">Código</label>
              <input
                type="text"
                className="form-control"
                name="codigo"
                value={formulario.codigo}
                onChange={manejarCambio}
                required
              />
            </div>

            <div className="col-md-5 mb-3">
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
              <label className="form-label">Descripción</label>
              <input
                type="text"
                className="form-control"
                name="descripcion"
                value={formulario.descripcion}
                onChange={manejarCambio}
              />
            </div>

            <div className="col-md-3 mb-3">
              <label className="form-label">Precio compra</label>
              <input
                type="number"
                step="0.01"
                className="form-control"
                name="precio_compra"
                value={formulario.precio_compra}
                onChange={manejarCambio}
              />
            </div>

            <div className="col-md-3 mb-3">
              <label className="form-label">Precio venta</label>
              <input
                type="number"
                step="0.01"
                className="form-control"
                name="precio_venta"
                value={formulario.precio_venta}
                onChange={manejarCambio}
                required
              />
            </div>

            <div className="col-md-3 mb-3">
              <label className="form-label">Stock</label>
              <input
                type="number"
                className="form-control"
                name="stock"
                value={formulario.stock}
                onChange={manejarCambio}
                min="0"
              />
            </div>

            <div className="col-md-3 mb-3 d-flex align-items-end">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="activo"
                  checked={formulario.activo}
                  onChange={manejarCambio}
                  id="activoProducto"
                />
                <label className="form-check-label" htmlFor="activoProducto">
                  Activo
                </label>
              </div>
            </div>
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-success">
              Guardar producto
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

      <div className="card shadow-sm p-4 mb-4">
        <h2 className="mb-3">Filtros de productos</h2>

        <form onSubmit={aplicarFiltros}>
          <div className="row">
            <div className="col-md-4 mb-3">
              <label className="form-label">Buscar</label>
              <input
                type="text"
                className="form-control"
                name="busqueda"
                value={filtros.busqueda}
                onChange={manejarCambioFiltro}
                placeholder="Código o nombre"
              />
            </div>

            <div className="col-md-3 mb-3">
              <label className="form-label">Activo</label>
              <select
                className="form-select"
                name="activo"
                value={filtros.activo}
                onChange={manejarCambioFiltro}
              >
                <option value="">Todos</option>
                <option value="1">Activos</option>
                <option value="0">Inactivos</option>
              </select>
            </div>

            <div className="col-md-3 mb-3">
              <label className="form-label">Bajo stock</label>
              <select
                className="form-select"
                name="bajo_stock"
                value={filtros.bajo_stock}
                onChange={manejarCambioFiltro}
              >
                <option value="">Todos</option>
                <option value="1">Solo bajo stock</option>
              </select>
            </div>
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-primary">
              Buscar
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
        <h2 className="mb-4">Listado de productos</h2>

        {cargando ? (
          <Loader texto="Cargando productos..." />
        ) : productos.length === 0 ? (
          <p>No hay productos registrados.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Precio compra</th>
                  <th>Precio venta</th>
                  <th>Stock</th>
                  <th>Activo</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.map((producto) => (
                  <tr key={producto.id}>
                    <td>{producto.id}</td>
                    <td>{producto.codigo}</td>
                    <td>{producto.nombre}</td>
                    <td>{producto.descripcion || "-"}</td>
                    <td>L {Number(producto.precio_compra || 0).toFixed(2)}</td>
                    <td>L {Number(producto.precio_venta || 0).toFixed(2)}</td>
                    <td>
                      <span className={Number(producto.stock) <= 5 ? "text-danger fw-bold" : ""}>
                        {producto.stock}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`estado-badge ${
                          producto.activo ? "estado-pagado" : "estado-pendiente"
                        }`}
                      >
                        {producto.activo ? "Sí" : "No"}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => abrirModalEditar(producto)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className={`btn btn-sm ${
                            producto.activo ? "btn-warning" : "btn-success"
                          }`}
                          onClick={() => abrirModalEstado(producto)}
                        >
                          {producto.activo ? "Desactivar" : "Activar"}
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
        titulo="Guardar producto"
        mensaje="¿Deseas guardar este producto?"
        textoConfirmar="Guardar"
        textoCancelar="Cancelar"
        variant="success"
        onConfirm={guardarProducto}
        onCancel={() => setModalGuardarVisible(false)}
      />

      <ConfirmModal
        show={modalEstadoVisible}
        titulo={productoEstado?.activo ? "Desactivar producto" : "Activar producto"}
        mensaje={
          productoEstado
            ? `¿Deseas ${productoEstado.activo ? "desactivar" : "activar"} el producto ${productoEstado.codigo} - ${productoEstado.nombre}?`
            : "¿Deseas cambiar el estado del producto?"
        }
        textoConfirmar={productoEstado?.activo ? "Desactivar" : "Activar"}
        textoCancelar="Cancelar"
        variant={productoEstado?.activo ? "danger" : "success"}
        onConfirm={confirmarCambioEstado}
        onCancel={() => {
          setModalEstadoVisible(false);
          setProductoEstado(null);
        }}
      />

      {modalEditarVisible && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h4 className="mb-3">Editar producto</h4>

            <div className="row">
              <div className="col-md-12 mb-3">
                <label className="form-label">Código</label>
                <input
                  type="text"
                  className="form-control"
                  name="codigo"
                  value={formEditar.codigo}
                  onChange={manejarCambioEditar}
                />
              </div>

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
                <label className="form-label">Descripción</label>
                <input
                  type="text"
                  className="form-control"
                  name="descripcion"
                  value={formEditar.descripcion}
                  onChange={manejarCambioEditar}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Precio compra</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control"
                  name="precio_compra"
                  value={formEditar.precio_compra}
                  onChange={manejarCambioEditar}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Precio venta</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control"
                  name="precio_venta"
                  value={formEditar.precio_venta}
                  onChange={manejarCambioEditar}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Stock</label>
                <input
                  type="number"
                  className="form-control"
                  name="stock"
                  value={formEditar.stock}
                  onChange={manejarCambioEditar}
                  min="0"
                />
              </div>

              <div className="col-md-6 mb-3 d-flex align-items-end">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    name="activo"
                    checked={formEditar.activo}
                    onChange={manejarCambioEditar}
                    id="activoProductoEditar"
                  />
                  <label className="form-check-label" htmlFor="activoProductoEditar">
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
                  setProductoEditando(null);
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