import { iniciarPaginaProtegida } from "../shared/layout.js";
import { ClienteController } from "../controllers/ClienteController.js";

const usuario = await iniciarPaginaProtegida("Clientes");
if (usuario) {
  const controller = new ClienteController();
  await controller.iniciar();
}
