import { supabaseClient } from "../config/supabase.js";

export class ChefAlimentoService {
  constructor() {
    this.db = supabaseClient;
    this.tabla = "chef_alimento";
  }

  async listar() {
    const { data, error } = await this.db
      .from(this.tabla)
      .select("id_chef,id_alimento,chefs(nombre,apellido),alimentos(nombre)")
      .order("id_chef");
    if (error) throw error;
    return data ?? [];
  }

  async crear(payload) {
    const { data, error } = await this.db.from(this.tabla).insert(payload).select().single();
    if (error) throw error;
    return data;
  }

  async eliminar(idChef, idAlimento) {
    const { error } = await this.db
      .from(this.tabla)
      .delete()
      .eq("id_chef", idChef)
      .eq("id_alimento", idAlimento);
    if (error) throw error;
  }
}
export const chefAlimentoService = new ChefAlimentoService();
