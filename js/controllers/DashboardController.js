import { dashboardService } from "../services/DashboardService.js";
import { mostrarAlerta, mensajeError, escapeHtml } from "../shared/alertas.js";
import { fechaHora } from "../shared/formatos.js";

export class DashboardController {
  constructor() {
    this.tabla = document.getElementById("tablaPedidosRecientes");
  }

  async iniciar() {
    try {
      const r = await dashboardService.obtenerResumen();
      document.getElementById("statCategorias").textContent = r.categorias;
      document.getElementById("statAlimentos").textContent = r.alimentos;
      document.getElementById("statChefs").textContent = r.chefs;
      document.getElementById("statClientes").textContent = r.clientes;
      document.getElementById("statPedidos").textContent = r.pedidos;
      this.renderRecientes(r.recientes);
    } catch (error) {
      mostrarAlerta("No se pudo cargar el Dashboard.", "error", mensajeError(error));
    }
  }

  renderRecientes(datos) {
    if (!datos.length) {
      this.tabla.innerHTML = `<tr><td colspan="4" class="empty-cell">Aún no existen pedidos.</td></tr>`;
      return;
    }

    this.tabla.innerHTML = datos.map(x => `
      <tr>
        <td><strong>#${String(x.id_pedido).padStart(3,"0")}</strong></td>
        <td>${escapeHtml(x.clientes?.nombre ?? "")} ${escapeHtml(x.clientes?.apellido ?? "")}</td>
        <td>${fechaHora(x.fecha)}</td>
        <td><span class="badge-status ${x.estado}">${escapeHtml(x.estado)}</span></td>
      </tr>
    `).join("");
  }
}
