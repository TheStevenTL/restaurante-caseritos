import { supabaseClient, configuracionCompleta } from "../config/supabase.js";

export class AuthService {
  constructor() {
    this.auth = supabaseClient.auth;
  }

  verificarConfiguracion() {
    if (!configuracionCompleta) {
      throw new Error("Primero configura tu Project URL y Publishable Key en js/config/supabase.js.");
    }
  }

  async iniciarSesion(correo, contrasena) {
    this.verificarConfiguracion();
    const { data, error } = await this.auth.signInWithPassword({
      email: correo.trim(),
      password: contrasena
    });
    if (error) throw error;
    return data.user;
  }

  async obtenerUsuarioActual() {
    this.verificarConfiguracion();
    const { data, error } = await this.auth.getUser();
    if (error) return null;
    return data.user ?? null;
  }

  async cerrarSesion() {
    const { error } = await this.auth.signOut({ scope: "local" });
    if (error) throw error;
  }
}

export const authService = new AuthService();
