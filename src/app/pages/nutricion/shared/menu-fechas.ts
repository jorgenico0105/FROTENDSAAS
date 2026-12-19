// Utilidades de fechas para planificar menús consecutivos de una dieta.
//
// Convención del backend: un menú cubre [fecha_inicio, fecha_fin), con
// fecha_fin = fecha_inicio + duracion_semanas * 7 (exclusiva). Su plantilla de
// 7 días se repite cada semana; el backend activa solo el menú vigente cada día.
// Todas las fechas se manejan como 'YYYY-MM-DD' en hora local (no UTC).

interface MenuRango {
  id: number;
  semana_numero: number;
  fecha_inicio: string;
  fecha_fin: string;
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function parse(fecha: string): Date {
  const [y, m, d] = fecha.substring(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toISODateLocal(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

export function hoyISO(): string {
  return toISODateLocal(new Date());
}

export function sumarDias(fecha: string, dias: number): string {
  const d = parse(fecha);
  d.setDate(d.getDate() + dias);
  return toISODateLocal(d);
}

export function formatFechaCorta(fecha: string, conAnio = false): string {
  const d = parse(fecha);
  return `${d.getDate()} ${MESES[d.getMonth()]}${conAnio ? ' ' + d.getFullYear() : ''}`;
}

function semanas(m: MenuRango): number {
  const dias = Math.round((parse(m.fecha_fin).getTime() - parse(m.fecha_inicio).getTime()) / 86_400_000);
  return Math.max(1, Math.round(dias / 7));
}

/** Fecha en la que termina el último menú del plan (o hoy, si ya terminó todo). */
export function siguienteFechaInicio(menus: MenuRango[]): string {
  const hoy = hoyISO();
  const ultimoFin = menus
    .map((m) => m.fecha_fin?.substring(0, 10))
    .filter((f): f is string => !!f)
    .sort()
    .pop();
  return ultimoFin && ultimoFin > hoy ? ultimoFin : hoy;
}

/** Número de semana que sigue en el plan, contando la duración de cada menú. */
export function siguienteSemanaNumero(menus: MenuRango[]): number {
  if (menus.length === 0) return 1;
  return Math.max(...menus.map((m) => m.semana_numero + semanas(m)));
}

/** Menús cuyo rango se cruza con [inicio, inicio + duracionSemanas*7). */
export function menusSolapados<T extends MenuRango>(menus: T[], inicio: string, duracionSemanas: number): T[] {
  const fin = sumarDias(inicio, duracionSemanas * 7);
  return menus.filter((m) => {
    const mi = m.fecha_inicio?.substring(0, 10);
    const mf = m.fecha_fin?.substring(0, 10);
    return !!mi && !!mf && mi < fin && inicio < mf;
  });
}
