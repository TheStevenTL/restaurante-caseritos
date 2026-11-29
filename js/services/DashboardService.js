import { categoriaService } from "./CategoriaService.js";
import { alimentoService } from "./AlimentoService.js";
import { chefService } from "./ChefService.js";
import { clienteService } from "./ClienteService.js";
import { pedidoService } from "./PedidoService.js";

export class DashboardService {
  async obtenerResumen() {
    const [categorias, alimentos, chefs, clientes, pedidos, recientes] = await Promise.all([
      categoriaService.contar(),
      alimentoService.contar(),
      chefService.contar(),
      clienteService.contar(),
      pedidoService.contar(),
      pedidoService.listarRecientes(5)
    ]);
    return { categorias, alimentos, chefs, clientes, pedidos, recientes };
  }
}
export const dashboardService = new DashboardService();
