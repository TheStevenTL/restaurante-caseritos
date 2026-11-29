import { authService } from "../services/AuthService.js";

const form = document.getElementById("loginForm");
const correo = document.getElementById("correo");
const contrasena = document.getElementById("contrasena");
const mensaje = document.getElementById("loginMensaje");
const btn = document.getElementById("btnLogin");
const toggle = document.getElementById("togglePassword");

(async () => {
  try {
    const usuario = await authService.obtenerUsuarioActual();
    if (usuario) window.location.replace("dashboard.html");
  } catch (_) {
    // Si aún no está configurado Supabase, el formulario mostrará el mensaje al intentar entrar.
  }
})();

toggle.addEventListener("click", () => {
  const mostrar = contrasena.type === "password";
  contrasena.type = mostrar ? "text" : "password";
  toggle.innerHTML = `<i class="bi ${mostrar ? "bi-eye-slash" : "bi-eye"}"></i>`;
});

form.addEventListener("submit", async e => {
  e.preventDefault();
  mensaje.classList.add("d-none");
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner-border spinner-border-sm"></span> Ingresando...`;

  try {
    await authService.iniciarSesion(correo.value, contrasena.value);
    window.location.replace("dashboard.html");
  } catch (error) {
    mensaje.textContent = error.message.includes("Invalid login credentials")
      ? "Correo o contraseña incorrectos."
      : error.message;
    mensaje.classList.remove("d-none");
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<i class="bi bi-box-arrow-in-right"></i> Iniciar sesión`;
  }
});
