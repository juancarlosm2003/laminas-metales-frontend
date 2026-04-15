import axios from "axios";

const api = axios.create({
  baseURL: "https://laminas-metales-backend.onrender.com"
});

api.interceptors.request.use((config) => {
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  if (usuario?.id) {
    config.headers["x-user-id"] = usuario.id;
  }

  if (usuario?.rol) {
    config.headers["x-user-role"] = usuario.rol;
  }

  if (usuario?.usuario) {
    config.headers["x-user-name"] = usuario.usuario;
  }

  return config;
});

export default api;