import { Navigate } from "react-router-dom";
import { tieneAcceso } from "../utils/permisos";

export default function RoleRoute({ ruta, children }) {
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  if (!usuario) {
    return <Navigate to="/" replace />;
  }

  if (!tieneAcceso(ruta)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}