import { BaseService } from "./BaseService.js";

export class DetallePedidoService extends BaseService {
  constructor() { super("detalle_pedido", "id_detalle"); }

  async listarPorPedido(idPedido) {
    const { data, error } = await this.db
      .from(this.tabla)
      .select("id_detalle,id_pedido,id_alimento,cantidad,precio_unitario,stock_descontado,inventario_controlado,alimentos(nombre)")
      .eq("id_pedido", idPedido)
      .order("id_detalle");
    if (error) throw error;
    return data ?? [];
  }
}
export const detallePedidoService = new DetallePedidoService();
