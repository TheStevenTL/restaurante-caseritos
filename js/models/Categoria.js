export class Categoria {
  constructor(idCategoria = null, nombre = "", descripcion = "") {
    this.idCategoria = idCategoria;
    this.nombre = nombre.trim();
    this.descripcion = descripcion.trim();
  }

  validar() {
    if (!this.nombre) throw new Error("El nombre de la categoría es obligatorio.");
  }

  toDatabase() {
    this.validar();
    return { nombre: this.nombre, descripcion: this.descripcion || null };
  }
}
