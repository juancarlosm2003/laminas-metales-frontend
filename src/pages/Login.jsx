import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Alerta from "../components/Alerta";
import Loader from "../components/Loader";
import { login } from "../services/authService";

export default function Login() {
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });

  const manejarLogin = async (e) => {
    e.preventDefault();
    setAlerta({ tipo: "", mensaje: "" });

    if (!usuario.trim() || !password.trim()) {
      setAlerta({
        tipo: "warning",
        mensaje: "Debes ingresar usuario y contraseña"
      });
      return;
    }

    try {
      setCargando(true);

      const respuesta = await login({
        usuario: usuario.trim(),
        clave: password.trim()
      });

      localStorage.setItem("usuario", JSON.stringify(respuesta));

      setAlerta({
        tipo: "success",
        mensaje: `Bienvenido, ${respuesta.usuario}`
      });

      setTimeout(() => {
        navigate("/dashboard");
      }, 700);
    } catch (error) {
      console.error("Error en login:", error);
      setAlerta({
        tipo: "danger",
        mensaje: error.response?.data?.mensaje || "Usuario o contraseña incorrectos"
      });
    } finally {
      setCargando(false);
    }
  };
  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-brand-panel">
          <div className="login-brand-content">
            <div className="login-logo-wrap">
              <img
                src="/logo-laminas.png"
                alt="Láminas y Metales de Honduras"
                className="login-logo"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>

            <p className="login-brand-kicker">Sistema empresarial</p>
            <h1 className="login-brand-title">Láminas y Metales de Honduras</h1>
            <p className="login-brand-text">
              Controla inventario, compras, facturación, cuentas por cobrar y
              movimientos del negocio desde una sola plataforma.
            </p>

            <div className="login-brand-card">
              <div className="login-brand-card-item">
                <strong>Inventario</strong>
                <span>Entradas, salidas y kardex de productos.</span>
              </div>

              <div className="login-brand-card-item">
                <strong>Facturación</strong>
                <span>Ventas con control de CAI y documentos profesionales.</span>
              </div>

              <div className="login-brand-card-item">
                <strong>Auditoría</strong>
                <span>Historial de acciones y control por roles.</span>
              </div>
            </div>
          </div>
        </div>

        <div className="login-form-panel">
          <div className="login-form-card">
            <div className="login-form-header">
              <p className="login-form-kicker">Acceso seguro</p>
              <h2>Iniciar sesión VERCEL NUEVO</h2>
              <span>Ingresa con tu usuario del sistema.</span>
            </div>

            <Alerta
              tipo={alerta.tipo}
              mensaje={alerta.mensaje}
              onClose={() => setAlerta({ tipo: "", mensaje: "" })}
            />

            {cargando ? (
              <Loader texto="Validando acceso..." />
            ) : (
              <form onSubmit={manejarLogin}>
                <div className="mb-3">
                  <label className="form-label">Usuario</label>
                  <input
                    type="text"
                    className="form-control login-input"
                    placeholder="Ingresa tu usuario"
                    value={usuario}
                    onChange={(e) => setUsuario(e.target.value)}
                    autoComplete="username"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Contraseña</label>

                  <div className="login-password-wrap">
                    <input
                      type={mostrarPassword ? "text" : "password"}
                      className="form-control login-input login-password-input"
                      placeholder="Ingresa tu contraseña"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                    />

                    <button
                      type="button"
                      className="login-password-toggle"
                      onClick={() => setMostrarPassword((prev) => !prev)}
                    >
                      {mostrarPassword ? "Ocultar" : "Mostrar"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn login-submit-btn w-100"
                  disabled={cargando}
                >
                  Entrar al sistema
                </button>
              </form>
            )}

            <div className="login-footer-note">
              <small>
                Acceso restringido según rol: administrador, vendedor o bodega.
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}