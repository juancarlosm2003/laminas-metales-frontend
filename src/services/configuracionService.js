import api from "./api";

const API = "/api/configuracion";

export const obtenerConfiguracion = async () => {
  const res = await api.get(API);
  return res.data;
};

export const actualizarConfiguracion = async (datos) => {
  const res = await api.put(API, datos);
  return res.data;
};