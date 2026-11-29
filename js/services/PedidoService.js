import { BaseService } from "./BaseService.js";

export class PedidoService extends BaseService {
  constructor() { super("pedidos", "id_pedido"); }

  async listar() {
    const { data, error } = await this.db
      .from(this.tabla)
      .select("id_pedido,id_cliente,fecha,estado,clientes(nombre,apellido)")
      .order("fecha", { ascending: false });
    if (error) throw error;
    return data ?? [];
  }

  async listarRecientes(limite = 5) {
    const { data, error } = await this.db
      .from(this.tabla)
      .select("id_pedido,fecha,estado,clientes(nombre,apellido)")
      .order("fecha", { ascending: false })
      .limit(limite);
    if (error) throw error;
    return data ?? [];
  }
}
export const pedidoService = new PedidoService();
