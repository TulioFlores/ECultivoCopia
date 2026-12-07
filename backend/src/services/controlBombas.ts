import { Dosificador } from './dosificacion.service.js';

type Orden = { mac: string; bomba: string; accion: 'ON' | 'OFF' | 'DOSIS' | 'AUTO'; origen: 'manual' | 'ia'; duracion?: number };
export class ControlBombas {
  private manual = new Set<string>();
  private cooldown = new Map<string, number>();
  private colas = new Map<string, Promise<unknown>>();
  private estados = new Map<string, boolean>();
  private dosificador: Dosificador;
  estado(mac: string) {
    return Object.fromEntries(['B_NORMAL', 'B1', 'B2', 'B3', 'B4'].map(bomba => [bomba, {
      encendida: this.estados.get(`cultivo/actuadores/${mac}/${bomba}`) ?? null,
      dosificando: this.dosificador.ocupada(`cultivo/actuadores/${mac}`, bomba),
    }]));
  }
  constructor(private publicar: (topic: string, accion: string) => Promise<void>, private permitirIA: (mac: string, bomba: string) => Promise<boolean> = async () => false) {
    this.publicar = async (topic, accion) => {
      await publicar(topic, accion);
      const comando = /^(B_NORMAL|B[1-4])_(ON|OFF)$/.exec(accion);
      if (comando) this.estados.set(`${topic}/${comando[1]}`, comando[2] === 'ON');
    };
    this.dosificador = new Dosificador(this.publicar);
  }
  ejecutar(orden: Orden): Promise<void> {
    const key = `${orden.mac}/${orden.bomba}`;
    const anterior = this.colas.get(key) ?? Promise.resolve();
    const siguiente = anterior.catch(() => {}).then(() => this.aplicar(orden));
    this.colas.set(key, siguiente);
    void siguiente.finally(() => { if (this.colas.get(key) === siguiente) this.colas.delete(key); }).catch(() => {});
    return siguiente;
  }
  private async aplicar(o: Orden) {
    if (!/^(?:[0-9a-f]{2}:){5}[0-9a-f]{2}$/i.test(o.mac) || !/^(B_NORMAL|B[1-4])$/.test(o.bomba)) throw new Error('Bomba o MAC invalida');
    const key = `${o.mac}/${o.bomba}`;
    const topic = `cultivo/actuadores/${o.mac}`;
    if (o.origen === 'ia' && !await this.permitirIA(o.mac, o.bomba)) throw new Error('Automatizacion desactivada para esta planta');
    if (o.accion === 'AUTO') {
      if (o.origen !== 'manual' || this.dosificador.ocupada(topic, o.bomba)) throw new Error('No se puede reanudar durante una dosis');
      await this.dosificador.detener(topic, o.bomba);
      this.manual.delete(key);
      await this.publicar(topic, `${o.bomba}_OFF`);
      return;
    }
    if (o.origen === 'ia' && this.manual.has(key)) throw new Error('Automatizacion pausada por control manual');
    if (this.dosificador.ocupada(topic, o.bomba) && !(o.accion === 'OFF' && o.origen === 'manual')) throw new Error('Dosis en curso');
    if (o.accion === 'DOSIS' && (!Number.isFinite(o.duracion) || o.duracion! < 1 || o.duracion! > 120000)) throw new Error('Duracion invalida');
    if (o.origen === 'ia' && o.accion !== 'OFF' && Date.now() < (this.cooldown.get(key) ?? 0)) throw new Error('Pausa entre dosis automaticas');
    if (o.origen === 'manual') this.manual.add(key);
    if (o.accion === 'OFF') await this.dosificador.detener(topic, o.bomba);
    else if (o.accion === 'DOSIS') {
      if (o.origen === 'ia') this.cooldown.set(key, Date.now() + 1800000);
      await this.dosificador.iniciar(topic, o.bomba, o.duracion!);
    } else await this.publicar(topic, `${o.bomba}_ON`);
  }
}
