import api from "./api";

const API = "/api/clientes";

export const obtenerClientes = async () => {
  const respuesta = await api.get(API);
  return respuesta.data;
};

export const crearCliente = async (datos) => {
  const respuesta = await api.post(API, datos);
  return respuesta.data;
};

export const actualizarCliente = async (id, datos) => {
  const respuesta = await api.put(`${API}/${id}`, datos);
  return respuesta.data;
};

export const actualizarEstadoCliente = async (id, activo) => {
  const respuesta = await api.put(`${API}/${id}/estado`, { activo });
  return respuesta.data;
};