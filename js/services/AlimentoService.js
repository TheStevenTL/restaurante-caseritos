import { BaseService } from "./BaseService.js";

export class AlimentoService extends BaseService {
  constructor() { super("alimentos", "id_alimento"); }

  async listar() {
    const { data, error } = await this.db
      .from(this.tabla)
      .select("id_alimento,id_categoria,nombre,descripcion,precio,stock,categorias(nombre)")
      .order("id_alimento");
    if (error) throw error;
    return data ?? [];
  }

  async listarBasico() {
    const { data, error } = await this.db
      .from(this.tabla)
      .select("id_alimento,nombre,precio,stock")
      .order("nombre");
    if (error) throw error;
    return data ?? [];
  }
}
export const alimentoService = new AlimentoService();
