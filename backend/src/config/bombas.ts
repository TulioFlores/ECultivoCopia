// Contrato del firmware espdesplegado. No implica verificación del cableado.
export const BOMBAS = {
  B_NORMAL: { nombre: 'Agua / riego', gpio: 5, nutriente: null },
  B1: { nombre: 'Nitrógeno (N)', gpio: 4, nutriente: 'N' },
  B2: { nombre: 'Fósforo (P)', gpio: 18, nutriente: 'P' },
  B3: { nombre: 'Potasio (K)', gpio: 19, nutriente: 'K' },
  B4: { nombre: 'Control de pH', gpio: 23, nutriente: null },
} as const;
export const CANALES_FERTILIZACION: Record<string, keyof typeof BOMBAS> = {
  FERTILIZAR_N: 'B1', FERTILIZAR_P: 'B2', FERTILIZAR_K: 'B3',
};
