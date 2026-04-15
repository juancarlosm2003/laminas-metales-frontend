import api from "./api";

const API = "/api/usuarios";

export const obtenerUsuarios = async () => {
  const respuesta = await api.get(API);
  return respuesta.data;
};

export const obtenerRoles = async () => {
  const respuesta = await api.get(`${API}/roles`);
  return respuesta.data;
};

export const crearUsuario = async (datos) => {
  const respuesta = await api.post(API, datos);
  return respuesta.data;
};

export const actualizarEstadoUsuario = async (id, activo) => {
  const respuesta = await api.put(`${API}/${id}/estado`, { activo });
  return respuesta.data;
};

export const cambiarPasswordUsuario = async (id, password) => {
  const respuesta = await api.put(`${API}/${id}/password`, { password });
  return respuesta.data;
};

export const actualizarRolUsuario = async (id, rol_id) => {
  const respuesta = await api.put(`${API}/${id}/rol`, { rol_id });
  return respuesta.data;
};