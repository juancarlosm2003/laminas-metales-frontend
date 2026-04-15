import api from "./api";

const API = "/api/auditoria";

export const obtenerAuditoria = async (filtros = {}) => {
  const respuesta = await api.get(API, { params: filtros });
  return respuesta.data;
};