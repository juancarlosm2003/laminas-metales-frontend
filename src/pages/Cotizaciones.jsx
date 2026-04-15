import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import Alerta from "../components/Alerta";
import Loader from "../components/Loader";
import ConfirmModal from "../components/ConfirmModal";
import { obtenerClientes } from "../services/clienteService";
import { obtenerProductos } from "../services/productoService";
import {
  crearCotizacion,
  obtenerCotizaciones,
  obtenerDetalleCotizacion,
  convertirCotizacionAFactura
} from "../services/cotizacionService";

export default function Cotizaciones() {
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cotizaciones, setCotizaciones] = useState([]);

  const [clienteId, setClienteId] = useState("");
  const [tipoPago, setTipoPago] = useState("CONTADO");
  const [impuesto, setImpuesto] = useState(0);

  const [productoId, setProductoId] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [carrito, setCarrito] = useState([]);

  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });
  const [cargando, setCargando] = useState(true);
  const [detalleVisible, setDetalleVisible] = useState(null);

  const [modalGuardarVisible, setModalGuardarVisible] = useState(false);
  const [modalConvertirVisible, setModalConvertirVisible] = useState(false);
  const [cotizacionAConvertir, setCotizacionAConvertir] = useState(null);

  const usuarioGuardado = JSON.parse(localStorage.getItem("usuario"));

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setAlerta({ tipo: "", mensaje: "" });

      const [dataClientes, dataProductos, dataCotizaciones] = await Promise.all([
        obtenerClientes(),
        obtenerProductos(),
        obtenerCotizaciones()
      ]);

      setClientes(Array.isArray(dataClientes) ? dataClientes : []);
      setProductos(Array.isArray(dataProductos) ? dataProductos : []);
      setCotizaciones(Array.isArray(dataCotizaciones) ? dataCotizaciones : []);
    } catch (error) {
      console.error("Error al cargar cotizaciones:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al cargar cotizaciones"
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
      setAlerta({
        tipo: "warning",
        mensaje: "La cantidad debe ser mayor que 0"
      });
      return;
    }

    const producto = productos.find(
      (p) => Number(p.id) === Number(productoId)
    );

    if (!producto) {
      setAlerta({ tipo: "danger", mensaje: "Producto no encontrado" });
      return;
    }

    const existente = carrito.find(
      (item) => Number(item.producto_id) === Number(producto.id)
    );

    if (existente) {
      const nuevaCantidad = existente.cantidad + cantidadNumero;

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
      mensaje: "Producto agregado a la cotización"
    });
  };

  const quitarDelCarrito = (producto_id) => {
    setCarrito((prev) =>
      prev.filter((item) => Number(item.producto_id) !== Number(producto_id))
    );

    setAlerta({
      tipo: "info",
      mensaje: "Producto quitado de la cotización"
    });
  };

  const guardarCotizacion = async () => {
    setAlerta({ tipo: "", mensaje: "" });

    if (!clienteId) {
      setAlerta({ tipo: "warning", mensaje: "Selecciona un cliente" });
      return;
    }

    if (carrito.length === 0) {
      setAlerta({
        tipo: "warning",
        mensaje: "Agrega al menos un producto"
      });
      return;
    }

    setModalGuardarVisible(true);
  };

  const confirmarGuardarCotizacion = async () => {
    setModalGuardarVisible(false);

    try {
      const respuesta = await crearCotizacion({
        cliente_id: Number(clienteId),
        usuario_id: usuarioGuardado?.id || null,
        tipo_pago: tipoPago,
        impuesto: Number(impuesto || 0),
        detalles: carrito.map((item) => ({
          producto_id: Number(item.producto_id),
          cantidad: Number(item.cantidad)
        }))
      });

      setAlerta({
        tipo: "success",
        mensaje: `Cotización #${respuesta.cotizacion_id} creada correctamente. Total: L ${Number(
          respuesta.total
        ).toFixed(2)}`
      });

      setClienteId("");
      setTipoPago("CONTADO");
      setImpuesto(0);
      setProductoId("");
      setCantidad(1);
      setCarrito([]);
      setDetalleVisible(null);

      await cargarDatos();
    } catch (error) {
      console.error("Error al guardar cotización:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al guardar cotización"
      });
    }
  };

  const verDetalle = async (id) => {
    try {
      const respuesta = await obtenerDetalleCotizacion(id);
      setDetalleVisible(respuesta);
    } catch (error) {
      console.error("Error al obtener detalle:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Error al obtener detalle"
      });
    }
  };

  const convertirAFactura = async (cotizacion) => {
    if (cotizacion.estado === "CONVERTIDA") {
      setAlerta({
        tipo: "warning",
        mensaje: "Esta cotización ya fue convertida"
      });
      return;
    }

    setCotizacionAConvertir(cotizacion);
    setModalConvertirVisible(true);
  };

  const confirmarConvertirAFactura = async () => {
    if (!cotizacionAConvertir) return;

    setModalConvertirVisible(false);

    try {
      const respuesta = await convertirCotizacionAFactura(cotizacionAConvertir.id, {
        usuario_id: usuarioGuardado?.id || null
      });

      setAlerta({
        tipo: "success",
        mensaje: `Cotización convertida correctamente. Factura generada: ${respuesta.numero_factura}`
      });

      setCotizacionAConvertir(null);
      await cargarDatos();
    } catch (error) {
      console.error("Error al convertir cotización:", error);
      setAlerta({
        tipo: "danger",
        mensaje:
          error.response?.data?.mensaje || "Error al convertir cotización"
      });
    }
  };

  return (
    <Layout>
      <div className="card shadow-sm p-4 mb-4">
        <h1 className="mb-4">Cotizaciones</h1>

        <Alerta
          tipo={alerta.tipo}
          mensaje={alerta.mensaje}
          onClose={() => setAlerta({ tipo: "", mensaje: "" })}
        />

        <h2 className="mb-3">Nueva cotización</h2>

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
                  {producto.codigo} - {producto.nombre} - L{" "}
                  {producto.precio_venta}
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
            onClick={guardarCotizacion}
          >
            Guardar cotización
          </button>
        </div>
      </div>

      <div className="card shadow-sm p-4 mb-4">
        <h2 className="mb-4">Cotizaciones registradas</h2>

        {cargando ? (
          <Loader texto="Cargando cotizaciones..." />
        ) : cotizaciones.length === 0 ? (
          <p>No hay cotizaciones registradas.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Tipo pago</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cotizaciones.map((cotizacion) => (
                  <tr key={cotizacion.id}>
                    <td>{cotizacion.id}</td>
                    <td>{new Date(cotizacion.fecha).toLocaleString()}</td>
                    <td>{cotizacion.cliente}</td>
                    <td>{cotizacion.tipo_pago}</td>
                    <td>L {Number(cotizacion.total).toFixed(2)}</td>
                    <td>{cotizacion.estado}</td>
                    <td>
                      <div className="d-flex gap-2 flex-wrap">
                        <button
                          type="button"
                          className="btn btn-info btn-sm"
                          onClick={() => verDetalle(cotizacion.id)}
                        >
                          Ver detalle
                        </button>

                        {cotizacion.estado !== "CONVERTIDA" && (
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => convertirAFactura(cotizacion)}
                          >
                            Convertir a factura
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
            <h2>Detalle de cotización #{detalleVisible.cotizacion.id}</h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setDetalleVisible(null)}
            >
              Cerrar
            </button>
          </div>

          <div className="mb-3">
            <p>
              <strong>Cliente:</strong> {detalleVisible.cotizacion.cliente}
            </p>
            <p>
              <strong>Fecha:</strong>{" "}
              {new Date(detalleVisible.cotizacion.fecha).toLocaleString()}
            </p>
            <p>
              <strong>RTN:</strong> {detalleVisible.cotizacion.rtn || "-"}
            </p>
            <p>
              <strong>Teléfono:</strong>{" "}
              {detalleVisible.cotizacion.telefono || "-"}
            </p>
            <p>
              <strong>Dirección:</strong>{" "}
              {detalleVisible.cotizacion.direccion || "-"}
            </p>
            <p>
              <strong>Estado:</strong> {detalleVisible.cotizacion.estado || "-"}
            </p>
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
            <h5>
              Subtotal: L{" "}
              {Number(detalleVisible.cotizacion.subtotal).toFixed(2)}
            </h5>
            <h5>
              Impuesto: L{" "}
              {Number(detalleVisible.cotizacion.impuesto).toFixed(2)}
            </h5>
            <h4>Total: L {Number(detalleVisible.cotizacion.total).toFixed(2)}</h4>
          </div>
        </div>
      )}

      <ConfirmModal
        show={modalGuardarVisible}
        titulo="Guardar cotización"
        mensaje="¿Deseas guardar esta cotización?"
        textoConfirmar="Guardar"
        textoCancelar="Cancelar"
        variant="success"
        onConfirm={confirmarGuardarCotizacion}
        onCancel={() => setModalGuardarVisible(false)}
      />

      <ConfirmModal
        show={modalConvertirVisible}
        titulo="Convertir a factura"
        mensaje={
          cotizacionAConvertir
            ? `¿Deseas convertir la cotización #${cotizacionAConvertir.id} en factura? Esta acción descontará inventario.`
            : "¿Deseas convertir esta cotización en factura?"
        }
        textoConfirmar="Convertir"
        textoCancelar="Cancelar"
        variant="danger"
        onConfirm={confirmarConvertirAFactura}
        onCancel={() => {
          setModalConvertirVisible(false);
          setCotizacionAConvertir(null);
        }}
      />
    </Layout>
  );
}