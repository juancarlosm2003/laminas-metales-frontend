import { useLocation, useNavigate } from "react-router-dom";
import { tieneAcceso } from "../utils/permisos";
import NotificationBell from "./NotificationBell";

const menuItems = [
  { label: "Dashboard", ruta: "/dashboard" },
  { label: "Productos", ruta: "/productos" },
  { label: "Movimientos", ruta: "/movimientos" },
  { label: "Clientes", ruta: "/clientes" },
  { label: "Facturación", ruta: "/facturacion" },
  { label: "Caja", ruta: "/caja" },
  { label: "Cuentas por cobrar", ruta: "/cuentas" },
  { label: "Proveedores", ruta: "/proveedores" },
  { label: "Compras", ruta: "/compras" },
  { label: "Cotizaciones", ruta: "/cotizaciones" },
  { label: "Reportes", ruta: "/reportes" },
  { label: "Usuarios", ruta: "/usuarios" },
  { label: "Configuración", ruta: "/configuracion" },
  { label: "Auditoría", ruta: "/auditoria" }
];

export default function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  const cerrarSesion = () => {
    localStorage.removeItem("usuario");
    navigate("/");
  };

  const menuVisible = menuItems.filter((item) => tieneAcceso(item.ruta));

  return (
    <div className="sistema-layout">
      <aside className="sidebar-brand">
        <div>
          <div className="sidebar-top">
            <div className="logo-box">
              <img
                src="/logo-laminas.png"
                alt="Láminas y Metales de Honduras"
                className="brand-logo"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>

            <div className="brand-text">
              <h4>Láminas y Metales</h4>
              <p>de Honduras</p>
              <span>Hagamos un techo, sembremos un árbol</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            {menuVisible.map((item) => {
              const activo = location.pathname === item.ruta;

              return (
                <button
                  key={item.ruta}
                  className={`sidebar-link ${activo ? "active" : ""}`}
                  onClick={() => navigate(item.ruta)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <small>Sistema ERP</small>
          <br />
          <small>Rol: {usuario?.rol || "SIN ROL"}</small>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar-custom">
          <div>
            <h5 className="mb-1">Panel administrativo</h5>
            <span className="text-muted">
              Bienvenido{usuario?.usuario ? `, ${usuario.usuario}` : ""}
            </span>
          </div>

          <div className="topbar-actions">
            <NotificationBell />

            <div className="user-badge">
              <span className="user-dot"></span>
              <span>{usuario?.usuario || "Usuario"}</span>
            </div>

            <button
              className="btn btn-danger btn-sm custom-logout"
              onClick={cerrarSesion}
            >
              Cerrar sesión
            </button>
          </div>
        </header>

        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}