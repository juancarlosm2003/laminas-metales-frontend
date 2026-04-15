import api from "./api";

const API = "/api/proveedores";

export const obtenerProveedores = async () => {
  const respuesta = await api.get(API);
  return respuesta.data;
};

export const crearProveedor = async (datos) => {
  const respuesta = await api.post(API, datos);
  return respuesta.data;
};

export const actualizarProveedor = async (id, datos) => {
  const respuesta = await api.put(`${API}/${id}`, datos);
  return respuesta.data;
};

export const actualizarEstadoProveedor = async (id, activo) => {
  const respuesta = await api.put(`${API}/${id}/estado`, { activo });
  return respuesta.data;
};