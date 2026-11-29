import { iniciarPaginaProtegida } from "../shared/layout.js";
import { PedidoController } from "../controllers/PedidoController.js";

const usuario = await iniciarPaginaProtegida("Pedidos");
if (usuario) {
  const controller = new PedidoController();
  await controller.iniciar();
}
