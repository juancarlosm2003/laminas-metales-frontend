import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import Alerta from "../components/Alerta";
import Loader from "../components/Loader";
import ConfirmModal from "../components/ConfirmModal";
import { obtenerProveedores } from "../services/proveedorService";
import { obtenerProductos } from "../services/productoService";
import {
  obtenerCompras,
  obtenerDetalleCompra,
  crearCompra,
  anularCompra
} from "../services/compraService";

const filtrosIniciales = {
  busqueda: "",
  estado: "",
  fecha_inicio: "",
  fecha_fin: ""
};

export default function Compras() {
  const [proveedores, setProveedores] = useState([]);
  const [productos, setProductos] = useState([]);
  const [compras, setCompras] = useState([]);

  const [proveedorId, setProveedorId] = useState("");
  const [impuesto, setImpuesto] = useState(0);

  const [productoId, setProductoId] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [precioUnitario, setPrecioUnitario] = useState("");
  const [carrito, setCarrito] = useState([]);

  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });
  const [cargando, setCargando] = useState(true);
  const [detalleVisible, setDetalleVisible] = useState(null);
  const [modalGuardarVisible, setModalGuardarVisible] = useState(false);

  const [modalAnularVisible, setModalAnularVisible] = useState(false);
  const [compraAAnular, setCompraAAnular] = useState(null);

  const [filtros, setFiltros] = useState(filtrosIniciales);

  const usuarioGuardado = JSON.parse(localStorage.getItem("usuario"));

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setAlerta({ tipo: "", mensaje: "" });

      const [dataProveedores, dataProductos, dataCompras] = await Promise.all([
        obtenerProveedores(),
        obtenerProductos(),
        obtenerCompras(filtros)
      ]);

      setProveedores(Array.isArray(dataProveedores) ? dataProveedores : []);
      setProductos(Array.isArray(dataProductos) ? dataProductos : []);
      setCompras(Array.isArray(dataCompras) ? dataCompras : []);
    } catch (error) {
      console.error("Error al cargar compras:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al cargar compras"
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const subtotal = useMemo(() => {
    return carrito.reduce((acc, item) => acc + Number(item.subtotal), 0);
  }, [carrito]);

  const total = useMemo(() => {
    return subtotal + Number(impuesto || 0);
  }, [subtotal, impuesto]);

  const manejarCambioFiltro = (e) => {
    const { name, value } = e.target;
    setFiltros((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const aplicarFiltros = async (e) => {
    e.preventDefault();

    try {
      setCargando(true);
      const data = await obtenerCompras(filtros);
      setCompras(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al filtrar compras:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al filtrar compras"
      });
    } finally {
      setCargando(false);
    }
  };

  const limpiarFiltros = async () => {
    try {
      setFiltros(filtrosIniciales);
      setCargando(true);
      const data = await obtenerCompras(filtrosIniciales);
      setCompras(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al limpiar filtros:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al limpiar filtros"
      });
    } finally {
      setCargando(false);
    }
  };

  const agregarAlCarrito = () => {
    setAlerta({ tipo: "", mensaje: "" });

    if (!proveedorId) {
      setAlerta({ tipo: "warning", mensaje: "Selecciona un proveedor" });
      return;
    }

    if (!productoId) {
      setAlerta({ tipo: "warning", mensaje: "Selecciona un producto" });
      return;
    }

    if (!cantidad || Number(cantidad) <= 0) {
      setAlerta({ tipo: "warning", mensaje: "La cantidad debe ser mayor que 0" });
      return;
    }

    if (!precioUnitario || Number(precioUnitario) <= 0) {
      setAlerta({ tipo: "warning", mensaje: "El precio unitario debe ser mayor que 0" });
      return;
    }

    const producto = productos.find((p) => Number(p.id) === Number(productoId));

    if (!producto) {
      setAlerta({ tipo: "danger", mensaje: "Producto no encontrado" });
      return;
    }

    const cantidadNum = Number(cantidad);
    const precioNum = Number(precioUnitario);

    const existente = carrito.find(
      (item) => Number(item.producto_id) === Number(producto.id)
    );

    if (existente) {
      const nuevaCantidad = existente.cantidad + cantidadNum;
      const nuevoSubtotal = nuevaCantidad * precioNum;

      setCarrito((prev) =>
        prev.map((item) =>
          Number(item.producto_id) === Number(producto.id)
            ? {
                ...item,
                cantidad: nuevaCantidad,
                precio_unitario: precioNum,
                subtotal: nuevoSubtotal
              }
            : item
        )
      );
    } else {
      setCarrito((prev) => [
        ...prev,
        {
          producto_id: Number(producto.id),
          codigo: producto.codigo,
          nombre: producto.nombre,
          cantidad: cantidadNum,
          precio_unitario: precioNum,
          subtotal: cantidadNum * precioNum
        }
      ]);
    }

    setProductoId("");
    setCantidad(1);
    setPrecioUnitario("");

    setAlerta({
      tipo: "success",
      mensaje: "Producto agregado a la compra"
    });
  };

  const quitarDelCarrito = (producto_id) => {
    setCarrito((prev) =>
      prev.filter((item) => Number(item.producto_id) !== Number(producto_id))
    );

    setAlerta({
      tipo: "info",
      mensaje: "Producto quitado de la compra"
    });
  };

  const guardarCompra = () => {
    setAlerta({ tipo: "", mensaje: "" });

    if (!proveedorId) {
      setAlerta({ tipo: "warning", mensaje: "Selecciona un proveedor" });
      return;
    }

    if (carrito.length === 0) {
      setAlerta({ tipo: "warning", mensaje: "Agrega al menos un producto" });
      return;
    }

    setModalGuardarVisible(true);
  };

  const confirmarGuardarCompra = async () => {
    setModalGuardarVisible(false);

    try {
      const respuesta = await crearCompra({
        proveedor_id: Number(proveedorId),
        usuario_id: usuarioGuardado?.id || null,
        impuesto: Number(impuesto || 0),
        detalles: carrito.map((item) => ({
          producto_id: Number(item.producto_id),
          cantidad: Number(item.cantidad),
          precio_unitario: Number(item.precio_unitario)
        }))
      });

      setAlerta({
        tipo: "success",
        mensaje: `Compra #${respuesta.compra_id} creada correctamente. Total: L ${Number(
          respuesta.total
        ).toFixed(2)}`
      });

      setProveedorId("");
      setImpuesto(0);
      setProductoId("");
      setCantidad(1);
      setPrecioUnitario("");
      setCarrito([]);
      setDetalleVisible(null);

      await cargarDatos();
    } catch (error) {
      console.error("Error al guardar compra:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al guardar compra"
      });
    }
  };

  const verDetalle = async (id) => {
    try {
      const respuesta = await obtenerDetalleCompra(id);
      setDetalleVisible(respuesta);
    } catch (error) {
      console.error("Error al obtener detalle de compra:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al obtener detalle"
      });
    }
  };

  const abrirModalAnularCompra = (compra) => {
    if (compra.estado === "ANULADA") {
      setAlerta({ tipo: "warning", mensaje: "La compra ya está anulada" });
      return;
    }

    setCompraAAnular(compra);
    setModalAnularVisible(true);
  };

  const confirmarAnularCompra = async () => {
    if (!compraAAnular) return;

    setModalAnularVisible(false);

    try {
      await anularCompra(compraAAnular.id);

      setAlerta({
        tipo: "success",
        mensaje: `Compra #${compraAAnular.id} anulada correctamente`
      });

      setCompraAAnular(null);
      setDetalleVisible(null);
      await cargarDatos();
    } catch (error) {
      console.error("Error al anular compra:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al anular compra"
      });
    }
  };

  return (
    <Layout>
      <div className="card shadow-sm p-4 mb-4">
        <h1 className="mb-4">Compras</h1>

        <Alerta
          tipo={alerta.tipo}
          mensaje={alerta.mensaje}
          onClose={() => setAlerta({ tipo: "", mensaje: "" })}
        />

        <h2 className="mb-3">Nueva compra</h2>

        <div className="row">
          <div className="col-md-4 mb-3">
            <label className="form-label">Proveedor</label>
            <select
              className="form-select"
              value={proveedorId}
              onChange={(e) => setProveedorId(e.target.value)}
            >
              <option value="">Seleccione</option>
              {proveedores
                .filter((p) => p.activo)
                .map((proveedor) => (
                  <option key={proveedor.id} value={proveedor.id}>
                    {proveedor.nombre}
                  </option>
                ))}
            </select>
          </div>

          <div className="col-md-3 mb-3">
            <label className="form-label">Impuesto</label>
            <input
              type="number"
              step="0.01"
              className="form-control"
              value={impuesto}
              onChange={(e) => setImpuesto(e.target.value)}
            />
          </div>
        </div>

        <hr />

        <h4 className="mb-3">Agregar productos</h4>

        <div className="row">
          <div className="col-md-4 mb-3">
            <label className="form-label">Producto</label>
            <select
              className="form-select"
              value={productoId}
              onChange={(e) => setProductoId(e.target.value)}
            >
              <option value="">Seleccione</option>
              {productos.map((producto) => (
                <option key={producto.id} value={producto.id}>
                  {producto.codigo} - {producto.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-2 mb-3">
            <label className="form-label">Cantidad</label>
            <input
              type="number"
              className="form-control"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              min="1"
            />
          </div>

          <div className="col-md-2 mb-3">
            <label className="form-label">Precio unitario</label>
            <input
              type="number"
              step="0.01"
              className="form-control"
              value={precioUnitario}
              onChange={(e) => setPrecioUnitario(e.target.value)}
              min="0.01"
            />
          </div>

          <div className="col-md-2 mb-3 d-flex align-items-end">
            <button
              type="button"
              className="btn btn-primary w-100"
              onClick={agregarAlCarrito}
            >
              Agregar
            </button>
          </div>
        </div>

        <div className="table-responsive mt-4">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Precio unitario</th>
                <th>Subtotal</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {carrito.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center">
                    No hay productos agregados
                  </td>
                </tr>
              ) : (
                carrito.map((item) => (
                  <tr key={item.producto_id}>
                    <td>{item.codigo}</td>
                    <td>{item.nombre}</td>
                    <td>{item.cantidad}</td>
                    <td>L {Number(item.precio_unitario).toFixed(2)}</td>
                    <td>L {Number(item.subtotal).toFixed(2)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => quitarDelCarrito(item.producto_id)}
                      >
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-3">
          <h5>Subtotal: L {subtotal.toFixed(2)}</h5>
          <h5>Impuesto: L {Number(impuesto || 0).toFixed(2)}</h5>
          <h4>Total: L {total.toFixed(2)}</h4>
        </div>

        <div className="mt-3">
          <button
            type="button"
            className="btn btn-success"
            onClick={guardarCompra}
          >
            Guardar compra
          </button>
        </div>
      </div>

      <div className="card shadow-sm p-4 mb-4">
        <h2 className="mb-3">Filtros de compras</h2>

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
                placeholder="Proveedor o ID"
              />
            </div>

            <div className="col-md-2 mb-3">
              <label className="form-label">Estado</label>
              <select
                className="form-select"
                name="estado"
                value={filtros.estado}
                onChange={manejarCambioFiltro}
              >
                <option value="">Todos</option>
                <option value="ACTIVA">ACTIVA</option>
                <option value="ANULADA">ANULADA</option>
              </select>
            </div>

            <div className="col-md-2 mb-3">
              <label className="form-label">Desde</label>
              <input
                type="date"
                className="form-control"
                name="fecha_inicio"
                value={filtros.fecha_inicio}
                onChange={manejarCambioFiltro}
              />
            </div>

            <div className="col-md-2 mb-3">
              <label className="form-label">Hasta</label>
              <input
                type="date"
                className="form-control"
                name="fecha_fin"
                value={filtros.fecha_fin}
                onChange={manejarCambioFiltro}
              />
            </div>
          </div>

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-primary">Buscar</button>
            <button type="button" className="btn btn-secondary" onClick={limpiarFiltros}>
              Limpiar
            </button>
          </div>
        </form>
      </div>

      <div className="card shadow-sm p-4 mb-4">
        <h2 className="mb-4">Compras registradas</h2>

        {cargando ? (
          <Loader texto="Cargando compras..." />
        ) : compras.length === 0 ? (
          <p>No hay compras registradas.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Fecha</th>
                  <th>Proveedor</th>
                  <th>Subtotal</th>
                  <th>Impuesto</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {compras.map((compra) => (
                  <tr key={compra.id}>
                    <td>{compra.id}</td>
                    <td>{new Date(compra.fecha).toLocaleString()}</td>
                    <td>{compra.proveedor}</td>
                    <td>L {Number(compra.subtotal).toFixed(2)}</td>
                    <td>L {Number(compra.impuesto).toFixed(2)}</td>
                    <td>L {Number(compra.total).toFixed(2)}</td>
                    <td>{compra.estado}</td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <button
                          type="button"
                          className="btn btn-info btn-sm"
                          onClick={() => verDetalle(compra.id)}
                        >
                          Ver detalle
                        </button>

                        {compra.estado !== "ANULADA" && (
                          <button
                            type="button"
                            className="btn btn-warning btn-sm"
                            onClick={() => abrirModalAnularCompra(compra)}
                          >
                            Anular
                          </button>
                        )}
                      </div>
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
            <h2>Detalle de compra #{detalleVisible.compra.id}</h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setDetalleVisible(null)}
            >
              Cerrar
            </button>
          </div>

          <div className="mb-3">
            <p><strong>Proveedor:</strong> {detalleVisible.compra.proveedor}</p>
            <p><strong>Fecha:</strong> {new Date(detalleVisible.compra.fecha).toLocaleString()}</p>
            <p><strong>RTN:</strong> {detalleVisible.compra.rtn || "-"}</p>
            <p><strong>Teléfono:</strong> {detalleVisible.compra.telefono || "-"}</p>
            <p><strong>Dirección:</strong> {detalleVisible.compra.direccion || "-"}</p>
            <p><strong>Estado:</strong> {detalleVisible.compra.estado || "-"}</p>
          </div>

          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Precio unitario</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {detalleVisible.detalles.map((item) => (
                  <tr key={item.id}>
                    <td>{item.codigo}</td>
                    <td>{item.nombre}</td>
                    <td>{item.cantidad}</td>
                    <td>L {Number(item.precio_unitario).toFixed(2)}</td>
                    <td>L {Number(item.subtotal).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3">
            <h5>Subtotal: L {Number(detalleVisible.compra.subtotal).toFixed(2)}</h5>
            <h5>Impuesto: L {Number(detalleVisible.compra.impuesto).toFixed(2)}</h5>
            <h4>Total: L {Number(detalleVisible.compra.total).toFixed(2)}</h4>
          </div>
        </div>
      )}

      <ConfirmModal
        show={modalGuardarVisible}
        titulo="Guardar compra"
        mensaje="¿Deseas guardar esta compra? Esta acción aumentará el inventario."
        textoConfirmar="Guardar"
        textoCancelar="Cancelar"
        variant="success"
        onConfirm={confirmarGuardarCompra}
        onCancel={() => setModalGuardarVisible(false)}
      />

      <ConfirmModal
        show={modalAnularVisible}
        titulo="Anular compra"
        mensaje={
          compraAAnular
            ? `¿Deseas anular la compra #${compraAAnular.id}? Se revertirá el inventario.`
            : "¿Deseas anular esta compra?"
        }
        textoConfirmar="Anular"
        textoCancelar="Cancelar"
        variant="danger"
        onConfirm={confirmarAnularCompra}
        onCancel={() => {
          setModalAnularVisible(false);
          setCompraAAnular(null);
        }}
      />
    </Layout>
  );
}