// Una instancia por proceso. Los temporizadores no sobreviven a un reinicio.
export class Dosificador {
  private activas = new Map<string, { timer?: ReturnType<typeof setTimeout> }>();
  constructor(private publicar: (topic: string, accion: string) => Promise<void>) {}

  ocupada(topic: string, bomba: string) { return this.activas.has(`${topic}/${bomba}`); }

  async iniciar(topic: string, bomba: string, duracion: number) {
    if (!Number.isFinite(duracion) || duracion < 1) throw new Error('Duracion invalida');
    const key = `${topic}/${bomba}`;
    if (this.activas.has(key)) throw new Error('La bomba ya tiene una dosis en curso');
    const estado: { timer?: ReturnType<typeof setTimeout> } = {};
    this.activas.set(key, estado);
    // Programar antes de publicar: incluso un error ambiguo de ON conserva el OFF.
    estado.timer = setTimeout(() => { void this.detener(topic, bomba).catch(() => {}); }, duracion);
    await this.publicar(topic, `${bomba}_ON`);
  }

  async detener(topic: string, bomba: string) {
    const key = `${topic}/${bomba}`;
    const estado = this.activas.get(key);
    if (estado?.timer) clearTimeout(estado.timer);
    try {
      await this.publicar(topic, `${bomba}_OFF`);
      this.activas.delete(key);
    } catch (error) {
      // Mantener bloqueo y reintentar OFF si falla la publicacion.
      const pendiente = estado ?? {};
      this.activas.set(key, pendiente);
      pendiente.timer = setTimeout(() => { void this.detener(topic, bomba).catch(() => {}); }, 1000);
      console.error('No se pudo publicar OFF; reintentando:', topic, bomba);
      throw error;
    }
  }
}
