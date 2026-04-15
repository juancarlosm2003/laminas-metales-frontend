const permisosPorRol = {
  ADMIN: [
    "/dashboard",
    "/productos",
    "/movimientos",
    "/clientes",
    "/facturacion",
    "/caja", 
    "/cuentas",
    "/proveedores",
    "/compras",
    "/cotizaciones",
    "/reportes",
    "/usuarios",
    "/configuracion",
    "/auditoria"
  ],

  VENDEDOR: [
    "/dashboard",
    "/clientes",
    "/facturacion",
    "/caja", 
    "/cuentas",
    "/cotizaciones"
  ],

  BODEGA: [
    "/dashboard",
    "/productos",
    "/movimientos",
    "/proveedores",
    "/compras"
  ]
};

export function obtenerRolUsuario() {
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  return usuario?.rol || null;
}

export function tieneAcceso(ruta) {
  const rol = obtenerRolUsuario();
  if (!rol) return false;

  const rutasPermitidas = permisosPorRol[rol] || [];
  return rutasPermitidas.includes(ruta);
}

export function obtenerRutasPermitidas() {
  const rol = obtenerRolUsuario();
  if (!rol) return [];
  return permisosPorRol[rol] || [];
}