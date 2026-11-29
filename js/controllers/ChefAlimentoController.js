import { ChefAlimento } from "../models/ChefAlimento.js";
import { chefAlimentoService } from "../services/ChefAlimentoService.js";
import { chefService } from "../services/ChefService.js";
import { alimentoService } from "../services/AlimentoService.js";
import { mostrarAlerta, mensajeError, escapeHtml } from "../shared/alertas.js";
import { Paginador } from "../shared/Paginador.js";

export class ChefAlimentoController {
  constructor() {
    this.form = document.getElementById("formChefAlimento");
    this.chef = document.getElementById("relacionChef");
    this.alimento = document.getElementById("relacionAlimento");
    this.tabla = document.getElementById("tablaChefAlimento");
    this.buscar = document.getElementById("buscarRelacion");
    this.datos = [];
    this.paginador = new Paginador("paginacionChefAlimento", 5);
  }

  async iniciar() {
    this.form.addEventListener("submit", e => this.guardar(e));
    this.tabla.addEventListener("click", e => this.accionTabla(e));
    this.buscar.addEventListener("input", () => { this.paginador.reset(); this.render(this.filtrar()); });
    await Promise.all([this.cargarCombos(), this.cargar()]);
  }

  async cargarCombos() {
    const [chefs, alimentos] = await Promise.all([chefService.listar(), alimentoService.listarBasico()]);
    this.chef.innerHTML = `<option value="">Seleccionar chef...</option>` +
      chefs.map(x => `<option value="${x.id_chef}">${escapeHtml(x.nombre)} ${escapeHtml(x.apellido)}</option>`).join("");
    this.alimento.innerHTML = `<option value="">Seleccionar alimento...</option>` +
      alimentos.map(x => `<option value="${x.id_alimento}">${escapeHtml(x.nombre)}</option>`).join("");
  }

  async cargar() {
    try {
      this.datos = await chefAlimentoService.listar();
      this.render(this.datos);
    } catch (error) {
      mostrarAlerta("No se pudieron cargar las asignaciones.", "error", mensajeError(error));
    }
  }

  filtrar() {
    const q = this.buscar.value.trim().toLowerCase();
    return this.datos.filter(x => {
      const chef = `${x.chefs?.nombre ?? ""} ${x.chefs?.apellido ?? ""}`;
      const alimento = x.alimentos?.nombre ?? "";
      return `${chef} ${alimento}`.toLowerCase().includes(q);
    });
  }

  render(datos) {
    const pagina = this.paginador.paginar(datos);
    if (!datos.length) {
      this.tabla.innerHTML = `<tr><td colspan="3" class="empty-cell">No hay asignaciones para mostrar.</td></tr>`;
      this.paginador.render(0, () => this.render(this.filtrar()));
      return;
    }

    this.tabla.innerHTML = pagina.map(x => `
      <tr>
        <td><strong>${escapeHtml(x.chefs?.nombre ?? "")} ${escapeHtml(x.chefs?.apellido ?? "")}</strong></td>
        <td>${escapeHtml(x.alimentos?.nombre ?? "")}</td>
        <td><div class="actions">
          <button class="icon-btn delete" data-action="eliminar" data-chef="${x.id_chef}" data-alimento="${x.id_alimento}"><i class="bi bi-trash3"></i></button>
        </div></td>
      </tr>
    `).join("");
    this.paginador.render(datos.length, () => this.render(this.filtrar()));
  }

  async guardar(e) {
    e.preventDefault();
    try {
      const relacion = new ChefAlimento(this.chef.value, this.alimento.value);
      await chefAlimentoService.crear(relacion.toDatabase());
      mostrarAlerta("Asignación creada correctamente.");
      this.form.reset();
      await this.cargar();
    } catch (error) {
      mostrarAlerta("No se pudo crear la asignación.", "error", mensajeError(error));
    }
  }

  async accionTabla(e) {
    const b = e.target.closest("button[data-action='eliminar']");
    if (!b) return;
    if (!confirm("¿Eliminar esta asignación?")) return;

    try {
      await chefAlimentoService.eliminar(Number(b.dataset.chef), Number(b.dataset.alimento));
      mostrarAlerta("Asignación eliminada correctamente.");
      await this.cargar();
    } catch (error) {
      mostrarAlerta("No se pudo eliminar la asignación.", "error", mensajeError(error));
    }
  }
}
