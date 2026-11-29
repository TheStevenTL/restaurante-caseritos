import { iniciarPaginaProtegida } from "../shared/layout.js";
import { ChefController } from "../controllers/ChefController.js";

const usuario = await iniciarPaginaProtegida("Chefs");
if (usuario) {
  const controller = new ChefController();
  await controller.iniciar();
}
