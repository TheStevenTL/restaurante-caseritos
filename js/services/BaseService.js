import { supabaseClient } from "../config/supabase.js";

export class BaseService {
  constructor(tabla, campoId) {
    this.tabla = tabla;
    this.campoId = campoId;
    this.db = supabaseClient;
  }

  async obtenerPorId(id) {
    const { data, error } = await this.db.from(this.tabla).select("*").eq(this.campoId, id).single();
    if (error) throw error;
    return data;
  }

  async crear(payload) {
    const { data, error } = await this.db.from(this.tabla).insert(payload).select().single();
    if (error) throw error;
    return data;
  }

  async actualizar(id, payload) {
    const { data, error } = await this.db.from(this.tabla).update(payload).eq(this.campoId, id).select().single();
    if (error) throw error;
    return data;
  }

  async eliminar(id) {
    const { error } = await this.db.from(this.tabla).delete().eq(this.campoId, id);
    if (error) throw error;
  }

  async contar() {
    const { count, error } = await this.db.from(this.tabla).select("*", { count: "exact", head: true });
    if (error) throw error;
    return count ?? 0;
  }
}
