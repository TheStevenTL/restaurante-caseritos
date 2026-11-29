export function mostrarAlerta(titulo, tipo = "success", detalle = "") {
  const root = document.getElementById("alertas-root");
  if (!root) return;

  const iconos = {
    success: "bi-check-circle-fill",
    error: "bi-exclamation-circle-fill",
    info: "bi-info-circle-fill"
  };

  const elemento = document.createElement("div");
  elemento.className = `app-alert ${tipo}`;
  elemento.innerHTML = `
    <i class="bi ${iconos[tipo] ?? iconos.info}"></i>
    <div><strong>${escapeHtml(titulo)}</strong>${detalle ? `<span>${escapeHtml(detalle)}</span>` : ""}</div>
  `;
  root.appendChild(elemento);

  setTimeout(() => elemento.remove(), 3600);
}

export function mensajeError(error) {
  const texto = String(error?.message ?? error ?? "Error desconocido");

  if (texto.includes("duplicate key") || texto.includes("23505")) return "El registro ya existe.";
  if (texto.includes("foreign key") || texto.includes("23503")) return "El registro está relacionado con otros datos y no puede eliminarse.";
  if (texto.includes("row-level security")) return "Supabase bloqueó la operación. Revisa las políticas RLS.";
  return texto;
}

export function escapeHtml(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
