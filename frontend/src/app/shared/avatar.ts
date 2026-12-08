/** Colores de fondo/texto para el avatar; se elige uno fijo según el nombre. */
const COLORES_AVATAR = [
  { fondo: '#e4e4fc', texto: '#1e1e5a' },
  { fondo: '#d3e3fd', texto: '#041e49' },
  { fondo: '#c4eed0', texto: '#072711' },
  { fondo: '#ffdad6', texto: '#410002' },
  { fondo: '#f9e2b0', texto: '#3e2d00' },
  { fondo: '#f3dbff', texto: '#2b0052' },
];

/** "Juan Pérez" → "JP". */
export function iniciales(nombre: string): string {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function colorAvatar(nombre: string): { fondo: string; texto: string } {
  const suma = [...nombre].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return COLORES_AVATAR[suma % COLORES_AVATAR.length];
}
