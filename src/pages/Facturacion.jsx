import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import Alerta from "../components/Alerta";
import Loader from "../components/Loader";
import ConfirmModal from "../components/ConfirmModal";
import { obtenerClientes } from "../services/clienteService";
import { obtenerProductos } from "../services/productoService";
import {
  crearFactura,
  obtenerFacturas,
  obtenerDetalleFactura,
  anularFactura
} from "../services/facturaService";
import { obtenerConfiguracion } from "../services/configuracionService";
import { generarFacturaPDF } from "../utils/generarFacturaPDF";

const filtrosIniciales = {
  busqueda: "",
  tipo_pago: "",
  estado: "",
  fecha_inicio: "",
  fecha_fin: ""
};

export default function Facturacion() {
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [facturas, setFacturas] = useState([]);
  const [configuracion, setConfiguracion] = useState(null);

  const [clienteId, setClienteId] = useState("");
  const [tipoPago, setTipoPago] = useState("CONTADO");
  const [usarImpuesto, setUsarImpuesto] = useState(true);

  const [productoId, setProductoId] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [carrito, setCarrito] = useState([]);

  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });
  const [cargando, setCargando] = useState(true);
  const [detalleVisible, setDetalleVisible] = useState(null);

  const [modalGuardarVisible, setModalGuardarVisible] = useState(false);
  const [modalAnularVisible, setModalAnularVisible] = useState(false);
  const [facturaAAnular, setFacturaAAnular] = useState(null);

  const [filtros, setFiltros] = useState(filtrosIniciales);

  const usuarioGuardado = JSON.parse(localStorage.getItem("usuario"));

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setAlerta({ tipo: "", mensaje: "" });

      const [dataClientes, dataProductos, dataFacturas, dataConfiguracion] =
        await Promise.all([
          obtenerClientes(),
          obtenerProductos(),
          obtenerFacturas(filtros),
          obtenerConfiguracion()
        ]);

      setClientes(Array.isArray(dataClientes) ? dataClientes : []);
      setProductos(Array.isArray(dataProductos) ? dataProductos : []);
      setFacturas(Array.isArray(dataFacturas) ? dataFacturas : []);
      setConfiguracion(dataConfiguracion || null);
    } catch (error) {
      console.error("Error al cargar facturación:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al cargar facturación"
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const productoSeleccionado = useMemo(() => {
    return productos.find((producto) => Number(producto.id) === Number(productoId));
  }, [productos, productoId]);

  const subtotal = useMemo(() => {
    return carrito.reduce((acc, item) => acc + Number(item.subtotal), 0);
  }, [carrito]);

  const porcentajeImpuesto = useMemo(() => {
    const valor = Number(configuracion?.impuesto || 0);
    if (valor > 1) return valor / 100;
    return valor;
  }, [configuracion]);

  const impuestoCalculado = useMemo(() => {
    if (!usarImpuesto) return 0;
    return subtotal * porcentajeImpuesto;
  }, [subtotal, porcentajeImpuesto, usarImpuesto]);

  const total = useMemo(() => {
    return subtotal + impuestoCalculado;
  }, [subtotal, impuestoCalculado]);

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
      const data = await obtenerFacturas(filtros);
      setFacturas(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error al filtrar facturas:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al filtrar facturas"
      });
    } finally {
      setCargando(false);
    }
  };

  const limpiarFiltros = async () => {
    try {
      setFiltros(filtrosIniciales);
      setCargando(true);
      const data = await obtenerFacturas(filtrosIniciales);
      setFacturas(Array.isArray(data) ? data : []);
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

    if (!clienteId) {
      setAlerta({ tipo: "warning", mensaje: "Selecciona un cliente" });
      return;
    }

    if (!productoId) {
      setAlerta({ tipo: "warning", mensaje: "Selecciona un producto" });
      return;
    }

    const cantidadNumero = Number(cantidad);

    if (!cantidadNumero || cantidadNumero <= 0) {
      setAlerta({ tipo: "warning", mensaje: "La cantidad debe ser mayor que 0" });
      return;
    }

    const producto = productos.find((p) => Number(p.id) === Number(productoId));

    if (!producto) {
      setAlerta({ tipo: "danger", mensaje: "Producto no encontrado" });
      return;
    }

    if (Number(producto.stock) < cantidadNumero) {
      setAlerta({
        tipo: "warning",
        mensaje: `Existencia insuficiente. Disponible: ${producto.stock}`
      });
      return;
    }

    const existente = carrito.find(
      (item) => Number(item.producto_id) === Number(producto.id)
    );

    if (existente) {
      const nuevaCantidad = existente.cantidad + cantidadNumero;

      if (nuevaCantidad > Number(producto.stock)) {
        setAlerta({
          tipo: "warning",
          mensaje: `Existencia insuficiente. Disponible: ${producto.stock}`
        });
        return;
      }

      setCarrito((prev) =>
        prev.map((item) =>
          Number(item.producto_id) === Number(producto.id)
            ? {
                ...item,
                cantidad: nuevaCantidad,
                subtotal: nuevaCantidad * Number(item.precio_unitario)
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
          cantidad: cantidadNumero,
          precio_unitario: Number(producto.precio_venta),
          subtotal: cantidadNumero * Number(producto.precio_venta)
        }
      ]);
    }

    setProductoId("");
    setCantidad(1);

    setAlerta({
      tipo: "success",
      mensaje: "Producto agregado al carrito correctamente"
    });
  };

  const quitarDelCarrito = (producto_id) => {
    setCarrito((prev) =>
      prev.filter((item) => Number(item.producto_id) !== Number(producto_id))
    );

    setAlerta({
      tipo: "info",
      mensaje: "Producto quitado del carrito"
    });
  };

  const guardarFactura = async () => {
    setAlerta({ tipo: "", mensaje: "" });

    if (!clienteId) {
      setAlerta({ tipo: "warning", mensaje: "Selecciona un cliente" });
      return;
    }

    if (carrito.length === 0) {
      setAlerta({ tipo: "warning", mensaje: "Agrega al menos un producto" });
      return;
    }

    setModalGuardarVisible(true);
  };

  const confirmarGuardarFactura = async () => {
    setModalGuardarVisible(false);

    try {
      const respuesta = await crearFactura({
        cliente_id: Number(clienteId),
        usuario_id: usuarioGuardado?.id || null,
        tipo_pago: tipoPago,
        impuesto: Number(impuestoCalculado.toFixed(2)),
        detalles: carrito.map((item) => ({
          producto_id: Number(item.producto_id),
          cantidad: Number(item.cantidad)
        }))
      });

      setAlerta({
        tipo: "success",
        mensaje: `Factura ${respuesta.numero_factura} creada correctamente. Total: L ${Number(
          respuesta.total
        ).toFixed(2)}`
      });

      setClienteId("");
      setTipoPago("CONTADO");
      setProductoId("");
      setCantidad(1);
      setCarrito([]);
      setDetalleVisible(null);

      await cargarDatos();
    } catch (error) {
      console.error("Error al guardar factura:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al guardar factura"
      });
    }
  };

  const verDetalle = async (id) => {
    try {
      const respuesta = await obtenerDetalleFactura(id);
      setDetalleVisible(respuesta);
    } catch (error) {
      console.error("Error al obtener detalle:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al obtener detalle"
      });
    }
  };

  const descargarPDF = async (id) => {
    try {
      const respuesta = await obtenerDetalleFactura(id);

      await generarFacturaPDF({
        ...respuesta,
        configuracion
      });

      setAlerta({
        tipo: "success",
        mensaje: "PDF generado correctamente"
      });
    } catch (error) {
      console.error("Error real al generar PDF:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.message || "Error al cargar PDF"
      });
    }
  };

  const abrirModalAnularFactura = (factura) => {
    if (factura.estado === "ANULADA") {
      setAlerta({ tipo: "warning", mensaje: "La factura ya está anulada" });
      return;
    }

    setFacturaAAnular(factura);
    setModalAnularVisible(true);
  };

  const confirmarAnularFactura = async () => {
    if (!facturaAAnular) return;

    setModalAnularVisible(false);

    try {
      await anularFactura(facturaAAnular.id);

      setAlerta({
        tipo: "success",
        mensaje: `Factura ${facturaAAnular.numero_factura} anulada correctamente`
      });

      setFacturaAAnular(null);
      setDetalleVisible(null);
      await cargarDatos();
    } catch (error) {
      console.error("Error al anular factura:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al anular factura"
      });
    }
  };

  return (
    <Layout>
      <div className="dashboard-hero mb-4">
        <div className="dashboard-hero-content">
          <div>
            <p className="dashboard-hero-label">Facturación</p>
            <h1 className="dashboard-hero-title">Emisión de facturas</h1>
            <p className="dashboard-hero-text">
              Registra ventas usando los datos reales de tu empresa y genera comprobantes más profesionales.
            </p>
          </div>
        </div>
      </div>

      <Alerta
        tipo={alerta.tipo}
        mensaje={alerta.mensaje}
        onClose={() => setAlerta({ tipo: "", mensaje: "" })}
      />

      {configuracion && (
        <div className="card shadow-sm p-4 mb-4">
          <div className="row">
            <div className="col-md-8">
              <h2 className="mb-2">{configuracion.nombre_empresa}</h2>
              <p className="mb-1"><strong>RTN:</strong> {configuracion.rtn || "-"}</p>
              <p className="mb-1"><strong>Teléfono:</strong> {configuracion.telefono || "-"}</p>
              <p className="mb-1"><strong>Dirección:</strong> {configuracion.direccion || "-"}</p>
              <p className="mb-0"><strong>CAI:</strong> {configuracion.cai || "-"}</p>
            </div>

            {configuracion.logo && (
              <div className="col-md-4 d-flex justify-content-md-end align-items-center mt-3 mt-md-0">
                <img
                  src={configuracion.logo}
                  alt="Logo empresa"
                  style={{
                    maxWidth: "160px",
                    borderRadius: "12px",
                    background: "white",
                    padding: "8px"
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      <div className="card shadow-sm p-4 mb-4">
        <h2 className="mb-4">Nueva factura</h2>

        <div className="row">
          <div className="col-md-4 mb-3">
            <label className="form-label">Cliente</label>
            <select
              className="form-select"
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
            >
              <option value="">Seleccione</option>
              {clientes.map((cliente) => (
                <option key={cliente.id} value={cliente.id}>
                  {cliente.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3 mb-3">
            <label className="form-label">Tipo de pago</label>
            <select
              className="form-select"
              value={tipoPago}
              onChange={(e) => setTipoPago(e.target.value)}
            >
              <option value="CONTADO">CONTADO</option>
              <option value="CREDITO">CREDITO</option>
            </select>
          </div>

          <div className="col-md-3 mb-3">
            <label className="form-label">Impuesto por defecto</label>
            <input
              type="text"
              className="form-control"
              value={`${(porcentajeImpuesto * 100).toFixed(2)}%`}
              disabled
            />
          </div>

          <div className="col-md-2 mb-3 d-flex align-items-end">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                checked={usarImpuesto}
                onChange={(e) => setUsarImpuesto(e.target.checked)}
                id="usarImpuesto"
              />
              <label className="form-check-label" htmlFor="usarImpuesto">
                Aplicar
              </label>
            </div>
          </div>
        </div>

        <hr />

        <h4 className="mb-3">Agregar productos</h4>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Producto</label>
            <select
              className="form-select"
              value={productoId}
              onChange={(e) => setProductoId(e.target.value)}
            >
              <option value="">Seleccione</option>
              {productos.map((producto) => (
                <option key={producto.id} value={producto.id}>
                  {producto.codigo} - {producto.nombre} - L {producto.precio_venta}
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

          <div className="col-md-2 mb-3 d-flex align-items-end">
            <button type="button" className="btn btn-primary w-100" onClick={agregarAlCarrito}>
              Agregar
            </button>
          </div>
        </div>

        {productoSeleccionado && (
          <div className="mb-3">
            <small className="text-muted">
              Existencia actual: {productoSeleccionado.stock} | Precio: L {Number(productoSeleccionado.precio_venta).toFixed(2)}
            </small>
          </div>
        )}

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
                  <td colSpan="6" className="text-center">No hay productos agregados</td>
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
          <h5>Impuesto: L {impuestoCalculado.toFixed(2)}</h5>
          <h4>Total: L {total.toFixed(2)}</h4>
        </div>

        <div className="mt-3">
          <button type="button" className="btn btn-success" onClick={guardarFactura}>
            Guardar factura
          </button>
        </div>
      </div>

      <div className="card shadow-sm p-4 mb-4">
        <h2 className="mb-3">Filtros de facturación</h2>

        <form onSubmit={aplicarFiltros}>
          <div className="row">
            <div className="col-md-3 mb-3">
              <label className="form-label">Buscar</label>
              <input
                type="text"
                className="form-control"
                name="busqueda"
                value={filtros.busqueda}
                onChange={manejarCambioFiltro}
                placeholder="Factura o cliente"
              />
            </div>

            <div className="col-md-2 mb-3">
              <label className="form-label">Tipo pago</label>
              <select
                className="form-select"
                name="tipo_pago"
                value={filtros.tipo_pago}
                onChange={manejarCambioFiltro}
              >
                <option value="">Todos</option>
                <option value="CONTADO">CONTADO</option>
                <option value="CREDITO">CREDITO</option>
              </select>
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
        <h2 className="mb-4">Facturas registradas</h2>

        {cargando ? (
          <Loader texto="Cargando facturación..." />
        ) : facturas.length === 0 ? (
          <p>No hay facturas registradas.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>Número factura</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Tipo pago</th>
                  <th>Estado</th>
                  <th>Subtotal</th>
                  <th>Impuesto</th>
                  <th>Total</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {facturas.map((factura) => (
                  <tr key={factura.id}>
                    <td>{factura.numero_factura || factura.id}</td>
                    <td>{new Date(factura.fecha).toLocaleString()}</td>
                    <td>{factura.cliente}</td>
                    <td>{factura.tipo_pago}</td>
                    <td>{factura.estado}</td>
                    <td>L {Number(factura.subtotal).toFixed(2)}</td>
                    <td>L {Number(factura.impuesto).toFixed(2)}</td>
                    <td>L {Number(factura.total).toFixed(2)}</td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <button
                          type="button"
                          className="btn btn-info btn-sm"
                          onClick={() => verDetalle(factura.id)}
                        >
                          Ver detalle
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => descargarPDF(factura.id)}
                        >
                          PDF
                        </button>

                        {factura.estado !== "ANULADA" && (
                          <button
                            type="button"
                            className="btn btn-warning btn-sm"
                            onClick={() => abrirModalAnularFactura(factura)}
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
            <h2>
              Detalle de factura {detalleVisible.factura.numero_factura || `#${detalleVisible.factura.id}`}
            </h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setDetalleVisible(null)}
            >
              Cerrar
            </button>
          </div>

          <div className="mb-3">
            <p><strong>Cliente:</strong> {detalleVisible.factura.cliente}</p>
            <p><strong>Fecha:</strong> {new Date(detalleVisible.factura.fecha).toLocaleString()}</p>
            <p><strong>RTN:</strong> {detalleVisible.factura.rtn || "-"}</p>
            <p><strong>Teléfono:</strong> {detalleVisible.factura.telefono || "-"}</p>
            <p><strong>Dirección:</strong> {detalleVisible.factura.direccion || "-"}</p>
            <p><strong>Número:</strong> {detalleVisible.factura.numero_factura || "-"}</p>
            <p><strong>Estado:</strong> {detalleVisible.factura.estado || "-"}</p>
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
            <h5>Subtotal: L {Number(detalleVisible.factura.subtotal).toFixed(2)}</h5>
            <h5>Impuesto: L {Number(detalleVisible.factura.impuesto).toFixed(2)}</h5>
            <h4>Total: L {Number(detalleVisible.factura.total).toFixed(2)}</h4>
          </div>
        </div>
      )}

      <ConfirmModal
        show={modalGuardarVisible}
        titulo="Guardar factura"
        mensaje="¿Deseas guardar esta factura?"
        textoConfirmar="Guardar"
        textoCancelar="Cancelar"
        variant="success"
        onConfirm={confirmarGuardarFactura}
        onCancel={() => setModalGuardarVisible(false)}
      />

      <ConfirmModal
        show={modalAnularVisible}
        titulo="Anular factura"
        mensaje={
          facturaAAnular
            ? `¿Deseas anular la factura ${facturaAAnular.numero_factura}? Se revertirá el inventario.`
            : "¿Deseas anular esta factura?"
        }
        textoConfirmar="Anular"
        textoCancelar="Cancelar"
        variant="danger"
        onConfirm={confirmarAnularFactura}
        onCancel={() => {
          setModalAnularVisible(false);
          setFacturaAAnular(null);
        }}
      />
    </Layout>
  );
}