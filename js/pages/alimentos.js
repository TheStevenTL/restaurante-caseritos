import { iniciarPaginaProtegida } from "../shared/layout.js";
import { AlimentoController } from "../controllers/AlimentoController.js";

const usuario = await iniciarPaginaProtegida("Alimentos");
if (usuario) {
  const controller = new AlimentoController();
  await controller.iniciar();
}
