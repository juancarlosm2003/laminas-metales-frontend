import api from "./api";

const API = "/api/movimientos";

export const obtenerMovimientos = async (filtros = {}) => {
  const respuesta = await api.get(API, { params: filtros });
  return respuesta.data;
};

export const obtenerKardexProducto = async (productoId) => {
  const respuesta = await api.get(`${API}/kardex/${productoId}`);
  return respuesta.data;
};