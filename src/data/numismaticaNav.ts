// Navegación estable de la sección /es/numismatica/.
// El Navbar principal muestra solo «Numismática»; la subnav fija bajo él
// concentra las seis secciones para que no cambien de una página a otra.

export const numismaticaPrimaryItems = [{ href: '/es/numismatica/', label: 'Numismática' }];

export const numismaticaSectionLinks = [
  { key: 'catalogo', href: '/es/numismatica/', label: 'Catálogo' },
  { key: 'identificar', href: '/es/numismatica/identificar/', label: 'Identificar' },
  { key: 'errores', href: '/es/numismatica/errores/', label: 'Errores' },
  { key: 'conservacion', href: '/es/numismatica/conservacion/', label: 'Conservación' },
  { key: 'glosario', href: '/es/numismatica/glosario/', label: 'Glosario' },
  { key: 'metodologia', href: '/es/numismatica/metodologia/', label: 'Metodología' },
] as const;

export type NumismaticaSectionKey = (typeof numismaticaSectionLinks)[number]['key'];
