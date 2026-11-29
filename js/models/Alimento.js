export class Alimento {
  constructor(idAlimento = null, idCategoria = null, nombre = "", descripcion = "", precio = 0, stock = 0) {
    this.idAlimento = idAlimento;
    this.idCategoria = Number(idCategoria);
    this.nombre = nombre.trim();
    this.descripcion = descripcion.trim();
    this.precio = Number(precio);
    this.stock = Number(stock);
  }

  validar() {
    if (!this.nombre) throw new Error("El nombre del alimento es obligatorio.");
    if (!this.idCategoria || !Number.isInteger(this.idCategoria) || this.idCategoria < 1) {
      throw new Error("Debes seleccionar una categoría válida.");
    }
    if (!Number.isFinite(this.precio) || this.precio < 0 || this.precio > 9999.99) {
      throw new Error("El precio debe estar entre Bs 0 y Bs 9.999,99.");
    }
    if (Math.abs(this.precio * 100 - Math.round(this.precio * 100)) > 0.000001) {
      throw new Error("El precio solo puede tener dos decimales.");
    }
    if (!Number.isInteger(this.stock) || this.stock < 0 || this.stock > 9999) {
      throw new Error("El stock debe ser un número entero entre 0 y 9.999.");
    }
  }

  precioFormateado() {
    return `Bs ${this.precio.toFixed(2)}`;
  }

  toDatabase() {
    this.validar();
    return {
      id_categoria: this.idCategoria,
      nombre: this.nombre,
      descripcion: this.descripcion || null,
      precio: this.precio,
      stock: this.stock
    };
  }
}
