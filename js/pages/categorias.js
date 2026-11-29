import { iniciarPaginaProtegida } from "../shared/layout.js";
import { CategoriaController } from "../controllers/CategoriaController.js";

const usuario = await iniciarPaginaProtegida("Categorías");
if (usuario) {
  const controller = new CategoriaController();
  await controller.iniciar();
}
