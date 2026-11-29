export function moneda(valor) {
  return `Bs ${Number(valor ?? 0).toFixed(2)}`;
}

export function fechaHora(valor) {
  if (!valor) return "—";
  const fecha = new Date(valor);
  return new Intl.DateTimeFormat("es-BO", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(fecha);
}

export function nombreCompleto(persona) {
  return `${persona?.nombre ?? ""} ${persona?.apellido ?? ""}`.trim() || "—";
}
