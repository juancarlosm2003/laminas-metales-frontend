export default function ConfirmModal({
  show,
  titulo = "Confirmar acción",
  mensaje = "¿Deseas continuar?",
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  variant = "danger",
  onConfirm,
  onCancel
}) {
  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <h4 className="mb-3">{titulo}</h4>

        <p className="mb-0">{mensaje}</p>

        <div className="d-flex justify-content-end gap-2 mt-4">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            {textoCancelar}
          </button>

          <button
            type="button"
            className={`btn ${variant === "success" ? "btn-success" : "btn-danger"}`}
            onClick={onConfirm}
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}