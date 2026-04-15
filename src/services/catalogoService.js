import axios from "axios";

const API = "https://laminas-metales-backend.onrender.com/api/catalogos";

export const obtenerCategorias = async () => {
  const respuesta = await axios.get(`${API}/categorias`);
  return respuesta.data;
};

export const obtenerUnidades = async () => {
  const respuesta = await axios.get(`${API}/unidades`);
  return respuesta.data;
};