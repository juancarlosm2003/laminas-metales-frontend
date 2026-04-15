import api from "./api";

const API = "/api/reportes";

export const obtenerResumenReportes = async () => {
  const respuesta = await api.get(`${API}/resumen`);
  return respuesta.data;
};

export const obtenerProductosMasVendidos = async () => {
  const respuesta = await api.get(`${API}/productos-mas-vendidos`);
  return respuesta.data;
};

export const obtenerVentasPorFecha = async (fechaInicio, fechaFin) => {
  const respuesta = await api.get(`${API}/ventas-por-fecha`, {
    params: {
      fecha_inicio: fechaInicio,
      fecha_fin: fechaFin
    }
  });
  return respuesta.data;
};