import api from "./api";

const API = "/api/caja";

export const obtenerCajaDelDia = async () => {
  const respuesta = await api.get(`${API}/hoy`);
  return respuesta.data;
};

export const abrirCaja = async (datos) => {
  const respuesta = await api.post(`${API}/abrir`, datos);
  return respuesta.data;
};

export const cerrarCaja = async (datos) => {
  const respuesta = await api.post(`${API}/cerrar`, datos);
  return respuesta.data;
};

export const obtenerHistorialCaja = async () => {
  const respuesta = await api.get(`${API}/historial`);
  return respuesta.data;
};