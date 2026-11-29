export class Pedido {
  constructor(idPedido = null, idCliente = null, fecha = null, estado = "pendiente") {
    this.idPedido = idPedido;
    this.idCliente = Number(idCliente);
    this.fecha = fecha;
    this.estado = estado;
  }

  static estadosPermitidos() {
    return ["pendiente", "preparando", "listo", "entregado", "cancelado"];
  }

  validar() {
    if (!this.idCliente) throw new Error("Debes seleccionar un cliente.");
    if (!Pedido.estadosPermitidos().includes(this.estado)) throw new Error("El estado del pedido no es válido.");
  }

  toDatabase() {
    this.validar();
    return { id_cliente: this.idCliente, estado: this.estado };
  }
}
