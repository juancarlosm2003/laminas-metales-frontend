export default function Alerta({ tipo = "info", mensaje, onClose }) {
  if (!mensaje) return null;

  const clases = {
    success: "alert-success",
    danger: "alert-danger",
    warning: "alert-warning",
    info: "alert-info"
  };

  return (
    <div className={`custom-alert ${clases[tipo] || "alert-info"}`}>
      <div className="custom-alert-content">
        <span>{mensaje}</span>
        {onClose && (
          <button type="button" className="custom-alert-close" onClick={onClose}>
            ×
          </button>
        )}
      </div>
    </div>
  );
}