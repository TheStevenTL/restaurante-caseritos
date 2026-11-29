import { BaseService } from "./BaseService.js";

export class ClienteService extends BaseService {
  constructor() { super("clientes", "id_cliente"); }

  async listar() {
    const { data, error } = await this.db.from(this.tabla).select("*").order("id_cliente");
    if (error) throw error;
    return data ?? [];
  }
}
export const clienteService = new ClienteService();
