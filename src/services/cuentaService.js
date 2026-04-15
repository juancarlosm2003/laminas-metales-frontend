import api from "./api";

const API = "/api/cuentas";

export const obtenerCuentas = async () => {
  const respuesta = await api.get(API);
  return respuesta.data;
};

export const obtenerDetalleCuenta = async (id) => {
  const respuesta = await api.get(`${API}/${id}`);
  return respuesta.data;
};

export const registrarAbono = async (id, datos) => {
  const respuesta = await api.post(`${API}/${id}/abono`, datos);
  return respuesta.data;
};