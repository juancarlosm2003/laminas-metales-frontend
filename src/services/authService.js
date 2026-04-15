import api from "./api";

export const login = async (credenciales) => {
  const respuesta = await api.post("/api/auth/login", credenciales);
  return respuesta.data;
};