export class Cliente {
  constructor(idCliente = null, nombre = "", apellido = "", telefono = "") {
    this.idCliente = idCliente;
    this.nombre = nombre.trim();
    this.apellido = apellido.trim();
    this.telefono = telefono.trim();
  }

  validar() {
    if (!this.nombre || !this.apellido) throw new Error("Nombre y apellido son obligatorios.");
    if (this.telefono && !/^[0-9]{8}$/.test(this.telefono)) {
      throw new Error("El teléfono debe contener exactamente 8 dígitos.");
    }
  }

  nombreCompleto() {
    return `${this.nombre} ${this.apellido}`.trim();
  }

  toDatabase() {
    this.validar();
    return { nombre: this.nombre, apellido: this.apellido, telefono: this.telefono || null };
  }
}
