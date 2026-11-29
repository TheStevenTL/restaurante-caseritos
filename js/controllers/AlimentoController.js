import { Alimento } from "../models/Alimento.js";
import { alimentoService } from "../services/AlimentoService.js";
import { categoriaService } from "../services/CategoriaService.js";
import { mostrarAlerta, mensajeError, escapeHtml } from "../shared/alertas.js";
import { moneda } from "../shared/formatos.js";
import { Paginador } from "../shared/Paginador.js";

export class AlimentoController {
  constructor() {
    this.form = document.getElementById("formAlimento");
    this.id = document.getElementById("alimentoId");
    this.nombre = document.getElementById("alimentoNombre");
    this.categoria = document.getElementById("alimentoCategoria");
    this.precio = document.getElementById("alimentoPrecio");
    this.stock = document.getElementById("alimentoStock");
    this.descripcion = document.getElementById("alimentoDescripcion");
    this.tabla = document.getElementById("tablaAlimentos");
    this.buscar = document.getElementById("buscarAlimento");
    this.titulo = document.getElementById("tituloFormAlimento");
    this.btnCancelar = document.getElementById("btnCancelarAlimento");
    this.datos = [];
    this.paginador = new Paginador("paginacionAlimentos", 5);
  }

  async iniciar() {
    this.form.addEventListener("submit", e => this.guardar(e));
    this.form.addEventListener("reset", () => setTimeout(() => {
      this.id.value = "";
      this.stock.value = "0";
      this.titulo.textContent = "Nuevo alimento";
      this.btnCancelar.classList.add("d-none");
    }, 0));
    this.btnCancelar.addEventListener("click", () => this.limpiar());
    this.buscar.addEventListener("input", () => { this.paginador.reset(); this.render(this.filtrar()); });
    this.tabla.addEventListener("click", e => this.accionTabla(e));
    await this.cargarCategorias();
    await this.cargar();
  }

  async cargarCategorias() {
    const categorias = await categoriaService.listar();
    this.categoria.innerHTML = `<option value="">Seleccionar categoría...</option>` +
      categorias.map(x => `<option value="${x.id_categoria}">${escapeHtml(x.nombre)}</option>`).join("");
  }

  async cargar() {
    try {
      this.datos = await alimentoService.listar();
      this.render(this.datos);
    } catch (error) {
      mostrarAlerta("No se pudieron cargar los alimentos.", "error", mensajeError(error));
    }
  }

  filtrar() {
    const q = this.buscar.value.trim().toLowerCase();
    return this.datos.filter(x =>
      x.nombre.toLowerCase().includes(q) ||
      String(x.categorias?.nombre ?? "").toLowerCase().includes(q)
    );
  }

  render(datos) {
    const pagina = this.paginador.paginar(datos);
    if (!datos.length) {
      this.tabla.innerHTML = `<tr><td colspan="6" class="empty-cell">No hay alimentos para mostrar.</td></tr>`;
      this.paginador.render(0, () => this.render(this.filtrar()));
      return;
    }

    this.tabla.innerHTML = pagina.map(x => {
      const stock = Number(x.stock ?? 0);
      const claseStock = stock === 0 ? "agotado" : stock <= 5 ? "bajo" : "disponible";
      const textoStock = stock === 0 ? "Agotado" : stock <= 5 ? `Bajo: ${stock}` : `${stock} unidades`;
      return `
        <tr>
          <td>${x.id_alimento}</td>
          <td><strong>${escapeHtml(x.nombre)}</strong><div class="text-muted small">${escapeHtml(x.descripcion ?? "")}</div></td>
          <td>${escapeHtml(x.categorias?.nombre ?? "Sin categoría")}</td>
          <td>${moneda(x.precio)}</td>
          <td><span class="badge-stock ${claseStock}">${textoStock}</span></td>
          <td><div class="actions">
            <button class="icon-btn edit" data-action="editar" data-id="${x.id_alimento}" title="Editar"><i class="bi bi-pencil-square"></i></button>
            <button class="icon-btn delete" data-action="eliminar" data-id="${x.id_alimento}" title="Eliminar"><i class="bi bi-trash3"></i></button>
          </div></td>
        </tr>
      `;
    }).join("");
    this.paginador.render(datos.length, () => this.render(this.filtrar()));
  }

  async guardar(e) {
    e.preventDefault();
    try {
      const alimento = new Alimento(
        this.id.value ? Number(this.id.value) : null,
        this.categoria.value,
        this.nombre.value,
        this.descripcion.value,
        this.precio.value,
        this.stock.value
      );

      if (alimento.idAlimento) {
        await alimentoService.actualizar(alimento.idAlimento, alimento.toDatabase());
        mostrarAlerta("Alimento actualizado correctamente.");
      } else {
        await alimentoService.crear(alimento.toDatabase());
        mostrarAlerta("Alimento registrado correctamente.");
      }

      this.limpiar();
      await this.cargar();
    } catch (error) {
      mostrarAlerta("No se pudo guardar el alimento.", "error", mensajeError(error));
    }
  }

  accionTabla(e) {
    const b = e.target.closest("button[data-action]");
    if (!b) return;
    const id = Number(b.dataset.id);
    if (b.dataset.action === "editar") this.editar(id);
    if (b.dataset.action === "eliminar") this.eliminar(id);
  }

  editar(id) {
    const x = this.datos.find(i => i.id_alimento === id);
    if (!x) return;
    this.id.value = x.id_alimento;
    this.nombre.value = x.nombre;
    this.categoria.value = x.id_categoria;
    this.precio.value = x.precio;
    this.stock.value = x.stock ?? 0;
    this.descripcion.value = x.descripcion ?? "";
    this.titulo.textContent = "Editar alimento";
    this.btnCancelar.classList.remove("d-none");
    this.nombre.focus();
  }

  async eliminar(id) {
    const x = this.datos.find(i => i.id_alimento === id);
    if (!confirm(`¿Eliminar el alimento "${x?.nombre ?? id}"?`)) return;
    try {
      await alimentoService.eliminar(id);
      mostrarAlerta("Alimento eliminado correctamente.");
      await this.cargar();
    } catch (error) {
      mostrarAlerta("No se pudo eliminar el alimento.", "error", mensajeError(error));
    }
  }

  limpiar() {
    this.form.reset();
    this.id.value = "";
    this.stock.value = "0";
    this.titulo.textContent = "Nuevo alimento";
    this.btnCancelar.classList.add("d-none");
  }
}
