import { BaseService } from "./BaseService.js";

export class ChefService extends BaseService {
  constructor() { super("chefs", "id_chef"); }

  async listar() {
    const { data, error } = await this.db.from(this.tabla).select("*").order("id_chef");
    if (error) throw error;
    return data ?? [];
  }
}
export const chefService = new ChefService();
