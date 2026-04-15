import api from "./api";

const API = "/api/productos";

export const obtenerProductos = async (filtros = {}) => {
  const respuesta = await api.get(API, { params: filtros });
  return respuesta.data;
};

export const obtenerProductoPorId = async (id) => {
  const respuesta = await api.get(`${API}/${id}`);
  return respuesta.data;
};

export const crearProducto = async (datos) => {
  const respuesta = await api.post(API, datos);
  return respuesta.data;
};

export const actualizarProducto = async (id, datos) => {
  const respuesta = await api.put(`${API}/${id}`, datos);
  return respuesta.data;
};

export const actualizarEstadoProducto = async (id, activo) => {
  const respuesta = await api.put(`${API}/${id}/estado`, { activo });
  return respuesta.data;
};