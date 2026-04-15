import api from "./api";

const API = "/api/dashboard";

export const obtenerResumenDashboard = async () => {
  const respuesta = await api.get(API);
  return respuesta.data;
};