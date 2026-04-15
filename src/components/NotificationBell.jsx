import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { obtenerResumenDashboard } from "../services/dashboardService";

export default function NotificationBell() {
  const [abierto, setAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [alertasVistas, setAlertasVistas] = useState([]);

  const contenedorRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    cargarAlertas();
  }, []);

  useEffect(() => {
    const vistas = JSON.parse(localStorage.getItem("alertas_vistas")) || [];
    setAlertasVistas(vistas);
  }, []);

  useEffect(() => {
    const cerrar = (e) => {
      if (contenedorRef.current && !contenedorRef.current.contains(e.target)) {
        setAbierto(false);
      }
    };

    document.addEventListener("mousedown", cerrar);
    return () => document.removeEventListener("mousedown", cerrar);
  }, []);

  const cargarAlertas = async () => {
    try {
      setCargando(true);
      setError("");
      const res = await obtenerResumenDashboard();
      setData(res);
    } catch (err) {
      console.error("Error al cargar alertas:", err);
      setError("Error al cargar alertas");
    } finally {
      setCargando(false);
    }
  };

  const irA = (ruta) => {
    setAbierto(false);
    navigate(ruta);
  };

  const alertas = useMemo(() => {
    if (!data) return [];

    const lista = [];

    if (data.alertaCAI) {
      lista.push({
        id: "cai",
        tipo: data.alertaCAI.tipo || "warning",
        titulo: data.alertaCAI.titulo || "Alerta CAI",
        mensaje: data.alertaCAI.mensaje || "",
        ruta: "/configuracion"
      });
    }

    (data.cuentasVencidas || []).forEach((c) => {
      lista.push({
        id: `cv-${c.id}`,
        tipo: "danger",
        titulo: "Cuenta vencida",
        mensaje: `${c.cliente} - L ${Number(c.saldo || 0).toFixed(2)}`,
        ruta: "/cuentas"
      });
    });

    (data.cuentasPorVencer || []).forEach((c) => {
      lista.push({
        id: `cpv-${c.id}`,
        tipo: "warning",
        titulo: "Cuenta por vencer",
        mensaje: `${c.cliente} - vence el ${new Date(
          c.fecha_vencimiento
        ).toLocaleDateString()}`,
        ruta: "/cuentas"
      });
    });

    (data.productosBajoStock || []).forEach((p) => {
      lista.push({
        id: `pbs-${p.id}`,
        tipo: "danger",
        titulo: "Bajo stock",
        mensaje: `${p.codigo} - ${p.nombre} (Stock: ${p.stock})`,
        ruta: "/productos"
      });
    });

    return lista;
  }, [data]);

  const alertasNoVistas = useMemo(() => {
    return alertas.filter((a) => !alertasVistas.includes(a.id));
  }, [alertas, alertasVistas]);

  const total = alertasNoVistas.length;

  const clase = (tipo) => {
    if (tipo === "danger") return "notif-item notif-danger";
    if (tipo === "warning") return "notif-item notif-warning";
    return "notif-item notif-success";
  };

  const alternarCampana = () => {
    setAbierto((prev) => {
      const nuevoEstado = !prev;

      if (nuevoEstado && alertas.length > 0) {
        const ids = alertas.map((a) => a.id);
        localStorage.setItem("alertas_vistas", JSON.stringify(ids));
        setAlertasVistas(ids);
      }

      return nuevoEstado;
    });
  };

  const manejarClickAlerta = (alerta) => {
    const nuevasVistas = Array.from(new Set([...alertasVistas, alerta.id]));
    localStorage.setItem("alertas_vistas", JSON.stringify(nuevasVistas));
    setAlertasVistas(nuevasVistas);
    irA(alerta.ruta);
  };

  return (
    <div className="notif-wrapper" ref={contenedorRef}>
      <button
        type="button"
        className="notif-bell-btn"
        onClick={alternarCampana}
        title="Notificaciones"
      >
        <span className="notif-bell-icon">🔔</span>
        {total > 0 && <span className="notif-badge">{total}</span>}
      </button>

      {abierto && (
        <div className="notif-dropdown">
          <div className="notif-header">
            <div>
              <h6 className="mb-0">Notificaciones</h6>
              <small className="text-muted">
                {alertas.length} alerta{alertas.length === 1 ? "" : "s"}
              </small>
            </div>

            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={cargarAlertas}
            >
              ⟳
            </button>
          </div>

          <div className="notif-body">
            {cargando ? (
              <p className="mb-0">Cargando alertas...</p>
            ) : error ? (
              <p className="text-danger mb-0">{error}</p>
            ) : alertas.length === 0 ? (
              <p className="mb-0">No hay alertas</p>
            ) : (
              alertas.map((a) => {
                const vista = alertasVistas.includes(a.id);

                return (
                  <div
                    key={a.id}
                    className={`${clase(a.tipo)} ${vista ? "notif-read" : "notif-unread"}`}
                    onClick={() => manejarClickAlerta(a)}
                    style={{ cursor: "pointer" }}
                  >
                    <strong>{a.titulo}</strong>
                    <span>{a.mensaje}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}