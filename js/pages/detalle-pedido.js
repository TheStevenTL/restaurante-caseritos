import { iniciarPaginaProtegida } from "../shared/layout.js";
import { DetallePedidoController } from "../controllers/DetallePedidoController.js";

const usuario = await iniciarPaginaProtegida("Detalle de pedido");
if (usuario) {
  const controller = new DetallePedidoController();
  await controller.iniciar();
}
