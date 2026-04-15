import api from "./api";

const API = "/api/facturas";

export const obtenerFacturas = async (filtros = {}) => {
  const respuesta = await api.get(API, { params: filtros });
  return respuesta.data;
};

export const crearFactura = async (datos) => {
  const respuesta = await api.post(API, datos);
  return respuesta.data;
};

export const obtenerDetalleFactura = async (id) => {
  const respuesta = await api.get(`${API}/${id}`);
  return respuesta.data;
};

export const anularFactura = async (id) => {
  const respuesta = await api.put(`${API}/${id}/anular`);
  return respuesta.data;
};