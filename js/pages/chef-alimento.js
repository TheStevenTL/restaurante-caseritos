import { iniciarPaginaProtegida } from "../shared/layout.js";
import { ChefAlimentoController } from "../controllers/ChefAlimentoController.js";

const usuario = await iniciarPaginaProtegida("Chef - Alimento");
if (usuario) {
  const controller = new ChefAlimentoController();
  await controller.iniciar();
}
