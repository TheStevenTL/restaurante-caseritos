import { authService } from "../services/AuthService.js";
import { mostrarAlerta } from "./alertas.js";

const enlaces = [
  ["dashboard.html", "dashboard", "bi-grid-1x2-fill", "Dashboard"],
  ["categorias.html", "categorias", "bi-tags-fill", "Categorías"],
  ["alimentos.html", "alimentos", "bi-egg-fried", "Alimentos"],
  ["chefs.html", "chefs", "bi-person-badge-fill", "Chefs"],
  ["chef-alimento.html", "chef-alimento", "bi-diagram-3-fill", "Chef - Alimento"],
  ["clientes.html", "clientes", "bi-people-fill", "Clientes"],
  ["pedidos.html", "pedidos", "bi-receipt-cutoff", "Pedidos"],
  ["detalle-pedido.html", "detalle-pedido", "bi-card-checklist", "Detalle de pedido"]
];

export async function iniciarPaginaProtegida(titulo) {
  let usuario;
  try {
    usuario = await authService.obtenerUsuarioActual();
  } catch (error) {
    alert(error.message);
    window.location.replace("index.html");
    return null;
  }

  if (!usuario) {
    window.location.replace("index.html");
    return null;
  }

  renderSidebar();
  renderTopbar(titulo, usuario.email ?? "Administrador");
  enlazarInteracciones();
  return usuario;
}

function renderSidebar() {
  const activa = document.body.dataset.page;
  const root = document.getElementById("sidebar-root");

  root.innerHTML = `
    <aside class="sidebar" id="sidebar">
      <div class="brand brand-logo-shell">
        <img src="assets/logo-caseritos.jpg" alt="Caseritos Cocina Boliviana" class="sidebar-logo">
      </div>

      <div class="sidebar-label">ADMINISTRACIÓN</div>

      <nav class="nav-menu">
        ${enlaces.map(([href,key,icon,label]) => `
          <a href="${href}" class="${activa === key ? "active" : ""}">
            <i class="bi ${icon}"></i><span>${label}</span>
          </a>
        `).join("")}
      </nav>

      <div class="sidebar-footer">
        <div class="admin-mini">
          <div class="admin-avatar">A</div>
          <div><strong>Administrador</strong><small>Gestión de Caseritos</small></div>
        </div>
      </div>
    </aside>
  `;
}

function renderTopbar(titulo, correo) {
  const root = document.getElementById("topbar-root");
  root.innerHTML = `
    <header class="topbar">
      <div class="topbar-left">
        <button id="menuBtn" class="menu-btn" type="button"><i class="bi bi-list"></i></button>
        <div><p class="topbar-kicker">CASERITOS · COCINA BOLIVIANA</p><h3>${titulo}</h3></div>
      </div>

      <div class="topbar-right">
        <div class="user-pill"><i class="bi bi-shield-lock-fill"></i><span>${correo}</span></div>
        <button id="btnLogout" class="logout-btn" type="button" title="Cerrar sesión"><i class="bi bi-box-arrow-right"></i></button>
      </div>
    </header>
  `;
}

function enlazarInteracciones() {
  const sidebar = document.getElementById("sidebar");
  const menuBtn = document.getElementById("menuBtn");
  const btnLogout = document.getElementById("btnLogout");

  menuBtn?.addEventListener("click", () => sidebar?.classList.toggle("open"));

  btnLogout?.addEventListener("click", async () => {
    try {
      await authService.cerrarSesion();
      window.location.replace("index.html");
    } catch (error) {
      mostrarAlerta("No se pudo cerrar la sesión.", "error", error.message);
    }
  });
}
