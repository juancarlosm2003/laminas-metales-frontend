import api from "./api";

const API = "/api/compras";

export const obtenerCompras = async (filtros = {}) => {
  const respuesta = await api.get(API, { params: filtros });
  return respuesta.data;
};

export const obtenerDetalleCompra = async (id) => {
  const respuesta = await api.get(`${API}/${id}`);
  return respuesta.data;
};

export const crearCompra = async (datos) => {
  const respuesta = await api.post(API, datos);
  return respuesta.data;
};

export const anularCompra = async (id) => {
  const respuesta = await api.put(`${API}/${id}/anular`);
  return respuesta.data;
};