import { iniciarPaginaProtegida } from "../shared/layout.js";
import { DashboardController } from "../controllers/DashboardController.js";

const usuario = await iniciarPaginaProtegida("Dashboard");
if (usuario) {
  const controller = new DashboardController();
  await controller.iniciar();
}
