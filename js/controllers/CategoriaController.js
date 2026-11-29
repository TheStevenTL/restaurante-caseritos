import { Categoria } from "../models/Categoria.js";
import { categoriaService } from "../services/CategoriaService.js";
import { mostrarAlerta, mensajeError, escapeHtml } from "../shared/alertas.js";
import { Paginador } from "../shared/Paginador.js";

export class CategoriaController {
  constructor() {
    this.form = document.getElementById("formCategoria");
    this.id = document.getElementById("categoriaId");
    this.nombre = document.getElementById("categoriaNombre");
    this.descripcion = document.getElementById("categoriaDescripcion");
    this.tabla = document.getElementById("tablaCategorias");
    this.buscar = document.getElementById("buscarCategoria");
    this.btnCancelar = document.getElementById("btnCancelarCategoria");
    this.titulo = document.getElementById("tituloFormCategoria");
    this.datos = [];
    this.paginador = new Paginador("paginacionCategorias", 5);
  }

  async iniciar() {
    this.form.addEventListener("submit", e => this.guardar(e));
    this.form.addEventListener("reset", () => setTimeout(() => {
      this.id.value = "";
      this.titulo.textContent = "Nueva categoría";
      this.btnCancelar.classList.add("d-none");
    }, 0));
    this.btnCancelar.addEventListener("click", () => this.limpiar());
    this.buscar.addEventListener("input", () => { this.paginador.reset(); this.render(this.filtrar()); });
    this.tabla.addEventListener("click", e => this.accionTabla(e));
    await this.cargar();
  }

  async cargar() {
    try {
      this.datos = await categoriaService.listar();
      this.render(this.datos);
    } catch (error) {
      mostrarAlerta("No se pudieron cargar las categorías.", "error", mensajeError(error));
    }
  }

  filtrar() {
    const q = this.buscar.value.trim().toLowerCase();
    return this.datos.filter(x =>
      x.nombre.toLowerCase().includes(q) ||
      String(x.descripcion ?? "").toLowerCase().includes(q)
    );
  }

  render(datos) {
    const pagina = this.paginador.paginar(datos);
    if (!datos.length) {
      this.tabla.innerHTML = `<tr><td colspan="4" class="empty-cell">No hay categorías para mostrar.</td></tr>`;
      this.paginador.render(0, () => this.render(this.filtrar()));
      return;
    }

    this.tabla.innerHTML = pagina.map(x => `
      <tr>
        <td>${x.id_categoria}</td>
        <td><strong>${escapeHtml(x.nombre)}</strong></td>
        <td>${escapeHtml(x.descripcion ?? "—")}</td>
        <td><div class="actions">
          <button class="icon-btn edit" data-action="editar" data-id="${x.id_categoria}" title="Editar"><i class="bi bi-pencil-square"></i></button>
          <button class="icon-btn delete" data-action="eliminar" data-id="${x.id_categoria}" title="Eliminar"><i class="bi bi-trash3"></i></button>
        </div></td>
      </tr>
    `).join("");
    this.paginador.render(datos.length, () => this.render(this.filtrar()));
  }

  async guardar(evento) {
    evento.preventDefault();
    try {
      const categoria = new Categoria(
        this.id.value ? Number(this.id.value) : null,
        this.nombre.value,
        this.descripcion.value
      );

      if (categoria.idCategoria) {
        await categoriaService.actualizar(categoria.idCategoria, categoria.toDatabase());
        mostrarAlerta("Categoría actualizada correctamente.");
      } else {
        await categoriaService.crear(categoria.toDatabase());
        mostrarAlerta("Categoría registrada correctamente.");
      }

      this.limpiar();
      await this.cargar();
    } catch (error) {
      mostrarAlerta("No se pudo guardar la categoría.", "error", mensajeError(error));
    }
  }

  accionTabla(evento) {
    const boton = evento.target.closest("button[data-action]");
    if (!boton) return;
    const id = Number(boton.dataset.id);
    if (boton.dataset.action === "editar") this.editar(id);
    if (boton.dataset.action === "eliminar") this.eliminar(id);
  }

  editar(id) {
    const x = this.datos.find(item => item.id_categoria === id);
    if (!x) return;
    this.id.value = x.id_categoria;
    this.nombre.value = x.nombre;
    this.descripcion.value = x.descripcion ?? "";
    this.titulo.textContent = "Editar categoría";
    this.btnCancelar.classList.remove("d-none");
    this.nombre.focus();
  }

  async eliminar(id) {
    const x = this.datos.find(item => item.id_categoria === id);
    if (!confirm(`¿Eliminar la categoría "${x?.nombre ?? id}"?`)) return;
    try {
      await categoriaService.eliminar(id);
      mostrarAlerta("Categoría eliminada correctamente.");
      await this.cargar();
    } catch (error) {
      mostrarAlerta("No se pudo eliminar la categoría.", "error", mensajeError(error));
    }
  }

  limpiar() {
    this.form.reset();
    this.id.value = "";
    this.titulo.textContent = "Nueva categoría";
    this.btnCancelar.classList.add("d-none");
  }
}
