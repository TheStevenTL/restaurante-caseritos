import { DetallePedido } from "../models/DetallePedido.js";
import { detallePedidoService } from "../services/DetallePedidoService.js";
import { pedidoService } from "../services/PedidoService.js";
import { alimentoService } from "../services/AlimentoService.js";
import { mostrarAlerta, mensajeError, escapeHtml } from "../shared/alertas.js";
import { moneda } from "../shared/formatos.js";
import { Paginador } from "../shared/Paginador.js";

export class DetallePedidoController {
  constructor() {
    this.selectorPedido = document.getElementById("selectorPedido");
    this.form = document.getElementById("formDetalle");
    this.id = document.getElementById("detalleId");
    this.alimento = document.getElementById("detalleAlimento");
    this.cantidad = document.getElementById("detalleCantidad");
    this.precio = document.getElementById("detallePrecio");
    this.stockInfo = document.getElementById("detalleStockDisponible");
    this.tabla = document.getElementById("tablaDetalles");
    this.titulo = document.getElementById("tituloFormDetalle");
    this.btnCancelar = document.getElementById("btnCancelarDetalle");
    this.total = document.getElementById("totalDetalle");
    this.resumenPedido = document.getElementById("resumenPedido");
    this.resumenCliente = document.getElementById("resumenCliente");
    this.resumenEstado = document.getElementById("resumenEstado");
    this.resumenTotal = document.getElementById("resumenTotal");
    this.pedidos = [];
    this.alimentos = [];
    this.detalles = [];
    this.paginador = new Paginador("paginacionDetalles", 5);
  }

  async iniciar() {
    this.selectorPedido.addEventListener("change", () => this.cambiarPedido());
    this.alimento.addEventListener("change", () => this.actualizarPrecio());
    this.cantidad.addEventListener("input", () => this.validarCantidadVisual());
    this.form.addEventListener("submit", e => this.guardar(e));
    this.btnCancelar.addEventListener("click", () => this.limpiarFormulario());
    this.tabla.addEventListener("click", e => this.accionTabla(e));
    await this.cargarCombos();
    this.seleccionarDesdeUrl();
  }

  async cargarCombos() {
    this.pedidos = await pedidoService.listar();
    await this.cargarAlimentos();

    this.selectorPedido.innerHTML = `<option value="">Seleccionar pedido...</option>` +
      this.pedidos.map(x => `<option value="${x.id_pedido}">#${String(x.id_pedido).padStart(3,"0")} - ${escapeHtml(x.clientes?.nombre ?? "")} ${escapeHtml(x.clientes?.apellido ?? "")}</option>`).join("");
  }

  async cargarAlimentos() {
    this.alimentos = await alimentoService.listarBasico();
    const seleccionado = this.alimento.value;
    this.alimento.innerHTML = `<option value="">Seleccionar alimento...</option>` +
      this.alimentos.map(x => {
        const stock = Number(x.stock ?? 0);
        return `<option value="${x.id_alimento}" data-precio="${x.precio}" data-stock="${stock}">${escapeHtml(x.nombre)} · ${moneda(x.precio)} · Stock: ${stock}</option>`;
      }).join("");
    if (seleccionado && this.alimentos.some(x => String(x.id_alimento) === seleccionado)) {
      this.alimento.value = seleccionado;
    }
  }

  seleccionarDesdeUrl() {
    const id = new URLSearchParams(window.location.search).get("id");
    if (id && this.pedidos.some(x => String(x.id_pedido) === id)) {
      this.selectorPedido.value = id;
      this.cambiarPedido();
    }
  }

  async cambiarPedido() {
    this.limpiarFormulario();
    this.paginador.reset();
    const idPedido = Number(this.selectorPedido.value);
    if (!idPedido) {
      this.detalles = [];
      this.render([]);
      this.mostrarResumen(null);
      return;
    }

    try {
      this.detalles = await detallePedidoService.listarPorPedido(idPedido);
      this.render(this.detalles);
      this.mostrarResumen(this.pedidos.find(x => x.id_pedido === idPedido));
    } catch (error) {
      mostrarAlerta("No se pudo cargar el detalle.", "error", mensajeError(error));
    }
  }

  actualizarPrecio() {
    const option = this.alimento.selectedOptions[0];
    this.precio.value = option?.dataset.precio ?? "";
    this.actualizarLimiteStock();
  }

  actualizarLimiteStock() {
    const idAlimento = Number(this.alimento.value);
    const alimento = this.alimentos.find(x => x.id_alimento === idAlimento);
    if (!alimento) {
      this.cantidad.max = "9999";
      this.stockInfo.textContent = "Selecciona un alimento para consultar su stock.";
      return;
    }

    const stockActual = Number(alimento.stock ?? 0);
    const detalleActual = this.id.value
      ? this.detalles.find(x => x.id_detalle === Number(this.id.value))
      : null;
    const unidadesReservadas = detalleActual?.stock_descontado ? Number(detalleActual.cantidad) : 0;
    const disponibleParaOperacion = Math.min(9999, stockActual + unidadesReservadas);

    this.cantidad.max = String(disponibleParaOperacion);
    this.stockInfo.textContent = disponibleParaOperacion > 0
      ? `Disponibles para este pedido: ${disponibleParaOperacion} unidades.`
      : "No hay unidades disponibles de este alimento.";
    this.validarCantidadVisual();
  }

  validarCantidadVisual() {
    const maximo = Number(this.cantidad.max || 9999);
    if (maximo > 0 && Number(this.cantidad.value) > maximo) {
      this.cantidad.setCustomValidity(`La cantidad máxima disponible es ${maximo}.`);
    } else {
      this.cantidad.setCustomValidity("");
    }
  }

