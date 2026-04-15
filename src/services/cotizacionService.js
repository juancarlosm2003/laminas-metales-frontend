import api from "./api";

const API = "/api/cotizaciones";

export const obtenerCotizaciones = async () => {
  const respuesta = await api.get(API);
  return respuesta.data;
};

export const crearCotizacion = async (datos) => {
  const respuesta = await api.post(API, datos);
  return respuesta.data;
};

export const obtenerDetalleCotizacion = async (id) => {
  const respuesta = await api.get(`${API}/${id}`);
  return respuesta.data;
};

export const convertirCotizacionAFactura = async (id, datos) => {
  const respuesta = await api.post(`${API}/${id}/convertir`, datos);
  return respuesta.data;
};