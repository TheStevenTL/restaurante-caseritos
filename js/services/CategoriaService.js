import { BaseService } from "./BaseService.js";

export class CategoriaService extends BaseService {
  constructor() { super("categorias", "id_categoria"); }

  async listar() {
    const { data, error } = await this.db.from(this.tabla).select("*").order("id_categoria");
    if (error) throw error;
    return data ?? [];
  }
}
export const categoriaService = new CategoriaService();
