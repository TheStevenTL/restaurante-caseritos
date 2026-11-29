import { Cliente } from "../models/Cliente.js";
import { clienteService } from "../services/ClienteService.js";
import { mostrarAlerta, mensajeError, escapeHtml } from "../shared/alertas.js";
import { Paginador } from "../shared/Paginador.js";

export class ClienteController {
  constructor() {
    this.form = document.getElementById("formCliente");
    this.id = document.getElementById("clienteId");
    this.nombre = document.getElementById("clienteNombre");
    this.apellido = document.getElementById("clienteApellido");
    this.telefono = document.getElementById("clienteTelefono");
    this.tabla = document.getElementById("tablaClientes");
    this.buscar = document.getElementById("buscarCliente");
    this.titulo = document.getElementById("tituloFormCliente");
    this.btnCancelar = document.getElementById("btnCancelarCliente");
    this.datos = [];
    this.paginador = new Paginador("paginacionClientes", 5);
  }

  async iniciar() {
    this.telefono.addEventListener("input", () => {
      this.telefono.value = this.telefono.value.replace(/\D/g, "").slice(0, 8);
    });
    this.form.addEventListener("submit", e => this.guardar(e));
    this.form.addEventListener("reset", () => setTimeout(() => {
      this.id.value = "";
      this.titulo.textContent = "Nuevo cliente";
      this.btnCancelar.classList.add("d-none");
    }, 0));
    this.btnCancelar.addEventListener("click", () => this.limpiar());
    this.buscar.addEventListener("input", () => { this.paginador.reset(); this.render(this.filtrar()); });
    this.tabla.addEventListener("click", e => this.accionTabla(e));
    await this.cargar();
  }

  async cargar() {
    try {
      this.datos = await clienteService.listar();
      this.render(this.datos);
    } catch (error) {
      mostrarAlerta("No se pudieron cargar los clientes.", "error", mensajeError(error));
    }
  }

  filtrar() {
    const q = this.buscar.value.trim().toLowerCase();
    return this.datos.filter(x => `${x.nombre} ${x.apellido} ${x.telefono ?? ""}`.toLowerCase().includes(q));
  }

  render(datos) {
    const pagina = this.paginador.paginar(datos);
    if (!datos.length) {
      this.tabla.innerHTML = `<tr><td colspan="4" class="empty-cell">No hay clientes para mostrar.</td></tr>`;
      this.paginador.render(0, () => this.render(this.filtrar()));
      return;
    }

    this.tabla.innerHTML = pagina.map(x => `
      <tr>
        <td>${x.id_cliente}</td>
        <td><strong>${escapeHtml(x.nombre)} ${escapeHtml(x.apellido)}</strong></td>
        <td>${escapeHtml(x.telefono ?? "—")}</td>
        <td><div class="actions">
          <button class="icon-btn edit" data-action="editar" data-id="${x.id_cliente}"><i class="bi bi-pencil-square"></i></button>
          <button class="icon-btn delete" data-action="eliminar" data-id="${x.id_cliente}"><i class="bi bi-trash3"></i></button>
        </div></td>
      </tr>
    `).join("");
    this.paginador.render(datos.length, () => this.render(this.filtrar()));
  }

  async guardar(e) {
    e.preventDefault();
    try {
      const cliente = new Cliente(this.id.value ? Number(this.id.value) : null, this.nombre.value, this.apellido.value, this.telefono.value);
      if (cliente.idCliente) {
        await clienteService.actualizar(cliente.idCliente, cliente.toDatabase());
        mostrarAlerta("Cliente actualizado correctamente.");
      } else {
        await clienteService.crear(cliente.toDatabase());
        mostrarAlerta("Cliente registrado correctamente.");
      }
      this.limpiar();
      await this.cargar();
    } catch (error) {
      mostrarAlerta("No se pudo guardar el cliente.", "error", mensajeError(error));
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
    const x = this.datos.find(i => i.id_cliente === id);
    if (!x) return;
    this.id.value = x.id_cliente;
    this.nombre.value = x.nombre;
    this.apellido.value = x.apellido;
    this.telefono.value = x.telefono ?? "";
    this.titulo.textContent = "Editar cliente";
    this.btnCancelar.classList.remove("d-none");
  }

  async eliminar(id) {
    const x = this.datos.find(i => i.id_cliente === id);
    if (!confirm(`¿Eliminar al cliente "${x?.nombre ?? ""} ${x?.apellido ?? ""}"?`)) return;
    try {
      await clienteService.eliminar(id);
      mostrarAlerta("Cliente eliminado correctamente.");
      await this.cargar();
    } catch (error) {
      mostrarAlerta("No se pudo eliminar el cliente.", "error", mensajeError(error));
    }
  }

  limpiar() {
    this.form.reset();
    this.id.value = "";
    this.titulo.textContent = "Nuevo cliente";
    this.btnCancelar.classList.add("d-none");
  }
}
