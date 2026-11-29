export class DetallePedido {
  constructor(idDetalle = null, idPedido = null, idAlimento = null, cantidad = 1, precioUnitario = 0) {
    this.idDetalle = idDetalle;
    this.idPedido = Number(idPedido);
    this.idAlimento = Number(idAlimento);
    this.cantidad = Number(cantidad);
    this.precioUnitario = Number(precioUnitario);
  }

  validar() {
    if (!this.idPedido) throw new Error("Debes seleccionar un pedido.");
    if (!this.idAlimento) throw new Error("Debes seleccionar un alimento.");
    if (!Number.isInteger(this.cantidad) || this.cantidad < 1 || this.cantidad > 9999) {
      throw new Error("La cantidad debe ser un número entero entre 1 y 9.999.");
    }
    if (!Number.isFinite(this.precioUnitario) || this.precioUnitario < 0 || this.precioUnitario > 9999.99) {
      throw new Error("El precio unitario debe estar entre Bs 0 y Bs 9.999,99.");
    }
    if (Math.abs(this.precioUnitario * 100 - Math.round(this.precioUnitario * 100)) > 0.000001) {
      throw new Error("El precio unitario solo puede tener dos decimales.");
    }
  }

  subtotal() {
    return this.cantidad * this.precioUnitario;
  }

  toDatabase() {
    this.validar();
    return {
      id_pedido: this.idPedido,
      id_alimento: this.idAlimento,
      cantidad: this.cantidad,
      precio_unitario: this.precioUnitario
    };
  }
}
