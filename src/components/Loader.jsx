export default function Loader({ texto = "Cargando..." }) {
  return (
    <div className="loader-box">
      <div className="loader-spinner"></div>
      <p>{texto}</p>
    </div>
  );
}