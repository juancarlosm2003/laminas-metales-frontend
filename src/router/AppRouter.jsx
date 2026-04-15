import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Productos from "../pages/Productos";
import Movimientos from "../pages/Movimientos";
import Clientes from "../pages/Clientes";
import Facturacion from "../pages/Facturacion";
import CuentasPorCobrar from "../pages/CuentasPorCobrar";
import Proveedores from "../pages/Proveedores";
import Compras from "../pages/Compras";
import Cotizaciones from "../pages/Cotizaciones";
import Reportes from "../pages/Reportes";
import Usuarios from "../pages/Usuarios";
import Configuracion from "../pages/Configuracion";
import Auditoria from "../pages/Auditoria";
import Caja from "../pages/Caja";
import PrivateRoute from "../components/PrivateRoute";
import RoleRoute from "../components/RoleRoute";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/dashboard">
                <Dashboard />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/productos"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/productos">
                <Productos />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/movimientos"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/movimientos">
                <Movimientos />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/clientes"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/clientes">
                <Clientes />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/facturacion"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/facturacion">
                <Facturacion />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/caja"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/caja">
                <Caja />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/cuentas"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/cuentas">
                <CuentasPorCobrar />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/proveedores"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/proveedores">
                <Proveedores />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/compras"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/compras">
                <Compras />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/cotizaciones"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/cotizaciones">
                <Cotizaciones />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/reportes"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/reportes">
                <Reportes />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/usuarios"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/usuarios">
                <Usuarios />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/configuracion"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/configuracion">
                <Configuracion />
              </RoleRoute>
            </PrivateRoute>
          }
        />

        <Route
          path="/auditoria"
          element={
            <PrivateRoute>
              <RoleRoute ruta="/auditoria">
                <Auditoria />
              </RoleRoute>
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}