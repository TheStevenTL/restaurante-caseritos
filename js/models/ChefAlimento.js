export class ChefAlimento {
  constructor(idChef = null, idAlimento = null) {
    this.idChef = Number(idChef);
    this.idAlimento = Number(idAlimento);
  }

  validar() {
    if (!this.idChef || !this.idAlimento) throw new Error("Selecciona un chef y un alimento.");
  }

  toDatabase() {
    this.validar();
    return { id_chef: this.idChef, id_alimento: this.idAlimento };
  }
}