  render(datos) {
    const pagina = this.paginador.paginar(datos);
    if (!datos.length) {
      this.tabla.innerHTML = `<tr><td colspan="5" class="empty-cell">${this.selectorPedido.value ? "El pedido no tiene productos." : "Selecciona un pedido."}</td></tr>`;
      this.actualizarTotal();
      this.paginador.render(0, () => this.render(this.detalles));
      return;
    }

    this.tabla.innerHTML = pagina.map(x => {
      const subtotal = Number(x.cantidad) * Number(x.precio_unitario);
      return `
        <tr>
          <td><strong>${escapeHtml(x.alimentos?.nombre ?? "")}</strong></td>
          <td>${x.cantidad}</td>
          <td>${moneda(x.precio_unitario)}</td>
          <td><strong>${moneda(subtotal)}</strong></td>
          <td><div class="actions">
            <button class="icon-btn edit" data-action="editar" data-id="${x.id_detalle}" title="Editar"><i class="bi bi-pencil-square"></i></button>
            <button class="icon-btn delete" data-action="eliminar" data-id="${x.id_detalle}" title="Eliminar"><i class="bi bi-trash3"></i></button>
          </div></td>
        </tr>
      `;
    }).join("");
    this.actualizarTotal();
    this.paginador.render(datos.length, () => this.render(this.detalles));
  }

  actualizarTotal() {
    const total = this.detalles.reduce((s, x) => s + Number(x.cantidad) * Number(x.precio_unitario), 0);
    this.total.textContent = moneda(total);
    this.resumenTotal.textContent = moneda(total);
  }

  mostrarResumen(pedido) {
    if (!pedido) {
      this.resumenPedido.textContent = "—";
      this.resumenCliente.textContent = "—";
      this.resumenEstado.textContent = "—";
      this.resumenTotal.textContent = "Bs 0.00";
      return;
    }
    this.resumenPedido.textContent = `#${String(pedido.id_pedido).padStart(3,"0")}`;
    this.resumenCliente.textContent = `${pedido.clientes?.nombre ?? ""} ${pedido.clientes?.apellido ?? ""}`.trim();
    this.resumenEstado.textContent = pedido.estado;
  }

  async guardar(e) {
    e.preventDefault();
    try {
      const pedidoActual = this.pedidos.find(x => x.id_pedido === Number(this.selectorPedido.value));
      if (pedidoActual?.estado === "cancelado") {
        throw new Error("No se pueden agregar ni modificar alimentos de un pedido cancelado.");
      }

      const cantidad = Number(this.cantidad.value);
      const idAlimento = Number(this.alimento.value);
      const alimento = this.alimentos.find(x => x.id_alimento === idAlimento);
      if (!alimento) throw new Error("Selecciona un alimento válido.");

      const detalleActual = this.id.value
        ? this.detalles.find(x => x.id_detalle === Number(this.id.value))
        : null;
      const unidadesReservadas = detalleActual?.stock_descontado ? Number(detalleActual.cantidad) : 0;
      const disponible = Number(alimento.stock ?? 0) + unidadesReservadas;
      if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 9999) {
        throw new Error("La cantidad debe ser un número entero entre 1 y 9.999.");
      }
      if (cantidad > disponible) {
        throw new Error(`Stock insuficiente. Solo hay ${disponible} unidad(es) disponible(s).`);
      }

      const detalle = new DetallePedido(
        this.id.value ? Number(this.id.value) : null,
        this.selectorPedido.value,
        this.alimento.value,
        cantidad,
        Number(this.precio.value)
      );

      if (detalle.idDetalle) {
        await detallePedidoService.actualizar(detalle.idDetalle, detalle.toDatabase());
        mostrarAlerta("Detalle actualizado y stock ajustado correctamente.");
      } else {
        await detallePedidoService.crear(detalle.toDatabase());
        mostrarAlerta("Alimento agregado al pedido y stock descontado.");
      }

      this.limpiarFormulario();
      await this.cargarAlimentos();
      await this.cambiarPedido();
    } catch (error) {
      mostrarAlerta("No se pudo guardar el detalle.", "error", mensajeError(error));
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
    const pedidoActual = this.pedidos.find(p => p.id_pedido === Number(this.selectorPedido.value));
    if (pedidoActual?.estado === "cancelado") {
      mostrarAlerta("No se pueden modificar alimentos de un pedido cancelado.", "error");
      return;
    }

    const x = this.detalles.find(i => i.id_detalle === id);
    if (!x) return;
    this.id.value = x.id_detalle;
    this.alimento.value = x.id_alimento;
    this.cantidad.value = x.cantidad;
    this.precio.value = x.precio_unitario;
    this.alimento.disabled = true;
    this.titulo.textContent = "Editar detalle";
    this.btnCancelar.classList.remove("d-none");
    this.actualizarLimiteStock();
  }

  async eliminar(id) {
    if (!confirm("¿Eliminar este alimento del pedido? Las unidades volverán al inventario.")) return;
    try {
      await detallePedidoService.eliminar(id);
      mostrarAlerta("Detalle eliminado y unidades devueltas al stock.");
      await this.cargarAlimentos();
      await this.cambiarPedido();
    } catch (error) {
      mostrarAlerta("No se pudo eliminar el detalle.", "error", mensajeError(error));
    }
  }

  limpiarFormulario() {
    this.form.reset();
    this.id.value = "";
    this.alimento.disabled = false;
    this.precio.value = "";
    this.cantidad.value = 1;
    this.cantidad.max = "9999";
    this.cantidad.setCustomValidity("");
    this.stockInfo.textContent = "Selecciona un alimento para consultar su stock.";
    this.titulo.textContent = "Agregar alimento";
    this.btnCancelar.classList.add("d-none");
  }
}
