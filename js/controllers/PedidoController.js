import { Pedido } from "../models/Pedido.js";
import { pedidoService } from "../services/PedidoService.js";
import { clienteService } from "../services/ClienteService.js";
import { mostrarAlerta, mensajeError, escapeHtml } from "../shared/alertas.js";
import { fechaHora } from "../shared/formatos.js";
import { Paginador } from "../shared/Paginador.js";

export class PedidoController {
  constructor() {
    this.form = document.getElementById("formPedido");
    this.id = document.getElementById("pedidoId");
    this.cliente = document.getElementById("pedidoCliente");
    this.estado = document.getElementById("pedidoEstado");
    this.tabla = document.getElementById("tablaPedidos");
    this.buscar = document.getElementById("buscarPedido");
    this.titulo = document.getElementById("tituloFormPedido");
    this.btnCancelar = document.getElementById("btnCancelarPedido");
    this.datos = [];
    this.paginador = new Paginador("paginacionPedidos", 5);
  }

  async iniciar() {
    this.form.addEventListener("submit", e => this.guardar(e));
    this.btnCancelar.addEventListener("click", () => this.limpiar());
    this.tabla.addEventListener("click", e => this.accionTabla(e));
    this.buscar.addEventListener("input", () => { this.paginador.reset(); this.render(this.filtrar()); });
    await this.cargarClientes();
    await this.cargar();
  }

  async cargarClientes() {
    const clientes = await clienteService.listar();
    this.cliente.innerHTML = `<option value="">Seleccionar cliente...</option>` +
      clientes.map(x => `<option value="${x.id_cliente}">${escapeHtml(x.nombre)} ${escapeHtml(x.apellido)}</option>`).join("");
  }

  async cargar() {
    try {
      this.datos = await pedidoService.listar();
      this.render(this.datos);
    } catch (error) {
      mostrarAlerta("No se pudieron cargar los pedidos.", "error", mensajeError(error));
    }
  }

  filtrar() {
    const q = this.buscar.value.trim().toLowerCase();
    return this.datos.filter(x => {
      const cliente = `${x.clientes?.nombre ?? ""} ${x.clientes?.apellido ?? ""}`;
      return `${x.id_pedido} ${cliente} ${x.estado}`.toLowerCase().includes(q);
    });
  }

  render(datos) {
    const pagina = this.paginador.paginar(datos);
    if (!datos.length) {
      this.tabla.innerHTML = `<tr><td colspan="5" class="empty-cell">No hay pedidos para mostrar.</td></tr>`;
      this.paginador.render(0, () => this.render(this.filtrar()));
      return;
    }

    this.tabla.innerHTML = pagina.map(x => `
      <tr>
        <td><strong>#${String(x.id_pedido).padStart(3,"0")}</strong></td>
        <td>${escapeHtml(x.clientes?.nombre ?? "")} ${escapeHtml(x.clientes?.apellido ?? "")}</td>
        <td>${fechaHora(x.fecha)}</td>
        <td><span class="badge-status ${x.estado}">${escapeHtml(x.estado)}</span></td>
        <td><div class="actions">
          <a class="icon-btn view" href="detalle-pedido.html?id=${x.id_pedido}" title="Detalle"><i class="bi bi-eye"></i></a>
          <button class="icon-btn edit" data-action="editar" data-id="${x.id_pedido}" title="Editar"><i class="bi bi-pencil-square"></i></button>
          <button class="icon-btn delete" data-action="eliminar" data-id="${x.id_pedido}" title="Eliminar"><i class="bi bi-trash3"></i></button>
        </div></td>
      </tr>
    `).join("");
    this.paginador.render(datos.length, () => this.render(this.filtrar()));
  }

  async guardar(e) {
    e.preventDefault();
    try {
      const pedido = new Pedido(this.id.value ? Number(this.id.value) : null, this.cliente.value, null, this.estado.value);
      if (pedido.idPedido) {
        await pedidoService.actualizar(pedido.idPedido, pedido.toDatabase());
        mostrarAlerta("Pedido actualizado correctamente.");
      } else {
        const creado = await pedidoService.crear(pedido.toDatabase());
        mostrarAlerta("Pedido creado correctamente.", "success", `Pedido #${creado.id_pedido}`);
      }
      this.limpiar();
      await this.cargar();
    } catch (error) {
      mostrarAlerta("No se pudo guardar el pedido.", "error", mensajeError(error));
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
    const x = this.datos.find(i => i.id_pedido === id);
    if (!x) return;
    this.id.value = x.id_pedido;
    this.cliente.value = x.id_cliente;
    this.estado.value = x.estado;
    this.titulo.textContent = `Editar pedido #${x.id_pedido}`;
    this.btnCancelar.classList.remove("d-none");
  }

  async eliminar(id) {
    if (!confirm(`¿Eliminar el pedido #${id}? También se eliminarán sus detalles.`)) return;
    try {
      await pedidoService.eliminar(id);
      mostrarAlerta("Pedido eliminado correctamente.");
      await this.cargar();
    } catch (error) {
      mostrarAlerta("No se pudo eliminar el pedido.", "error", mensajeError(error));
    }
  }

  limpiar() {
    this.form.reset();
    this.id.value = "";
    this.estado.value = "pendiente";
    this.titulo.textContent = "Nuevo pedido";
    this.btnCancelar.classList.add("d-none");
  }
}
