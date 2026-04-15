import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import {
  obtenerConfiguracion,
  actualizarConfiguracion
} from "../services/configuracionService";

const estadoInicial = {
  nombre_empresa: "",
  rtn: "",
  telefono: "",
  direccion: "",
  cai: "",
  impuesto: "",
  logo: "",
  prefijo_factura: "",
  correlativo_factura: "",
  rango_inicial_factura: "",
  rango_final_factura: "",
  fecha_limite_cai: ""
};

export default function Configuracion() {
  const [form, setForm] = useState(estadoInicial);
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargar();
  }, []);

  const cargar = async () => {
    try {
      setCargando(true);
      const data = await obtenerConfiguracion();
      setForm({
        ...estadoInicial,
        ...data,
        fecha_limite_cai: data?.fecha_limite_cai
          ? String(data.fecha_limite_cai).slice(0, 10)
          : ""
      });
    } catch (error) {
      console.error(error);
      setMensaje("Error al cargar configuración");
    } finally {
      setCargando(false);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const guardar = async (e) => {
    e.preventDefault();
    setMensaje("");

    try {
      await actualizarConfiguracion(form);
      setMensaje("Configuración guardada correctamente");
      await cargar();
    } catch (error) {
      console.error(error);
      setMensaje("Error al guardar configuración");
    }
  };

  return (
    <Layout>
      <div className="dashboard-hero mb-4">
        <div className="dashboard-hero-content">
          <div>
            <p className="dashboard-hero-label">Configuración</p>
            <h1 className="dashboard-hero-title">Datos del negocio</h1>
            <p className="dashboard-hero-text">
              Aquí puedes configurar la información principal de tu empresa,
              incluyendo la información fiscal del CAI para facturación.
            </p>
          </div>
        </div>
      </div>

      {mensaje && <div className="alert alert-info">{mensaje}</div>}

      {cargando ? (
        <p>Cargando configuración...</p>
      ) : (
        <form onSubmit={guardar}>
          <div className="card shadow-sm p-4 mb-4">
            <h4 className="mb-3">Información general</h4>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Nombre de la empresa</label>
                <input
                  type="text"
                  className="form-control"
                  name="nombre_empresa"
                  value={form.nombre_empresa}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">RTN</label>
                <input
                  type="text"
                  className="form-control"
                  name="rtn"
                  value={form.rtn}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Teléfono</label>
                <input
                  type="text"
                  className="form-control"
                  name="telefono"
                  value={form.telefono}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Dirección</label>
                <input
                  type="text"
                  className="form-control"
                  name="direccion"
                  value={form.direccion}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="card shadow-sm p-4 mb-4">
            <h4 className="mb-3">Datos fiscales</h4>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">CAI</label>
                <input
                  type="text"
                  className="form-control"
                  name="cai"
                  value={form.cai}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Impuesto (%)</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control"
                  name="impuesto"
                  value={form.impuesto}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Prefijo factura</label>
                <input
                  type="text"
                  className="form-control"
                  name="prefijo_factura"
                  value={form.prefijo_factura}
                  onChange={handleChange}
                  placeholder="000-001-01"
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Correlativo actual</label>
                <input
                  type="number"
                  className="form-control"
                  name="correlativo_factura"
                  value={form.correlativo_factura}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">Fecha límite CAI</label>
                <input
                  type="date"
                  className="form-control"
                  name="fecha_limite_cai"
                  value={form.fecha_limite_cai}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Rango inicial</label>
                <input
                  type="number"
                  className="form-control"
                  name="rango_inicial_factura"
                  value={form.rango_inicial_factura}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Rango final</label>
                <input
                  type="number"
                  className="form-control"
                  name="rango_final_factura"
                  value={form.rango_final_factura}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="card shadow-sm p-4 mb-4">
            <h4 className="mb-3">Logo (opcional)</h4>

            <div className="row">
              <div className="col-md-12 mb-3">
                <label className="form-label">URL del logo</label>
                <input
                  type="text"
                  className="form-control"
                  name="logo"
                  value={form.logo}
                  onChange={handleChange}
                  placeholder="https://... o /logo-laminas.png"
                />
              </div>

              {form.logo && (
                <div className="col-md-12">
                  <img
                    src={form.logo}
                    alt="Logo empresa"
                    style={{
                      maxWidth: "200px",
                      borderRadius: "10px",
                      marginTop: "10px"
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="d-flex justify-content-end">
            <button className="btn btn-success px-4">
              Guardar cambios
            </button>
          </div>
        </form>
      )}
    </Layout>
  );
}