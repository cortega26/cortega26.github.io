// Catálogo numismático de monedas chilenas modernas (1975–hoy).
// Única fuente de verdad del contenido: las páginas se generan desde aquí.
//
// Datos por año (acuñación, ceca y valores referenciales de catálogo):
// valores referenciales y la mayoría de las acuñaciones: World Coins Catalog /
// Foronum, consultado el 16 de diciembre de 2026. Cada tipo enlaza a su ficha
// en la fuente. Acuñaciones oficiales del Banco Central de Chile (respuesta
// N.º 106/2026, Ley 20.285, y anuncio del centenario 2025): identificadas año a
// año con `mintageSource`. Años sin cifra en World Coins Catalog completados con
// la ficha del tipo en Numista (API v3, consultada el 17 de diciembre de 2026):
// `mintageSource: 'numista-<id>'`, catálogo colaborativo secundario. Especifica-
// ciones por tipo: tablas de referencia del peso chileno a partir del Banco
// Central. Los valores son referenciales de catálogo internacional en USD; ver
// `metodologia` antes de usarlos como precio de compra/venta en Chile.

export type BuiltInMintageSourceId = 'wcc' | 'bcch-ta-106-2026' | 'bcch-centenario-2025';
export type NumistaMintageSourceId = `numista-${number}`;
export type MintageSourceId = BuiltInMintageSourceId | NumistaMintageSourceId;

interface CoinYearBase {
  year: number;
  mint: string;
  uncRefUSD: number | null;
  xfRefUSD: number | null;
  vfRefUSD: number | null;
}

/**
 * `mintageSource` es obligatorio cuando hay cifra y no se admite cuando es null:
 * así ningún dato nuevo puede quedar atribuido por omisión a World Coins Catalog.
 */
export type CoinYear = CoinYearBase &
  (
    | {
        /** Cantidad acuñada según la fuente indicada en `mintageSource`. */
        mintage: number;
        mintageSource: MintageSourceId;
        /** Aclaración visible cuando la cifra cubre solo una variedad o ceca. */
        mintageNote?: string;
      }
    | {
        /** null = sin dato en las fuentes consultadas (nunca se estima). */
        mintage: null;
        mintageSource?: never;
        mintageNote?: never;
      }
  );

export interface MintageSourceMeta {
  id: MintageSourceId;
  /** 'official' = documento del Banco Central; 'catalogue' = catálogo (WCC/Numista). */
  kind: 'catalogue' | 'official';
  /** Nombre completo para metodología y notas. */
  label: string;
  /** Etiqueta corta para celdas y textos compartidos. */
  shortLabel: string;
  /** URL de la ficha (WCC/Numista) o del documento oficial. */
  url: string | null;
  /** Copia archivada del documento oficial, si existe. */
  archiveUrl?: string;
  /** Fecha del documento o edición de la fuente (si aplica). */
  documentDate?: string;
  /** Fecha de consulta de este sitio. */
  consultedLabel: string;
  /** Qué agrega la cifra (año/tipo/ceca o denominación/año). */
  granularity: string;
  /** Precisión de la cifra publicada. */
  precisionNote?: string;
}

export interface CoinType {
  wcSlug: string;
  km: string;
  era: string;
  diameterMm: number;
  composition: string;
  edge: string;
  /** Para el identificador visual. */
  color: 'dorada' | 'plateada' | 'bimetalica';
  motif: string;
  portrait: string;
  note: string;
  sourceUrl: string;
  years: CoinYear[];
}

export interface Denomination {
  value: number;
  slug: string;
  label: string;
  name: string;
  nickname: string;
  currentlyMinted: boolean;
  intro: string;
  types: CoinType[];
}

export interface CoinYearEntry {
  denomination: Denomination;
  year: number;
  variants: CoinType[];
  years: CoinYear[];
}

export const denominations: Denomination[] = [
 {
  "value": 1,
  "slug": "1-peso",
  "label": "$1",
  "name": "Un peso",
  "nickname": "“uno peso”",
  "currentlyMinted": false,
  "intro": "La primera moneda del peso moderno (1975). Pasó de 24 mm plateada a un disco de aluminio de 15,5 mm; dejó de emitirse en 2017, pero conserva curso legal.",
  "types": [
   {
    "wcSlug": "3381-1-peso",
    "km": "207",
    "era": "1975 · primera emisión del peso moderno",
    "diameterMm": 24,
    "composition": "Alpaca (cobre-níquel-zinc)",
    "edge": "Estriado",
    "color": "plateada",
    "motif": "escudo",
    "portrait": "Bernardo O’Higgins",
    "note": "Valor rodeado por corona de laureles en el reverso.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/3381-1-peso",
    "years": [
     {
      "year": 1975,
      "mintage": 51000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.59,
      "xfRefUSD": 0.51,
      "vfRefUSD": 0.42
     }
    ]
   },
   {
    "wcSlug": "3077-1-peso",
    "km": "208",
    "era": "1976–1977",
    "diameterMm": 24,
    "composition": "Alpaca (cobre-níquel-zinc)",
    "edge": "Estriado",
    "color": "plateada",
    "motif": "escudo",
    "portrait": "Bernardo O’Higgins",
    "note": "Mismo diseño de la primera emisión.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/3077-1-peso",
    "years": [
     {
      "year": 1976,
      "mintage": 30000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.74,
      "xfRefUSD": 0.65,
      "vfRefUSD": 0.46
     },
     {
      "year": 1977,
      "mintage": 20000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.71,
      "xfRefUSD": 0.62,
      "vfRefUSD": 0.5
     }
    ]
   },
   {
    "wcSlug": "3078-1-peso",
    "km": "208a",
    "era": "1978–1979",
    "diameterMm": 24,
    "composition": "Bronce de aluminio",
    "edge": "Estriado",
    "color": "dorada",
    "motif": "escudo",
    "portrait": "Bernardo O’Higgins",
    "note": "Cambio de aleación: pasa de tono plateado a dorado.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/3078-1-peso",
    "years": [
     {
      "year": 1978,
      "mintage": 39706000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.55,
      "xfRefUSD": 0.44,
      "vfRefUSD": 0.44
     },
     {
      "year": 1979,
      "mintage": 63000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.82,
      "xfRefUSD": 0.82,
      "vfRefUSD": 0.58
     }
    ]
   },
   {
    "wcSlug": "3025-1-peso",
    "km": "216.1",
    "era": "1981–1987 · tipo reducido",
    "diameterMm": 17,
    "composition": "Bronce de aluminio",
    "edge": "Liso",
    "color": "dorada",
    "motif": "escudo",
    "portrait": "Bernardo O’Higgins",
    "note": "Rediseño de menor tamaño (17 mm) puesto en circulación en 1983.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/3025-1-peso",
    "years": [
     {
      "year": 1981,
      "mintage": 40000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.31,
      "xfRefUSD": 0.27,
      "vfRefUSD": 0.22
     },
     {
      "year": 1984,
      "mintage": 60000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 1985,
      "mintage": 20000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.52,
      "xfRefUSD": 0.46,
      "vfRefUSD": 0.38
     },
     {
      "year": 1986,
      "mintage": 45000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.51,
      "xfRefUSD": 0.45,
      "vfRefUSD": 0.37
     },
     {
      "year": 1987,
      "mintage": 80000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.1,
      "xfRefUSD": 0.97,
      "vfRefUSD": 0.8
     }
    ]
   },
   {
    "wcSlug": "348-1-peso",
    "km": "216.2",
    "era": "1988–1992 · tipo reducido",
    "diameterMm": 17,
    "composition": "Bronce de aluminio",
    "edge": "Liso",
    "color": "dorada",
    "motif": "escudo",
    "portrait": "Bernardo O’Higgins",
    "note": "Etapa final del tipo de 17 mm.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/348-1-peso",
    "years": [
     {
      "year": 1988,
      "mintage": 105000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.91,
      "xfRefUSD": 0.8,
      "vfRefUSD": 0.66
     },
     {
      "year": 1989,
      "mintage": 205000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.76,
      "xfRefUSD": 0.6,
      "vfRefUSD": 0.53
     },
     {
      "year": 1990,
      "mintage": 140000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.54,
      "xfRefUSD": 0.43,
      "vfRefUSD": 0.36
     },
     {
      "year": 1991,
      "mintage": 140000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.74,
      "xfRefUSD": 0.69,
      "vfRefUSD": 0.54
     },
     {
      "year": 1992,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.93,
      "xfRefUSD": 0.82,
      "vfRefUSD": 0.69
     }
    ]
   },
   {
    "wcSlug": "349-1-peso",
    "km": "231",
    "era": "1992–2015 · tipo liviano de aluminio",
    "diameterMm": 15.5,
    "composition": "Aluminio",
    "edge": "Liso",
    "color": "plateada",
    "motif": "escudo",
    "portrait": "Bernardo O’Higgins",
    "note": "La emisión de $1 cesó en 2017; la moneda sigue siendo de curso legal.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/349-1-peso",
    "years": [
     {
      "year": 1992,
      "mintage": 167250000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.18,
      "xfRefUSD": 0.18,
      "vfRefUSD": 0.15
     },
     {
      "year": 1993,
      "mintage": 420000000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.38,
      "xfRefUSD": 0.31,
      "vfRefUSD": 0.28
     },
     {
      "year": 1994,
      "mintage": 166600000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.42,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.31
     },
     {
      "year": 1995,
      "mintage": 185900000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.26,
      "xfRefUSD": 0.21,
      "vfRefUSD": 0.19
     },
     {
      "year": 1996,
      "mintage": 279200000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.39,
      "xfRefUSD": 0.28,
      "vfRefUSD": 0.28
     },
     {
      "year": 1997,
      "mintage": 291400000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.29,
      "xfRefUSD": 0.26,
      "vfRefUSD": 0.21
     },
     {
      "year": 1998,
      "mintage": 262500000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.33,
      "xfRefUSD": 0.32,
      "vfRefUSD": 0.24
     },
     {
      "year": 1999,
      "mintage": 120200000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.4,
      "xfRefUSD": 0.37,
      "vfRefUSD": 0.3
     },
     {
      "year": 2000,
      "mintage": 90500000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.52,
      "xfRefUSD": 0.46,
      "vfRefUSD": 0.38
     },
     {
      "year": 2001,
      "mintage": 130000000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 5.68,
      "xfRefUSD": 5.0,
      "vfRefUSD": null
     },
     {
      "year": 2002,
      "mintage": 121000000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.23,
      "xfRefUSD": 0.2,
      "vfRefUSD": 0.17
     },
     {
      "year": 2003,
      "mintage": 92000000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.51,
      "xfRefUSD": 0.46,
      "vfRefUSD": 0.37
     },
     {
      "year": 2004,
      "mintage": 110000000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.4,
      "xfRefUSD": 0.3,
      "vfRefUSD": 0.29
     },
     {
      "year": 2005,
      "mintage": 122000000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.3,
      "xfRefUSD": 0.27,
      "vfRefUSD": 0.25
     },
     {
      "year": 2006,
      "mintage": 155000000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.22,
      "xfRefUSD": 0.16,
      "vfRefUSD": 0.16
     },
     {
      "year": 2008,
      "mintage": 189000000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.32,
      "xfRefUSD": 0.32,
      "vfRefUSD": 0.21
     },
     {
      "year": 2009,
      "mintage": 156600000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.32,
      "xfRefUSD": 0.28,
      "vfRefUSD": 0.28
     },
     {
      "year": 2011,
      "mintage": 49000000,
      "mintageSource": "numista-1866",
      "mint": "Santiago",
      "uncRefUSD": 0.25,
      "xfRefUSD": 0.22,
      "vfRefUSD": 0.18
     },
     {
      "year": 2012,
      "mintage": 160000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.96,
      "xfRefUSD": 0.84,
      "vfRefUSD": 0.62
     },
     {
      "year": 2013,
      "mintage": 257000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.2,
      "xfRefUSD": 0.17,
      "vfRefUSD": 0.15
     },
     {
      "year": 2015,
      "mintage": 155600000,
      "mintageSource": "numista-1866",
      "mint": "Utrecht",
      "uncRefUSD": 1.27,
      "xfRefUSD": 1.12,
      "vfRefUSD": null
     }
    ]
   }
  ]
 },
 {
  "value": 5,
  "slug": "5-pesos",
  "label": "$5",
  "name": "Cinco pesos",
  "nickname": "—",
  "currentlyMinted": false,
  "intro": "Nació en 1976 como moneda grande con la alegoría de la Libertad y terminó como una pieza pequeña de 15,5 mm con O’Higgins. No se emite desde 2017.",
  "types": [
   {
    "wcSlug": "3080-5-pesos",
    "km": "209",
    "era": "1976–1980 · primera moneda de $5",
    "diameterMm": 25.8,
    "composition": "Alpaca (cobre-níquel-zinc)",
    "edge": "Estriado",
    "color": "plateada",
    "motif": "alegoria",
    "portrait": "Alegoría de la Libertad (mujer alada rompiendo cadenas)",
    "note": "Moneda grande de la primera etapa del peso moderno.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/3080-5-pesos",
    "years": [
     {
      "year": 1976,
      "mintage": 2100000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 2.08,
      "xfRefUSD": 1.83,
      "vfRefUSD": 1.52
     },
     {
      "year": 1977,
      "mintage": 28300000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.18,
      "xfRefUSD": 0.88,
      "vfRefUSD": 0.88
     },
     {
      "year": 1978,
      "mintage": 11704000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 2.94,
      "xfRefUSD": 2.59,
      "vfRefUSD": 2.15
     },
     {
      "year": 1980,
      "mintage": 8200000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 2.4,
      "xfRefUSD": 2.11,
      "vfRefUSD": 1.75
     }
    ]
   },
   {
    "wcSlug": "3134-5-pesos",
    "km": "217.1",
    "era": "1981–1987 · tipo reducido",
    "diameterMm": 19,
    "composition": "Bronce de aluminio",
    "edge": "Liso",
    "color": "dorada",
    "motif": "alegoria",
    "portrait": "Alegoría de la Libertad",
    "note": "Rediseño menor circulando desde el 1 de junio de 1982.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/3134-5-pesos",
    "years": [
     {
      "year": 1981,
      "mintage": 17000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 2.11,
      "xfRefUSD": 2.11,
      "vfRefUSD": 2.11
     },
     {
      "year": 1982,
      "mintage": 20000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.65,
      "xfRefUSD": 0.57,
      "vfRefUSD": 0.5
     },
     {
      "year": 1984,
      "mintage": 12000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.57,
      "xfRefUSD": 0.5,
      "vfRefUSD": 0.46
     },
     {
      "year": 1985,
      "mintage": 16000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.62,
      "xfRefUSD": 0.55,
      "vfRefUSD": 0.4
     },
     {
      "year": 1986,
      "mintage": 16000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.62,
      "xfRefUSD": 0.54,
      "vfRefUSD": 0.45
     },
     {
      "year": 1987,
      "mintage": 8000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.49,
      "xfRefUSD": 1.31,
      "vfRefUSD": 1.09
     }
    ]
   },
   {
    "wcSlug": "3135-5-pesos",
    "km": "217.2",
    "era": "1988–1990 · tipo reducido",
    "diameterMm": 19,
    "composition": "Bronce de aluminio",
    "edge": "Liso",
    "color": "dorada",
    "motif": "alegoria",
    "portrait": "Alegoría de la Libertad",
    "note": "Etapa final del diseño con alegoría.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/3135-5-pesos",
    "years": [
     {
      "year": 1988,
      "mintage": 27000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 1989,
      "mintage": 32000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.74,
      "xfRefUSD": 0.69,
      "vfRefUSD": 0.49
     },
     {
      "year": 1990,
      "mintage": 23000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.45,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.33
     }
    ]
   },
   {
    "wcSlug": "9001-5-pesos",
    "km": "229",
    "era": "1990–1992",
    "diameterMm": 19,
    "composition": "Bronce de aluminio",
    "edge": "Liso",
    "color": "dorada",
    "motif": "ohiggins",
    "portrait": "Bernardo O’Higgins",
    "note": "El anverso cambia al busto de O’Higgins.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/9001-5-pesos",
    "years": [
     {
      "year": 1990,
      "mintage": 8000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.24,
      "xfRefUSD": 0.21,
      "vfRefUSD": 0.18
     },
     {
      "year": 1991,
      "mintage": 2000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.37,
      "xfRefUSD": 0.32,
      "vfRefUSD": 0.27
     },
     {
      "year": 1992,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.24,
      "xfRefUSD": 0.21,
      "vfRefUSD": 0.18
     }
    ]
   },
   {
    "wcSlug": "345-5-pesos",
    "km": "232",
    "era": "1992–2015 · tipo liviano",
    "diameterMm": 15.5,
    "composition": "Bronce de aluminio",
    "edge": "Liso",
    "color": "dorada",
    "motif": "ohiggins",
    "portrait": "Bernardo O’Higgins",
    "note": "La emisión de $5 cesó en 2017; sigue siendo de curso legal.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/345-5-pesos",
    "years": [
     {
      "year": 1992,
      "mintage": 76000000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.52,
      "xfRefUSD": 0.47,
      "vfRefUSD": 0.44
     },
     {
      "year": 1993,
      "mintage": 40300000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 2.66,
      "xfRefUSD": 2.01,
      "vfRefUSD": 2.01
     },
     {
      "year": 1994,
      "mintage": 85400000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.43,
      "xfRefUSD": 0.35,
      "vfRefUSD": 0.32
     },
     {
      "year": 1995,
      "mintage": 85400000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 1996,
      "mintage": 85300000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.44,
      "xfRefUSD": 0.39,
      "vfRefUSD": 0.34
     },
     {
      "year": 1997,
      "mintage": 82600000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.45,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.37
     },
     {
      "year": 1998,
      "mintage": 106000000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.27,
      "xfRefUSD": 0.24,
      "vfRefUSD": 0.2
     },
     {
      "year": 1999,
      "mintage": 40800000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 2000,
      "mintage": 154900000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.35,
      "vfRefUSD": 0.31
     },
     {
      "year": 2001,
      "mintage": 37900000,
      "mintageSource": "numista-2843",
      "mintageNote": "Solo ceca Santiago; Numista registra además 29.100.000 acuñadas en Sudáfrica (SA) ese año.",
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 2002,
      "mintage": 62000000,
      "mintageSource": "numista-2843",
      "mintageNote": "Cifra total del año: incluye las variantes de Armat y de Santiago.",
      "mint": "Armat",
      "uncRefUSD": 0.46,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.33
     },
     {
      "year": 2003,
      "mintage": 69000000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 2004,
      "mintage": 107000000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.62,
      "xfRefUSD": 0.55,
      "vfRefUSD": 0.46
     },
     {
      "year": 2005,
      "mintage": 85000000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.35
     },
     {
      "year": 2006,
      "mintage": 88000000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.77,
      "xfRefUSD": 0.59,
      "vfRefUSD": 0.56
     },
     {
      "year": 2007,
      "mintage": 139500000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 2008,
      "mintage": 106000000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.59,
      "xfRefUSD": 0.52,
      "vfRefUSD": 0.43
     },
     {
      "year": 2009,
      "mintage": 93200000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.42,
      "xfRefUSD": 0.37,
      "vfRefUSD": 0.31
     },
     {
      "year": 2010,
      "mintage": 50000000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.4,
      "xfRefUSD": 0.35,
      "vfRefUSD": 0.29
     },
     {
      "year": 2011,
      "mintage": 103000000,
      "mintageSource": "numista-2843",
      "mint": "Santiago",
      "uncRefUSD": 0.55,
      "xfRefUSD": 0.48,
      "vfRefUSD": 0.4
     },
     {
      "year": 2012,
      "mintage": 150000000,
      "mintageSource": "wcc",
      "mint": "Madrid",
      "uncRefUSD": 0.33,
      "xfRefUSD": 0.33,
      "vfRefUSD": 0.22
     },
     {
      "year": 2013,
      "mintage": 127000000,
      "mintageSource": "numista-2843",
      "mint": "Madrid",
      "uncRefUSD": 0.22,
      "xfRefUSD": 0.18,
      "vfRefUSD": 0.18
     },
     {
      "year": 2014,
      "mintage": 10000000,
      "mintageSource": "numista-2843",
      "mint": "Utrecht",
      "uncRefUSD": 2.27,
      "xfRefUSD": 2.0,
      "vfRefUSD": 1.66
     },
     {
      "year": 2015,
      "mintage": 76800000,
      "mintageSource": "numista-2843",
      "mint": "Utrecht",
      "uncRefUSD": 1.14,
      "xfRefUSD": 1.0,
      "vfRefUSD": null
     }
    ]
   }
  ]
 },
 {
  "value": 10,
  "slug": "10-pesos",
  "label": "$10",
  "name": "Diez pesos",
  "nickname": "La “sota” (uso histórico)",
  "currentlyMinted": true,
  "intro": "De la gran moneda plateada de 28 mm (1976) al diseño dorado de 21 mm con Bernardo O’Higgins que circula hasta hoy. Es de las denominaciones con más variantes de cuño.",
  "types": [
   {
    "wcSlug": "3079-10-pesos",
    "km": "210",
    "era": "1976–1980 · primera moneda de $10",
    "diameterMm": 28,
    "composition": "Alpaca (cobre-níquel-zinc)",
    "edge": "Estriado",
    "color": "plateada",
    "motif": "alegoria",
    "portrait": "Alegoría de la Libertad",
    "note": "La más grande de las monedas modernas de $10.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/3079-10-pesos",
    "years": [
     {
      "year": 1976,
      "mintage": 2100000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.14,
      "xfRefUSD": 1.0,
      "vfRefUSD": null
     },
     {
      "year": 1977,
      "mintage": 30000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.6,
      "xfRefUSD": 1.5,
      "vfRefUSD": 1.14
     },
     {
      "year": 1978,
      "mintage": 20040000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.14,
      "xfRefUSD": 1.09,
      "vfRefUSD": 0.82
     },
     {
      "year": 1979,
      "mintage": 7000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 2.45,
      "xfRefUSD": 2.16,
      "vfRefUSD": 1.79
     },
     {
      "year": 1980,
      "mintage": 20000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 3.06,
      "xfRefUSD": 2.69,
      "vfRefUSD": 2.23
     }
    ]
   },
   {
    "wcSlug": "3126-10-pesos",
    "km": "218.1",
    "era": "1981–1987",
    "diameterMm": 21,
    "composition": "Bronce de aluminio",
    "edge": "Estriado",
    "color": "dorada",
    "motif": "alegoria",
    "portrait": "Alegoría de la Libertad",
    "note": "Rediseño de 21 mm circulando desde el 25 de septiembre de 1981.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/3126-10-pesos",
    "years": [
     {
      "year": 1981,
      "mintage": 55000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.31,
      "xfRefUSD": 0.24,
      "vfRefUSD": 0.24
     },
     {
      "year": 1982,
      "mintage": 45000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.63,
      "xfRefUSD": 0.56,
      "vfRefUSD": 0.47
     },
     {
      "year": 1984,
      "mintage": 30000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.78,
      "xfRefUSD": 0.78,
      "vfRefUSD": 0.6
     },
     {
      "year": 1985,
      "mintage": 400000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 14.09,
      "xfRefUSD": 12.4,
      "vfRefUSD": 10.28
     },
     {
      "year": 1986,
      "mintage": 25000000,
      "mintageSource": "numista-2842",
      "mintageNote": "Solo la variedad de fecha estrecha (6 alineado a la O); la variedad de fecha ancha no tiene cifra publicada.",
      "mint": "Santiago",
      "uncRefUSD": 0.71,
      "xfRefUSD": 0.56,
      "vfRefUSD": 0.56
     },
     {
      "year": 1987,
      "mintage": 8000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.79,
      "xfRefUSD": 0.56,
      "vfRefUSD": 0.56
     }
    ]
   },
   {
    "wcSlug": "3119-10-pesos",
    "km": "218.2",
    "era": "1988–1989",
    "diameterMm": 21,
    "composition": "Bronce de aluminio",
    "edge": "Estriado",
    "color": "dorada",
    "motif": "alegoria",
    "portrait": "Alegoría de la Libertad",
    "note": "Variante de cuño dentro del tipo de 21 mm.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/3119-10-pesos",
    "years": [
     {
      "year": 1988,
      "mintage": 45000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.59,
      "xfRefUSD": 0.51,
      "vfRefUSD": 0.36
     },
     {
      "year": 1989,
      "mintage": 73000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.74,
      "xfRefUSD": 0.67,
      "vfRefUSD": 0.51
     }
    ]
   },
   {
    "wcSlug": "6852-10-pesos",
    "km": "218.3",
    "era": "1990 · transición",
    "diameterMm": 21,
    "composition": "Bronce de aluminio",
    "edge": "Estriado",
    "color": "dorada",
    "motif": "alegoria",
    "portrait": "Alegoría de la Libertad",
    "note": "Año de transición entre diseños.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/6852-10-pesos",
    "years": [
     {
      "year": 1990,
      "mintage": 10000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.71,
      "xfRefUSD": 0.67,
      "vfRefUSD": 0.67
     }
    ]
   },
   {
    "wcSlug": "6854-10-pesos",
    "km": "228.1",
    "era": "1990 · nuevo diseño",
    "diameterMm": 21,
    "composition": "Bronce de aluminio",
    "edge": "Estriado",
    "color": "dorada",
    "motif": "ohiggins",
    "portrait": "Bernardo O’Higgins",
    "note": "Primera emisión con el busto de O’Higgins.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/6854-10-pesos",
    "years": [
     {
      "year": 1990,
      "mintage": 5000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.47,
      "xfRefUSD": 1.29,
      "vfRefUSD": 1.07
     }
    ]
   },
   {
    "wcSlug": "344-10-pesos",
    "km": "228.2",
    "era": "1990–2023 · diseño vigente",
    "diameterMm": 21,
    "composition": "Bronce de aluminio",
    "edge": "Estriado",
    "color": "dorada",
    "motif": "ohiggins",
    "portrait": "Bernardo O’Higgins",
    "note": "El diseño de O’Higgins que reemplazó al usado desde 1976.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/344-10-pesos",
    "years": [
     {
      "year": 1990,
      "mintage": 25000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.56,
      "xfRefUSD": 0.49,
      "vfRefUSD": 0.41
     },
     {
      "year": 1991,
      "mintage": 25000000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.48,
      "xfRefUSD": 0.42,
      "vfRefUSD": 0.33
     },
     {
      "year": 1992,
      "mintage": 44000000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.77,
      "xfRefUSD": 0.68,
      "vfRefUSD": 0.6
     },
     {
      "year": 1993,
      "mintage": 98000000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.8,
      "xfRefUSD": 0.7,
      "vfRefUSD": 0.7
     },
     {
      "year": 1994,
      "mintage": 66500000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.35,
      "xfRefUSD": 0.35,
      "vfRefUSD": 0.22
     },
     {
      "year": 1995,
      "mintage": 94000000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.34,
      "vfRefUSD": 0.34
     },
     {
      "year": 1996,
      "mintage": 113500000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.4,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.29
     },
     {
      "year": 1997,
      "mintage": 150700000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.47,
      "xfRefUSD": 0.44,
      "vfRefUSD": 0.34
     },
     {
      "year": 1998,
      "mintage": 83600000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.45,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.31
     },
     {
      "year": 1999,
      "mintage": 106700000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.49,
      "xfRefUSD": 0.49,
      "vfRefUSD": 0.41
     },
     {
      "year": 2000,
      "mintage": 123600000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.42,
      "xfRefUSD": 0.37,
      "vfRefUSD": 0.35
     },
     {
      "year": 2002,
      "mintage": 32000000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.27,
      "xfRefUSD": 0.23,
      "vfRefUSD": 0.2
     },
     {
      "year": 2003,
      "mintage": 84000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.99,
      "xfRefUSD": 0.99,
      "vfRefUSD": 0.99
     },
     {
      "year": 2004,
      "mintage": 88000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.57,
      "xfRefUSD": 0.57,
      "vfRefUSD": 0.3
     },
     {
      "year": 2005,
      "mintage": 80000000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.27,
      "xfRefUSD": 0.24,
      "vfRefUSD": 0.2
     },
     {
      "year": 2006,
      "mintage": 147000000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.34,
      "xfRefUSD": 0.34,
      "vfRefUSD": 0.18
     },
     {
      "year": 2007,
      "mintage": 255000000,
      "mintageSource": "numista-2756",
      "mint": "Ottawa",
      "uncRefUSD": 0.67,
      "xfRefUSD": 0.67,
      "vfRefUSD": 0.34
     },
     {
      "year": 2008,
      "mintage": 157000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.4,
      "xfRefUSD": 0.35,
      "vfRefUSD": 0.3
     },
     {
      "year": 2009,
      "mintage": 250200000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.3,
      "xfRefUSD": 0.27,
      "vfRefUSD": 0.22
     },
     {
      "year": 2010,
      "mintage": 375000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.55,
      "xfRefUSD": 0.55,
      "vfRefUSD": 0.35
     },
     {
      "year": 2011,
      "mintage": 290000000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.44,
      "xfRefUSD": 0.27,
      "vfRefUSD": 0.27
     },
     {
      "year": 2012,
      "mintage": 600000000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.55,
      "xfRefUSD": 0.55,
      "vfRefUSD": 0.33
     },
     {
      "year": 2013,
      "mintage": 492000000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.59,
      "xfRefUSD": 0.42,
      "vfRefUSD": 0.42
     },
     {
      "year": 2014,
      "mintage": 495500000,
      "mintageSource": "numista-2756",
      "mintageNote": "Total del año en Numista: incluye las variantes de Países Bajos y de Santiago.",
      "mint": "Santiago",
      "uncRefUSD": 0.38,
      "xfRefUSD": 0.35,
      "vfRefUSD": 0.28
     },
     {
      "year": 2015,
      "mintage": 727000000,
      "mintageSource": "numista-2756",
      "mintageNote": "Total del año en Numista: incluye las variantes de Países Bajos y de Santiago.",
      "mint": "Utrecht",
      "uncRefUSD": 0.32,
      "xfRefUSD": 0.24,
      "vfRefUSD": 0.24
     },
     {
      "year": 2016,
      "mintage": 261000000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.22,
      "xfRefUSD": 0.18,
      "vfRefUSD": 0.18
     },
     {
      "year": 2017,
      "mintage": 368880000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.26,
      "xfRefUSD": 0.21,
      "vfRefUSD": 0.21
     },
     {
      "year": 2019,
      "mintage": 189040000,
      "mintageSource": "numista-2756",
      "mint": "Santiago",
      "uncRefUSD": 0.17,
      "xfRefUSD": 0.13,
      "vfRefUSD": 0.12
     },
     {
      "year": 2020,
      "mintage": 100000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.57,
      "xfRefUSD": 0.57,
      "vfRefUSD": 0.32
     },
     {
      "year": 2021,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.31,
      "xfRefUSD": 0.31,
      "vfRefUSD": 0.22
     },
     {
      "year": 2022,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.23,
      "xfRefUSD": 0.2,
      "vfRefUSD": 0.17
     },
     {
      "year": 2023,
      "mintage": 261100000,
      "mintageSource": "bcch-ta-106-2026",
      "mint": "Santiago",
      "uncRefUSD": 0.23,
      "xfRefUSD": 0.2,
      "vfRefUSD": 0.17
     }
    ]
   }
  ]
 },
 {
  "value": 50,
  "slug": "50-pesos",
  "label": "$50",
  "name": "Cincuenta pesos",
  "nickname": "El “medio cacho”",
  "currentlyMinted": true,
  "intro": "La moneda de $50 dorada es inconfundible y hoy convive con dos etapas: el tipo de 1981 y el de 1988 en adelante. Su variante con la leyenda “CHIIE” (2008) es la más famosa del coleccionismo chileno reciente.",
  "types": [
   {
    "wcSlug": "3136-50-pesos",
    "km": "219.1",
    "era": "1981–1987 · primera moneda de $50",
    "diameterMm": 25,
    "composition": "Bronce de níquel",
    "edge": "Liso y rombos",
    "color": "plateada",
    "motif": "ohiggins",
    "portrait": "Bernardo O’Higgins",
    "note": "Circula desde el 25 de septiembre de 1981; reemplazó al billete de $50.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/3136-50-pesos",
    "years": [
     {
      "year": 1981,
      "mintage": 12000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.39,
      "xfRefUSD": 1.39,
      "vfRefUSD": 0.48
     },
     {
      "year": 1982,
      "mintage": 14000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.55,
      "xfRefUSD": 0.41,
      "vfRefUSD": 0.4
     },
     {
      "year": 1985,
      "mintage": 400000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.57,
      "xfRefUSD": 1.38,
      "vfRefUSD": 1.14
     },
     {
      "year": 1986,
      "mintage": 1000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 4.17,
      "xfRefUSD": 3.67,
      "vfRefUSD": 3.04
     },
     {
      "year": 1987,
      "mintage": 4000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.85,
      "xfRefUSD": 1.62,
      "vfRefUSD": 1.35
     }
    ]
   },
   {
    "wcSlug": "343-50-pesos",
    "km": "219.2",
    "era": "1988–2023",
    "diameterMm": 25,
    "composition": "Bronce de aluminio",
    "edge": "Liso y rombos",
    "color": "dorada",
    "motif": "ohiggins",
    "portrait": "Bernardo O’Higgins",
    "note": "El tipo más difundido de la denominación. Aquí aparece el error “CHIIE” de 2008.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/343-50-pesos",
    "years": [
     {
      "year": 1988,
      "mintage": 4800000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.74,
      "xfRefUSD": 0.65,
      "vfRefUSD": 0.54
     },
     {
      "year": 1989,
      "mintage": 4000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.39,
      "vfRefUSD": 0.39
     },
     {
      "year": 1991,
      "mintage": 10845000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.54,
      "xfRefUSD": 0.49,
      "vfRefUSD": 0.49
     },
     {
      "year": 1992,
      "mintage": 10500000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.45,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.35
     },
     {
      "year": 1993,
      "mintage": 14600000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 1994,
      "mintage": 14300000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.59,
      "xfRefUSD": 0.52,
      "vfRefUSD": 0.46
     },
     {
      "year": 1995,
      "mintage": 14300000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.45,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.35
     },
     {
      "year": 1996,
      "mintage": 8100000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.34,
      "xfRefUSD": 0.3,
      "vfRefUSD": 0.26
     },
     {
      "year": 1997,
      "mintage": 17400000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.48,
      "xfRefUSD": 0.45,
      "vfRefUSD": 0.32
     },
     {
      "year": 1998,
      "mintage": 6200000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.5,
      "xfRefUSD": 0.5,
      "vfRefUSD": 0.5
     },
     {
      "year": 1999,
      "mintage": 29300000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.48,
      "xfRefUSD": 0.37,
      "vfRefUSD": 0.37
     },
     {
      "year": 2000,
      "mintage": 4500000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 1.38,
      "xfRefUSD": 1.21,
      "vfRefUSD": 1.0
     },
     {
      "year": 2001,
      "mintage": 19000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.49,
      "xfRefUSD": 0.49,
      "vfRefUSD": 0.3
     },
     {
      "year": 2002,
      "mintage": 14000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.62,
      "xfRefUSD": 0.55,
      "vfRefUSD": 0.46
     },
     {
      "year": 2005,
      "mintage": 4000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.09,
      "xfRefUSD": 0.08,
      "vfRefUSD": 0.06
     },
     {
      "year": 2006,
      "mintage": 53000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.45,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.33
     },
     {
      "year": 2007,
      "mintage": 27000000,
      "mintageSource": "numista-2834",
      "mint": "Ottawa",
      "uncRefUSD": 0.57,
      "xfRefUSD": 0.5,
      "vfRefUSD": 0.38
     },
     {
      "year": 2008,
      "mintage": 10000000,
      "mintageSource": "numista-2834",
      "mintageNote": "Solo la variedad de fecha estrecha sin letra en el hombro; las demás variantes de 2008 (fecha ancha y error CHIIE) no tienen cifra publicada.",
      "mint": "Santiago",
      "uncRefUSD": 0.27,
      "xfRefUSD": 0.24,
      "vfRefUSD": 0.23
     },
     {
      "year": 2009,
      "mintage": 19600000,
      "mintageSource": "numista-2834",
      "mintageNote": "Solo las variedades de fecha estrecha; la fecha ancha y el error CHIIE no tienen cifra publicada.",
      "mint": "Santiago",
      "uncRefUSD": 4.03,
      "xfRefUSD": 3.55,
      "vfRefUSD": 2.94
     },
     {
      "year": 2010,
      "mintage": 33000000,
      "mintageSource": "numista-2834",
      "mintageNote": "Solo la variedad de fecha estrecha con «1» con base; las demás variantes de 2010 no tienen cifra publicada.",
      "mint": "Santiago",
      "uncRefUSD": 0.76,
      "xfRefUSD": 0.67,
      "vfRefUSD": 0.52
     },
     {
      "year": 2011,
      "mintage": 19000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.68,
      "xfRefUSD": 0.6,
      "vfRefUSD": 0.5
     },
     {
      "year": 2012,
      "mintage": 15000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.9,
      "xfRefUSD": 0.79,
      "vfRefUSD": 0.65
     },
     {
      "year": 2013,
      "mintage": 38000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.76,
      "xfRefUSD": 0.67,
      "vfRefUSD": 0.56
     },
     {
      "year": 2014,
      "mintage": 22000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.88,
      "xfRefUSD": 0.78,
      "vfRefUSD": 0.72
     },
     {
      "year": 2015,
      "mintage": 61000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 1.25,
      "xfRefUSD": 1.25,
      "vfRefUSD": 0.73
     },
     {
      "year": 2016,
      "mintage": 19000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 1.44,
      "xfRefUSD": 1.26,
      "vfRefUSD": 1.05
     },
     {
      "year": 2017,
      "mintage": 65000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.37,
      "xfRefUSD": 0.27,
      "vfRefUSD": 0.27
     },
     {
      "year": 2018,
      "mintage": 41000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.52,
      "xfRefUSD": 0.46,
      "vfRefUSD": 0.42
     },
     {
      "year": 2019,
      "mintage": 14000000,
      "mintageSource": "numista-2834",
      "mint": "Santiago",
      "uncRefUSD": 0.34,
      "xfRefUSD": 0.3,
      "vfRefUSD": 0.25
     },
     {
      "year": 2021,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.74,
      "xfRefUSD": 0.65,
      "vfRefUSD": 0.54
     },
     {
      "year": 2022,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 6.83,
      "xfRefUSD": 6.01,
      "vfRefUSD": 4.99
     },
     {
      "year": 2023,
      "mintage": 24000000,
      "mintageSource": "bcch-ta-106-2026",
      "mint": "Santiago",
      "uncRefUSD": null,
      "xfRefUSD": null,
      "vfRefUSD": null
     }
    ]
   }
  ]
 },
 {
  "value": 100,
  "slug": "100-pesos",
  "label": "$100",
  "name": "Cien pesos",
  "nickname": "La “gamba”",
  "currentlyMinted": true,
  "intro": "Hubo dos grandes etapas: la moneda grande con el Escudo Nacional (1981–2000) y la bimetálica con la mujer mapuche (2001 en adelante). En 2025 se emitió una variante conmemorativa por el centenario del Banco Central.",
  "types": [
   {
    "wcSlug": "4540-100-pesos",
    "km": "226.1",
    "era": "1981–1987 · primera moneda de $100",
    "diameterMm": 27,
    "composition": "Bronce de níquel",
    "edge": "Liso con lema nacional",
    "color": "plateada",
    "motif": "escudo-grande",
    "portrait": "Escudo Nacional",
    "note": "Acuñada desde 1981 y en circulación desde el 15 de noviembre de 1984. El retiro de circulación comenzó en 2018, pero sigue vigente como medio de pago.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/4540-100-pesos",
    "years": [
     {
      "year": 1981,
      "mintage": 10000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.97,
      "xfRefUSD": 0.88,
      "vfRefUSD": 0.88
     },
     {
      "year": 1984,
      "mintage": 8000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.0,
      "xfRefUSD": 0.65,
      "vfRefUSD": 0.65
     },
     {
      "year": 1985,
      "mintage": 15000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.5,
      "xfRefUSD": 0.44,
      "vfRefUSD": 0.36
     },
     {
      "year": 1986,
      "mintage": 11000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.68,
      "xfRefUSD": 0.56,
      "vfRefUSD": 0.5
     },
     {
      "year": 1987,
      "mintage": 15000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.68,
      "xfRefUSD": 0.6,
      "vfRefUSD": 0.4
     }
    ]
   },
   {
    "wcSlug": "3137-100-pesos",
    "km": "226.2",
    "era": "1989–2000",
    "diameterMm": 27,
    "composition": "Bronce de aluminio",
    "edge": "Liso con lema nacional",
    "color": "dorada",
    "motif": "escudo-grande",
    "portrait": "Escudo Nacional",
    "note": "Etapa final del tipo grande.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/3137-100-pesos",
    "years": [
     {
      "year": 1989,
      "mintage": 20000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.89,
      "xfRefUSD": 0.67,
      "vfRefUSD": 0.67
     },
     {
      "year": 1991,
      "mintage": 4320000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 2.46,
      "xfRefUSD": 2.16,
      "vfRefUSD": 1.96
     },
     {
      "year": 1992,
      "mintage": 19000000,
      "mintageSource": "numista-2302",
      "mint": "Santiago",
      "uncRefUSD": 1.03,
      "xfRefUSD": 0.91,
      "vfRefUSD": 0.73
     },
     {
      "year": 1993,
      "mintage": 23700000,
      "mintageSource": "numista-2302",
      "mint": "Santiago",
      "uncRefUSD": 1.34,
      "xfRefUSD": 1.34,
      "vfRefUSD": 0.61
     },
     {
      "year": 1994,
      "mintage": 21300000,
      "mintageSource": "numista-2302",
      "mint": "Santiago",
      "uncRefUSD": 1.29,
      "xfRefUSD": 1.29,
      "vfRefUSD": 0.61
     },
     {
      "year": 1995,
      "mintage": 21300000,
      "mintageSource": "numista-2302",
      "mint": "Santiago",
      "uncRefUSD": 1.11,
      "xfRefUSD": 1.11,
      "vfRefUSD": 0.93
     },
     {
      "year": 1996,
      "mintage": 25700000,
      "mintageSource": "numista-2302",
      "mint": "Santiago",
      "uncRefUSD": 0.78,
      "xfRefUSD": 0.74,
      "vfRefUSD": 0.52
     },
     {
      "year": 1997,
      "mintage": 48600000,
      "mintageSource": "numista-2302",
      "mint": "Santiago",
      "uncRefUSD": 1.22,
      "xfRefUSD": 0.81,
      "vfRefUSD": 0.81
     },
     {
      "year": 1998,
      "mintage": 45800000,
      "mintageSource": "numista-2302",
      "mint": "Santiago",
      "uncRefUSD": 1.49,
      "xfRefUSD": 1.46,
      "vfRefUSD": 1.46
     },
     {
      "year": 1999,
      "mintage": 21000000,
      "mintageSource": "numista-2302",
      "mint": "Santiago",
      "uncRefUSD": 0.95,
      "xfRefUSD": 0.83,
      "vfRefUSD": 0.82
     },
     {
      "year": 2000,
      "mintage": 14000000,
      "mintageSource": "numista-2302",
      "mint": "Santiago",
      "uncRefUSD": 4.17,
      "xfRefUSD": 3.67,
      "vfRefUSD": 3.52
     }
    ]
   },
   {
    "wcSlug": "342-100-pesos",
    "km": "236",
    "era": "2001–2022 · mapuche bimetálica",
    "diameterMm": 23.5,
    "composition": "Bimetálica: centro de alpaca y anillo de bronce de aluminio",
    "edge": "Estriado discontinuo",
    "color": "bimetalica",
    "motif": "mapuche",
    "portrait": "Mujer mapuche",
    "note": "Circula desde diciembre de 2001. Hay emisiones posteriores a 2022 que la fuente aún no tabla.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/342-100-pesos",
    "years": [
     {
      "year": 2001,
      "mintage": 7000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.04,
      "xfRefUSD": 0.83,
      "vfRefUSD": 0.78
     },
     {
      "year": 2003,
      "mintage": 7000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.89,
      "xfRefUSD": 0.78,
      "vfRefUSD": 0.65
     },
     {
      "year": 2004,
      "mintage": 9000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 14.7,
      "xfRefUSD": 12.93,
      "vfRefUSD": 10.73
     },
     {
      "year": 2005,
      "mintage": 40000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.82,
      "xfRefUSD": 1.68,
      "vfRefUSD": 1.07
     },
     {
      "year": 2006,
      "mintage": 47000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.63,
      "xfRefUSD": 0.63,
      "vfRefUSD": 0.51
     },
     {
      "year": 2008,
      "mintage": 88000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.79,
      "xfRefUSD": 1.79,
      "vfRefUSD": 1.13
     },
     {
      "year": 2009,
      "mintage": 92000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.11,
      "xfRefUSD": 1.11,
      "vfRefUSD": 0.53
     },
     {
      "year": 2010,
      "mintage": 241000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.68,
      "xfRefUSD": 0.68,
      "vfRefUSD": 0.5
     },
     {
      "year": 2011,
      "mintage": 178000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.74,
      "xfRefUSD": 0.65,
      "vfRefUSD": 0.61
     },
     {
      "year": 2012,
      "mintage": 35000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.55,
      "xfRefUSD": 0.52,
      "vfRefUSD": 0.4
     },
     {
      "year": 2013,
      "mintage": 160000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 3.8,
      "xfRefUSD": 3.35,
      "vfRefUSD": 1.92
     },
     {
      "year": 2014,
      "mintage": 37000000,
      "mintageSource": "wcc",
      "mint": "Utrecht",
      "uncRefUSD": 0.75,
      "xfRefUSD": 0.7,
      "vfRefUSD": 0.56
     },
     {
      "year": 2015,
      "mintage": 181000000,
      "mintageSource": "wcc",
      "mint": "Utrecht",
      "uncRefUSD": 0.66,
      "xfRefUSD": 0.66,
      "vfRefUSD": 0.44
     },
     {
      "year": 2016,
      "mintage": 96000000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 1.59,
      "xfRefUSD": 1.4,
      "vfRefUSD": 1.08
     },
     {
      "year": 2017,
      "mintage": 134400000,
      "mintageSource": "wcc",
      "mint": "Santiago",
      "uncRefUSD": 0.35,
      "xfRefUSD": 0.33,
      "vfRefUSD": 0.33
     },
     {
      "year": 2018,
      "mintage": 39600000,
      "mintageSource": "numista-2845",
      "mint": "Santiago",
      "uncRefUSD": 0.37,
      "xfRefUSD": 0.33,
      "vfRefUSD": 0.27
     },
     {
      "year": 2021,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.48,
      "xfRefUSD": 0.48,
      "vfRefUSD": 0.21
     },
     {
      "year": 2022,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 9.76,
      "xfRefUSD": 8.51,
      "vfRefUSD": 7.06
     }
    ]
   },
   {
    "wcSlug": "29216-100-pesos-100-years-of-the-central-bank-of-chile",
    "km": "—",
    "era": "2025 · conmemorativa del centenario del Banco Central",
    "diameterMm": 23.5,
    "composition": "Bimetálica: centro de alpaca y anillo de bronce de aluminio",
    "edge": "Estriado discontinuo",
    "color": "bimetalica",
    "motif": "centenario",
    "portrait": "Cordillera de los Andes y logotipo del Banco Central de Chile (“CIEN años”)",
    "note": "Emitida desde el 21 de julio de 2025: 30 millones de unidades puestas en circulación (anuncio del Banco Central de Chile, 24 de junio de 2025). Comparte módulo con la moneda mapuche.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/29216-100-pesos-100-years-of-the-central-bank-of-chile",
    "years": [
     {
      "year": 2025,
      "mintage": 30000000,
      "mintageSource": "bcch-centenario-2025",
      "mint": "Santiago",
      "uncRefUSD": null,
      "xfRefUSD": null,
      "vfRefUSD": null
     }
    ]
   }
  ]
 },
 {
  "value": 500,
  "slug": "500-pesos",
  "label": "$500",
  "name": "Quinientos pesos",
  "nickname": "La “quina”",
  "currentlyMinted": true,
  "intro": "La primera moneda bimetálica de Chile (2000), con el cardenal Raúl Silva Henríquez. Su anillo y centro de distinto tono la distinguen a simple vista.",
  "types": [
   {
    "wcSlug": "341-500-pesos-cardinal-raul-silva-henriquez",
    "km": "235",
    "era": "2000–2023 · primera moneda bimetálica de Chile",
    "diameterMm": 26,
    "composition": "Bimetálica: centro de bronce de aluminio y anillo de alpaca",
    "edge": "Estriado",
    "color": "bimetalica",
    "motif": "silva",
    "portrait": "Cardenal Raúl Silva Henríquez",
    "note": "Circula desde diciembre de 2000; reemplazó al billete de $500.",
    "sourceUrl": "https://www.worldcoinscatalog.com/chile/341-500-pesos-cardinal-raul-silva-henriquez",
    "years": [
     {
      "year": 2000,
      "mintage": 20000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 1.36,
      "xfRefUSD": 1.22,
      "vfRefUSD": 1.22
     },
     {
      "year": 2001,
      "mintage": 30000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 1.75,
      "xfRefUSD": 1.54,
      "vfRefUSD": 1.24
     },
     {
      "year": 2002,
      "mintage": 39800000,
      "mintageSource": "numista-2722",
      "mintageNote": "Solo la variedad de fecha grande (5,2 mm); la de fecha pequeña (4,1 mm) no tiene cifra publicada.",
      "mint": "Santiago",
      "uncRefUSD": 1.91,
      "xfRefUSD": 1.69,
      "vfRefUSD": 1.69
     },
     {
      "year": 2003,
      "mintage": 35000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 1.28,
      "xfRefUSD": 1.19,
      "vfRefUSD": 1.19
     },
     {
      "year": 2008,
      "mintage": 38000000,
      "mintageSource": "numista-2722",
      "mintageNote": "Solo la variedad de marca de ceca grande y fecha gruesa; la de marca pequeña y fecha fina no tiene cifra publicada.",
      "mint": "Santiago",
      "uncRefUSD": 1.49,
      "xfRefUSD": 1.31,
      "vfRefUSD": 1.1
     },
     {
      "year": 2010,
      "mintage": 3000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 1.69,
      "xfRefUSD": 1.48,
      "vfRefUSD": 1.23
     },
     {
      "year": 2011,
      "mintage": 20000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 2.74,
      "xfRefUSD": 2.41,
      "vfRefUSD": 2.0
     },
     {
      "year": 2012,
      "mintage": 25000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 1.57,
      "xfRefUSD": 1.38,
      "vfRefUSD": 1.17
     },
     {
      "year": 2013,
      "mintage": 32000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 1.55,
      "xfRefUSD": 1.28,
      "vfRefUSD": 1.13
     },
     {
      "year": 2014,
      "mintage": 21000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 1.37,
      "xfRefUSD": 1.21,
      "vfRefUSD": 1.01
     },
     {
      "year": 2015,
      "mintage": 68000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 1.65,
      "xfRefUSD": 1.65,
      "vfRefUSD": 1.28
     },
     {
      "year": 2016,
      "mintage": 28000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 1.91,
      "xfRefUSD": 1.88,
      "vfRefUSD": 1.4
     },
     {
      "year": 2017,
      "mintage": 77000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 2.4,
      "xfRefUSD": 2.11,
      "vfRefUSD": 1.75
     },
     {
      "year": 2018,
      "mintage": 22000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 2.46,
      "xfRefUSD": 2.16,
      "vfRefUSD": 1.79
     },
     {
      "year": 2019,
      "mintage": 20000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 2.05,
      "xfRefUSD": 1.81,
      "vfRefUSD": 1.5
     },
     {
      "year": 2021,
      "mintage": 25000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 2.05,
      "xfRefUSD": 1.49,
      "vfRefUSD": 1.49
     },
     {
      "year": 2022,
      "mintage": 32000000,
      "mintageSource": "numista-2722",
      "mint": "Santiago",
      "uncRefUSD": 0.68,
      "xfRefUSD": 0.6,
      "vfRefUSD": 0.5
     },
     {
      "year": 2023,
      "mintage": 34000000,
      "mintageSource": "bcch-ta-106-2026",
      "mint": "Santiago",
      "uncRefUSD": 1.76,
      "xfRefUSD": 1.55,
      "vfRefUSD": 1.29
     }
    ]
   }
  ]
 }
];


export const PRICE_REF_DATE = 'diciembre de 2026';
export const PRICE_CONSULTED_LABEL = '16 de diciembre de 2026';
export const PRICE_NEXT_REVIEW_LABEL = 'diciembre de 2027';
export const PRICE_EXCHANGE_CLP_PER_USD = 1032;
export const PRICE_SOURCE_LABEL = 'World Coins Catalog (Foronum)';

// Fuentes oficiales de acuñación (Banco Central de Chile). La respuesta
// N.º 106/2026 fue consultada en su copia archivada (14-08-2026) porque el
// sitio del BCCh bloquea el acceso automatizado; el anuncio del centenario se
// verificó en la copia archivada del 22-09-2026.
export const BCCH_MINTAGE_TA_URL =
  'https://www.bcentral.cl/documents/33528/8295235/2026%2B-%2B106%2BRespuesta_TA.pdf/27d1df37-3eb4-8d3b-0026-7c49b500d55d';
export const BCCH_MINTAGE_TA_ARCHIVE_URL =
  'https://web.archive.org/web/20260814023130/https://www.bcentral.cl/documents/33528/8295235/2026%2B-%2B106%2BRespuesta_TA.pdf/27d1df37-3eb4-8d3b-0026-7c49b500d55d';
export const BCCH_CENTENARIO_URL =
  'https://www.bcentral.cl/en/web/banco-central/content/-/detalle/bcch-da-a-conocer-moneda-de-100-que-conmemora-su-centenario';
export const BCCH_CENTENARIO_ARCHIVE_URL =
  'https://web.archive.org/web/20260922042133/https://www.bcentral.cl/en/web/banco-central/content/-/detalle/bcch-da-a-conocer-moneda-de-100-que-conmemora-su-centenario';
export const BCCH_MINTAGE_CONSULTED_LABEL = '17 de diciembre de 2026';
export const BCCH_MINTAGE_SOURCE_LABEL = 'Banco Central de Chile, respuesta N.º 106/2026 (Ley 20.285)';
export const BCCH_MINTAGE_SOURCE_SHORT = 'BCCh · resp. 106/2026';
export const NUMISTA_CONSULTED_LABEL = '17 de diciembre de 2026';
export const NUMISTA_API_URL = 'https://api.numista.com/api/v3';

export const MINTAGE_SOURCES: Record<BuiltInMintageSourceId, MintageSourceMeta> = {
  wcc: {
    id: 'wcc',
    kind: 'catalogue',
    label: PRICE_SOURCE_LABEL,
    shortLabel: 'World Coins Catalog',
    url: null,
    documentDate: PRICE_REF_DATE,
    consultedLabel: PRICE_CONSULTED_LABEL,
    granularity: 'Por año y tipo; la ceca se indica en la propia tabla.',
  },
  'bcch-ta-106-2026': {
    id: 'bcch-ta-106-2026',
    kind: 'official',
    label: BCCH_MINTAGE_SOURCE_LABEL,
    shortLabel: BCCH_MINTAGE_SOURCE_SHORT,
    url: BCCH_MINTAGE_TA_URL,
    archiveUrl: BCCH_MINTAGE_TA_ARCHIVE_URL,
    documentDate: '24 de marzo de 2026',
    consultedLabel: BCCH_MINTAGE_CONSULTED_LABEL,
    granularity: 'Total oficial por denominación y año calendario; no desglosa variantes de cuño ni ceca.',
    precisionNote: 'Cifra informada en millones de piezas con un decimal (±50.000).',
  },
  'bcch-centenario-2025': {
    id: 'bcch-centenario-2025',
    kind: 'official',
    label: 'Banco Central de Chile, anuncio del 24 de junio de 2025 (moneda de $100 del centenario)',
    shortLabel: 'BCCh · centenario 2025',
    url: BCCH_CENTENARIO_URL,
    archiveUrl: BCCH_CENTENARIO_ARCHIVE_URL,
    documentDate: '24 de junio de 2025',
    consultedLabel: BCCH_MINTAGE_CONSULTED_LABEL,
    granularity: 'Piezas anunciadas de la emisión especial de $100 de 2025.',
    precisionNote: '30 millones de piezas anunciadas; la respuesta N.º 106/2026 informa 30,0 millones acuñadas en 2025 para $100.',
  },
};

/** Metadatos de una ficha de tipo de Numista (catálogo colaborativo secundario). */
export function numistaMintageSourceMeta(typeId: number): MintageSourceMeta {
  return {
    id: `numista-${typeId}`,
    kind: 'catalogue',
    label: `Numista (ficha del tipo N.º ${typeId})`,
    shortLabel: `Numista · N.º ${typeId}`,
    url: `https://en.numista.com/${typeId}`,
    consultedLabel: NUMISTA_CONSULTED_LABEL,
    granularity:
      'Por año y variedad/ceca según la ficha de Numista; las notas de año aclaran cuándo la cifra cubre solo una variedad o ceca.',
  };
}

/** Fuente de una fila con acuñación; null si la fila no tiene cifra. */
export function mintageSourceFor(type: CoinType, y: CoinYear): MintageSourceMeta | null {
  if (y.mintage === null) return null;
  if (y.mintageSource.startsWith('numista-')) {
    const typeId = Number(y.mintageSource.slice('numista-'.length));
    if (!Number.isInteger(typeId) || typeId <= 0) throw new Error(`Invalid Numista source id: ${y.mintageSource}`);
    return numistaMintageSourceMeta(typeId);
  }
  const base = MINTAGE_SOURCES[y.mintageSource as BuiltInMintageSourceId];
  return base.id === 'wcc' ? { ...base, url: type.sourceUrl } : base;
}

/** true solo para cifras oficiales del BCCh (no para catálogos como WCC o Numista). */
export function isOfficialMintage(y: CoinYear): boolean {
  return y.mintage !== null && (y.mintageSource === 'bcch-ta-106-2026' || y.mintageSource === 'bcch-centenario-2025');
}

/** Referencia original en USD de la fuente (sin conversión). */
export function formatUSDRef(usd: number | null): string {
  if (usd === null) return 'Sin dato';
  return 'US$ ' + usd.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Redondeo editorial del equivalente en CLP para no aparentar precisión que
 * la referencia de catálogo no tiene: decenas < $1.000; centenas < $10.000;
 * medios miles < $100.000; miles desde ahí.
 */
export function roundClpApprox(clp: number): number {
  const step = clp < 1000 ? 10 : clp < 10000 ? 100 : clp < 100000 ? 500 : 1000;
  return Math.round(clp / step) * step;
}

/** Equivalente en CLP aproximado y redondeado, listo para mostrar. */
export function formatCLPApprox(clp: number | null): string {
  return clp === null ? 'Sin dato' : '≈ $' + roundClpApprox(clp).toLocaleString('es-CL');
}

export function formatMintage(n: number | null): string {
  return n === null ? 'Sin dato en la fuente' : n.toLocaleString('es-CL');
}

export function usdToClpRef(usd: number | null): number | null {
  return usd === null ? null : usd * PRICE_EXCHANGE_CLP_PER_USD;
}

export function denominationBySlug(slug: string): Denomination {
  const d = denominations.find((c) => c.slug === slug);
  if (!d) throw new Error(`Unknown denomination: ${slug}`);
  return d;
}

/** Una entrada por año y denominación; agrupa las variantes (tipos) de ese año. */
export function coinYearEntries(): CoinYearEntry[] {
  const map = new Map<string, CoinYearEntry>();
  for (const denomination of denominations) {
    const byYear = new Map<number, { variants: CoinType[]; years: CoinYear[] }>();
    for (const type of denomination.types) {
      for (const y of type.years) {
        const slot = byYear.get(y.year) ?? { variants: [], years: [] };
        if (!slot.variants.includes(type)) slot.variants.push(type);
        slot.years.push(y);
        byYear.set(y.year, slot);
      }
    }
    for (const [year, slot] of [...byYear.entries()].sort((a, b) => a[0] - b[0])) {
      map.set(`${denomination.slug}-${year}`, { denomination, year, variants: slot.variants, years: slot.years });
    }
  }
  return [...map.values()];
}

export function entryFor(denominationSlug: string, year: number): CoinYearEntry {
  const entry = coinYearEntries().find((e) => e.denomination.slug === denominationSlug && e.year === year);
  if (!entry) throw new Error(`Unknown coin year: ${denominationSlug}-${year}`);
  return entry;
}

/** Escasez relativa dentro de la misma denominación, según acuñación del año. */
export function scarcityLabel(mintage: number | null): string {
  if (mintage === null) return 'Acuñación sin dato en la fuente';
  if (mintage < 5_000_000) return 'Acuñación muy baja para su denominación';
  if (mintage < 15_000_000) return 'Acuñación baja para su denominación';
  if (mintage < 50_000_000) return 'Acuñación media para su denominación';
  return 'Acuñación alta: pieza común en circulación';
}

/** Nivel orientativo a partir de una referencia UNC en USD frente al valor facial. */
export function valueTierFromUsd(uncRefUSD: number | null, faceValue: number): { label: string; detail: string } {
  const best = usdToClpRef(uncRefUSD);
  if (best === null) return { label: 'Sin valor referencial en la fuente', detail: 'Esta emisión aún no tiene valores de catálogo tabulados.' };
  const ratio = best / faceValue;
  if (ratio <= 2) return { label: 'Común: manda el valor nominal', detail: 'El valor referencial de catálogo equivale a menos del doble de su valor facial. Salvo error o estado excepcional, se mueve cerca del nominal.' };
  if (ratio <= 8) return { label: 'De interés menor', detail: 'Cotiza sobre su valor facial en estado sin circular, pero sigue siendo una pieza accesible.' };
  if (ratio <= 30) return { label: 'Buscada por coleccionistas', detail: 'Su valor referencial supera varias veces el facial: escasez, año o variante la hacen atractiva.' };
  return { label: 'Pieza escasa o con variante valiosa', detail: 'Valor referencial muy por sobre el facial. Confirma variante, error y estado antes de comprar o vender.' };
}

/** Nivel orientativo a partir del valor referencial UNC equivalente vs. valor facial. */
export function valueTier(entry: CoinYearEntry): { label: string; detail: string } {
  let bestUsd: number | null = null;
  for (const y of entry.years) {
    if (y.uncRefUSD !== null && (bestUsd === null || y.uncRefUSD > bestUsd)) bestUsd = y.uncRefUSD;
  }
  return valueTierFromUsd(bestUsd, entry.denomination.value);
}

/**
 * Variante con error tipográfico «CHIIE» ($50, KM 219.3).
 * Fuente: World Coins Catalog, ficha 6853-50-pesos-error-chiie (consultada 2026-12-16).
 * La fuente no publica acuñación para esta variedad: queda null, nunca estimada.
 */
export interface ChiieYearValue {
  year: number;
  mintage: number | null;
  uncRefUSD: number;
  xfRefUSD: number | null;
  vfRefUSD: number | null;
  sourceUrl: string;
}
export const CHIIE_SOURCE_URL = 'https://www.worldcoinscatalog.com/chile/6853-50-pesos-error-chiie';
export const chiieValues: Record<number, ChiieYearValue> = {
  2008: { year: 2008, mintage: null, uncRefUSD: 15.94, xfRefUSD: 14.03, vfRefUSD: 9.63, sourceUrl: CHIIE_SOURCE_URL },
  2009: { year: 2009, mintage: null, uncRefUSD: 55.68, xfRefUSD: 49, vfRefUSD: null, sourceUrl: CHIIE_SOURCE_URL },
};
export function chiieValueForYear(year: number): ChiieYearValue | null {
  return chiieValues[year] ?? null;
}

export interface PhotoCredit {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  license: string;
  sourcePage: string;
}

export const photos: {
  bancoCentralSet: PhotoCredit;
  onePeso1976Obverse: PhotoCredit;
  onePeso1976Reverse: PhotoCredit;
  hundredMapucheDetail: PhotoCredit;
} = {
  bancoCentralSet: {
    src: '/images/numismatica/monedas-1-y-5-pesos.jpg',
    alt: 'Monedas chilenas de 1 y 5 pesos de distintos tamaños sobre fondo rojo',
    caption: 'Monedas de $1 y $5 de distintos años y tamaños: el cambio de módulo es la primera pista para datarlas.',
    credit: 'Banco Central de Chile, vía Wikimedia Commons',
    license: 'CC0 1.0',
    sourcePage: 'https://commons.wikimedia.org/wiki/File:Chile_-_Monedas_de_1_y_5_pesos.webp',
  },
  onePeso1976Obverse: {
    src: '/images/numismatica/un-peso-1976-anverso.jpg',
    alt: 'Anverso de la moneda chilena de 1 peso de 1976 con el busto de Bernardo O’Higgins',
    caption: 'Anverso de la moneda de $1 de 1976: busto de Bernardo O’Higgins.',
    credit: 'Banco Central de Chile, vía Wikimedia Commons',
    license: 'CC0 1.0',
    sourcePage: 'https://commons.wikimedia.org/wiki/File:1_peso_chileno_1976-A_(31366241784).webp',
  },
  onePeso1976Reverse: {
    src: '/images/numismatica/un-peso-1976-reverso.jpg',
    alt: 'Reverso de la moneda chilena de 1 peso de 1976 con el valor rodeado por una corona de laureles',
    caption: 'Reverso de la moneda de $1 de 1976: valor y año rodeados por una corona de laureles.',
    credit: 'Banco Central de Chile, vía Wikimedia Commons',
    license: 'CC0 1.0',
    sourcePage: 'https://commons.wikimedia.org/wiki/File:1_peso_chileno_1976-R_(32207590515).webp',
  },
  hundredMapucheDetail: {
    src: '/images/numismatica/cien-pesos-mapuche-detalle.jpg',
    alt: 'Detalle macro de la leyenda MAPUCHE en una moneda chilena de $100 bimetálica',
    caption: 'Detalle macro de la moneda de $100 bimetálica: se lee la leyenda «MAPUCHE» junto al retrato.',
    credit: 'Diego Lazo, vía Wikimedia Commons',
    license: 'CC BY 3.0',
    sourcePage: 'https://commons.wikimedia.org/wiki/File:100_Chilean_Pesos_(51636114).jpeg',
  },
};

/**
 * Fotografía de referencia por tipo (anverso y reverso), clave = wcSlug del tipo
 * (más la variante de error CHIIE). Fuentes y créditos completos en la página
 * de Metodología: no se repiten al pie de cada foto.
 */
export const typePhotos: Record<string, string> = {
  '3381-1-peso': '/images/numismatica/tipos/3381-1-peso.webp',
  '3077-1-peso': '/images/numismatica/tipos/3077-1-peso.webp',
  '3078-1-peso': '/images/numismatica/tipos/3078-1-peso.webp',
  '3025-1-peso': '/images/numismatica/tipos/3025-1-peso.webp',
  '348-1-peso': '/images/numismatica/tipos/348-1-peso.webp',
  '349-1-peso': '/images/numismatica/tipos/349-1-peso.webp',
  '3080-5-pesos': '/images/numismatica/tipos/3080-5-pesos.webp',
  '3134-5-pesos': '/images/numismatica/tipos/3134-5-pesos.webp',
  '3135-5-pesos': '/images/numismatica/tipos/3135-5-pesos.webp',
  '9001-5-pesos': '/images/numismatica/tipos/9001-5-pesos.webp',
  '345-5-pesos': '/images/numismatica/tipos/345-5-pesos.webp',
  '3079-10-pesos': '/images/numismatica/tipos/3079-10-pesos.webp',
  '3126-10-pesos': '/images/numismatica/tipos/3126-10-pesos.webp',
  '3119-10-pesos': '/images/numismatica/tipos/3119-10-pesos.webp',
  '6852-10-pesos': '/images/numismatica/tipos/6852-10-pesos.webp',
  '6854-10-pesos': '/images/numismatica/tipos/6854-10-pesos.webp',
  '344-10-pesos': '/images/numismatica/tipos/344-10-pesos.webp',
  '3136-50-pesos': '/images/numismatica/tipos/3136-50-pesos.webp',
  '343-50-pesos': '/images/numismatica/tipos/343-50-pesos.webp',
  '6853-50-pesos-error-chiie': '/images/numismatica/tipos/6853-50-pesos-error-chiie.webp',
  '4540-100-pesos': '/images/numismatica/tipos/4540-100-pesos.webp',
  '3137-100-pesos': '/images/numismatica/tipos/3137-100-pesos.webp',
  '342-100-pesos': '/images/numismatica/tipos/342-100-pesos.webp',
  '29216-100-pesos-100-years-of-the-central-bank-of-chile': '/images/numismatica/tipos/29216-100-pesos-100-years-of-the-central-bank-of-chile.webp',
  '341-500-pesos-cardinal-raul-silva-henriquez': '/images/numismatica/tipos/341-500-pesos-cardinal-raul-silva-henriquez.webp',
};

/** Año del ejemplar fotografiado en cada foto de tipo (verificado en la imagen). */
export const typePhotoYears: Record<string, number> = {
  '3381-1-peso': 1975,
  '3077-1-peso': 1976,
  '3078-1-peso': 1978,
  '3025-1-peso': 1987,
  '348-1-peso': 1992,
  '349-1-peso': 1992,
  '3080-5-pesos': 1977,
  '3134-5-pesos': 1982,
  '3135-5-pesos': 1990,
  '9001-5-pesos': 1992,
  '345-5-pesos': 1993,
  '3079-10-pesos': 1977,
  '3126-10-pesos': 1981,
  '3119-10-pesos': 1988,
  '6852-10-pesos': 1990,
  '6854-10-pesos': 1990,
  '344-10-pesos': 1991,
  '3136-50-pesos': 1982,
  '343-50-pesos': 1988,
  '6853-50-pesos-error-chiie': 2008,
  '4540-100-pesos': 1984,
  '3137-100-pesos': 1992,
  '342-100-pesos': 2004,
  '29216-100-pesos-100-years-of-the-central-bank-of-chile': 2025,
  '341-500-pesos-cardinal-raul-silva-henriquez': 2002,
};

/**
 * Ancho nativo máximo para fotos de tipo de baja resolución: evita que el
 * navegador las amplíe en tarjetas anchas (el $100 de 2025 solo existe a
 * 381 px en la ficha de origen de World Coins Catalog).
 */
export const typePhotoMaxDisplayWidth: Record<string, number> = {
  '29216-100-pesos-100-years-of-the-central-bank-of-chile': 381,
};

/** Fotografía de un ejemplar del año (clave denominación-año). Fuentes en Metodología. */
export const yearPhotos: Record<string, string> = {
  '1-peso-1976': '/images/numismatica/anos/1-peso-1976.webp',
  '1-peso-1977': '/images/numismatica/anos/1-peso-1977.webp',
  '1-peso-1978': '/images/numismatica/anos/1-peso-1978.webp',
  '1-peso-1979': '/images/numismatica/anos/1-peso-1979.webp',
  '1-peso-1985': '/images/numismatica/anos/1-peso-1985.webp',
  '1-peso-1987': '/images/numismatica/anos/1-peso-1987.webp',
  '1-peso-1992': '/images/numismatica/anos/1-peso-1992.webp',
  '1-peso-1994': '/images/numismatica/anos/1-peso-1994.webp',
  '1-peso-1996': '/images/numismatica/anos/1-peso-1996.webp',
  '1-peso-1999': '/images/numismatica/anos/1-peso-1999.webp',
  '1-peso-2004': '/images/numismatica/anos/1-peso-2004.webp',
  '1-peso-2009': '/images/numismatica/anos/1-peso-2009.webp',
  '1-peso-2012': '/images/numismatica/anos/1-peso-2012.webp',
  '1-peso-2015': '/images/numismatica/anos/1-peso-2015.webp',
  '10-pesos-1977': '/images/numismatica/anos/10-pesos-1977.webp',
  '10-pesos-1979': '/images/numismatica/anos/10-pesos-1979.webp',
  '10-pesos-1980': '/images/numismatica/anos/10-pesos-1980.webp',
  '10-pesos-1981': '/images/numismatica/anos/10-pesos-1981.webp',
  '10-pesos-1985': '/images/numismatica/anos/10-pesos-1985.webp',
  '10-pesos-1987': '/images/numismatica/anos/10-pesos-1987.webp',
  '10-pesos-1988': '/images/numismatica/anos/10-pesos-1988.webp',
  '10-pesos-1990': '/images/numismatica/anos/10-pesos-1990.webp',
  '10-pesos-1993': '/images/numismatica/anos/10-pesos-1993.webp',
  '10-pesos-1994': '/images/numismatica/anos/10-pesos-1994.webp',
  '10-pesos-1995': '/images/numismatica/anos/10-pesos-1995.webp',
  '10-pesos-1996': '/images/numismatica/anos/10-pesos-1996.webp',
  '10-pesos-1997': '/images/numismatica/anos/10-pesos-1997.webp',
  '10-pesos-2003': '/images/numismatica/anos/10-pesos-2003.webp',
  '10-pesos-2017': '/images/numismatica/anos/10-pesos-2017.webp',
  '10-pesos-2023': '/images/numismatica/anos/10-pesos-2023.webp',
  '100-pesos-1981': '/images/numismatica/anos/100-pesos-1981.webp',
  '100-pesos-1984': '/images/numismatica/anos/100-pesos-1984.webp',
  '100-pesos-1985': '/images/numismatica/anos/100-pesos-1985.webp',
  '100-pesos-1991': '/images/numismatica/anos/100-pesos-1991.webp',
  '100-pesos-1992': '/images/numismatica/anos/100-pesos-1992.webp',
  '100-pesos-1995': '/images/numismatica/anos/100-pesos-1995.webp',
  '100-pesos-1999': '/images/numismatica/anos/100-pesos-1999.webp',
  '100-pesos-2000': '/images/numismatica/anos/100-pesos-2000.webp',
  '100-pesos-2004': '/images/numismatica/anos/100-pesos-2004.webp',
  '100-pesos-2005': '/images/numismatica/anos/100-pesos-2005.webp',
  '100-pesos-2006': '/images/numismatica/anos/100-pesos-2006.webp',
  '100-pesos-2011': '/images/numismatica/anos/100-pesos-2011.webp',
  '100-pesos-2016': '/images/numismatica/anos/100-pesos-2016.webp',
  '100-pesos-2021': '/images/numismatica/anos/100-pesos-2021.webp',
  '100-pesos-2025': '/images/numismatica/anos/100-pesos-2025.webp',
  '5-pesos-1976': '/images/numismatica/anos/5-pesos-1976.webp',
  '5-pesos-1980': '/images/numismatica/anos/5-pesos-1980.webp',
  '5-pesos-1981': '/images/numismatica/anos/5-pesos-1981.webp',
  '5-pesos-1982': '/images/numismatica/anos/5-pesos-1982.webp',
  '5-pesos-1985': '/images/numismatica/anos/5-pesos-1985.webp',
  '5-pesos-1987': '/images/numismatica/anos/5-pesos-1987.webp',
  '5-pesos-1990': '/images/numismatica/anos/5-pesos-1990.webp',
  '5-pesos-1991': '/images/numismatica/anos/5-pesos-1991.webp',
  '5-pesos-1994': '/images/numismatica/anos/5-pesos-1994.webp',
  '5-pesos-1996': '/images/numismatica/anos/5-pesos-1996.webp',
  '5-pesos-1998': '/images/numismatica/anos/5-pesos-1998.webp',
  '5-pesos-1999': '/images/numismatica/anos/5-pesos-1999.webp',
  '5-pesos-2002': '/images/numismatica/anos/5-pesos-2002.webp',
  '5-pesos-2004': '/images/numismatica/anos/5-pesos-2004.webp',
  '5-pesos-2005': '/images/numismatica/anos/5-pesos-2005.webp',
  '5-pesos-2007': '/images/numismatica/anos/5-pesos-2007.webp',
  '5-pesos-2013': '/images/numismatica/anos/5-pesos-2013.webp',
  '5-pesos-2015': '/images/numismatica/anos/5-pesos-2015.webp',
  '50-pesos-1981': '/images/numismatica/anos/50-pesos-1981.webp',
  '50-pesos-1987': '/images/numismatica/anos/50-pesos-1987.webp',
  '50-pesos-1988': '/images/numismatica/anos/50-pesos-1988.webp',
  '50-pesos-1993': '/images/numismatica/anos/50-pesos-1993.webp',
  '50-pesos-1994': '/images/numismatica/anos/50-pesos-1994.webp',
  '50-pesos-1995': '/images/numismatica/anos/50-pesos-1995.webp',
  '50-pesos-1998': '/images/numismatica/anos/50-pesos-1998.webp',
  '50-pesos-2000': '/images/numismatica/anos/50-pesos-2000.webp',
  '50-pesos-2001': '/images/numismatica/anos/50-pesos-2001.webp',
  '50-pesos-2002': '/images/numismatica/anos/50-pesos-2002.webp',
  '50-pesos-2007': '/images/numismatica/anos/50-pesos-2007.webp',
  '50-pesos-2008': '/images/numismatica/anos/50-pesos-2008.webp',
  '50-pesos-2011': '/images/numismatica/anos/50-pesos-2011.webp',
  '50-pesos-2012': '/images/numismatica/anos/50-pesos-2012.webp',
  '50-pesos-2013': '/images/numismatica/anos/50-pesos-2013.webp',
  '50-pesos-2017': '/images/numismatica/anos/50-pesos-2017.webp',
  '50-pesos-2023': '/images/numismatica/anos/50-pesos-2023.webp',
  '500-pesos-2002': '/images/numismatica/anos/500-pesos-2002.webp',
  '500-pesos-2008': '/images/numismatica/anos/500-pesos-2008.webp',
  '500-pesos-2021': '/images/numismatica/anos/500-pesos-2021.webp',
};

/**
 * Dimensiones nativas de cada fotografía por año conservada tras la auditoría.
 * Se usan para fijar width/height reales (CLS) y no ampliar originales pequeños.
 */
export const yearPhotoDimensions: Record<string, { width: number; height: number }> = {
  '1-peso-1976': { width: 500, height: 468 },
  '1-peso-1977': { width: 600, height: 577 },
  '1-peso-1978': { width: 481, height: 500 },
  '1-peso-1979': { width: 560, height: 560 },
  '1-peso-1985': { width: 496, height: 500 },
  '1-peso-1987': { width: 500, height: 375 },
  '1-peso-1992': { width: 331, height: 332 },
  '1-peso-1994': { width: 500, height: 375 },
  '1-peso-1996': { width: 748, height: 760 },
  '1-peso-1999': { width: 331, height: 319 },
  '1-peso-2004': { width: 738, height: 760 },
  '1-peso-2009': { width: 760, height: 745 },
  '1-peso-2012': { width: 760, height: 760 },
  '1-peso-2015': { width: 760, height: 760 },
  '10-pesos-1977': { width: 360, height: 360 },
  '10-pesos-1979': { width: 500, height: 500 },
  '10-pesos-1980': { width: 500, height: 491 },
  '10-pesos-1981': { width: 500, height: 494 },
  '10-pesos-1985': { width: 500, height: 485 },
  '10-pesos-1987': { width: 743, height: 760 },
  '10-pesos-1988': { width: 500, height: 490 },
  '10-pesos-1990': { width: 500, height: 498 },
  '10-pesos-1993': { width: 500, height: 500 },
  '10-pesos-1994': { width: 500, height: 375 },
  '10-pesos-1995': { width: 500, height: 500 },
  '10-pesos-1996': { width: 500, height: 492 },
  '10-pesos-1997': { width: 760, height: 760 },
  '10-pesos-2003': { width: 712, height: 723 },
  '10-pesos-2017': { width: 733, height: 760 },
  '10-pesos-2023': { width: 497, height: 500 },
  '100-pesos-1981': { width: 640, height: 640 },
  '100-pesos-1984': { width: 500, height: 494 },
  '100-pesos-1985': { width: 500, height: 486 },
  '100-pesos-1991': { width: 707, height: 760 },
  '100-pesos-1992': { width: 500, height: 478 },
  '100-pesos-1995': { width: 760, height: 704 },
  '100-pesos-1999': { width: 500, height: 485 },
  '100-pesos-2000': { width: 760, height: 747 },
  '100-pesos-2004': { width: 500, height: 475 },
  '100-pesos-2005': { width: 600, height: 583 },
  '100-pesos-2006': { width: 359, height: 500 },
  '100-pesos-2011': { width: 760, height: 760 },
  '100-pesos-2016': { width: 760, height: 709 },
  '100-pesos-2021': { width: 748, height: 760 },
  '100-pesos-2025': { width: 500, height: 499 },
  '5-pesos-1976': { width: 500, height: 499 },
  '5-pesos-1980': { width: 500, height: 497 },
  '5-pesos-1981': { width: 500, height: 450 },
  '5-pesos-1982': { width: 500, height: 375 },
  '5-pesos-1985': { width: 640, height: 640 },
  '5-pesos-1987': { width: 494, height: 500 },
  '5-pesos-1990': { width: 500, height: 494 },
  '5-pesos-1991': { width: 500, height: 450 },
  '5-pesos-1994': { width: 760, height: 760 },
  '5-pesos-1996': { width: 500, height: 498 },
  '5-pesos-1998': { width: 500, height: 483 },
  '5-pesos-1999': { width: 500, height: 500 },
  '5-pesos-2002': { width: 754, height: 760 },
  '5-pesos-2004': { width: 756, height: 760 },
  '5-pesos-2005': { width: 500, height: 499 },
  '5-pesos-2007': { width: 760, height: 760 },
  '5-pesos-2013': { width: 760, height: 760 },
  '5-pesos-2015': { width: 760, height: 759 },
  '50-pesos-1981': { width: 760, height: 760 },
  '50-pesos-1987': { width: 500, height: 474 },
  '50-pesos-1988': { width: 500, height: 492 },
  '50-pesos-1993': { width: 500, height: 442 },
  '50-pesos-1994': { width: 500, height: 484 },
  '50-pesos-1995': { width: 481, height: 500 },
  '50-pesos-1998': { width: 742, height: 760 },
  '50-pesos-2000': { width: 760, height: 760 },
  '50-pesos-2001': { width: 500, height: 477 },
  '50-pesos-2002': { width: 500, height: 496 },
  '50-pesos-2007': { width: 490, height: 500 },
  '50-pesos-2008': { width: 375, height: 500 },
  '50-pesos-2011': { width: 494, height: 500 },
  '50-pesos-2012': { width: 589, height: 745 },
  '50-pesos-2013': { width: 375, height: 500 },
  '50-pesos-2017': { width: 736, height: 760 },
  '50-pesos-2023': { width: 500, height: 444 },
  '500-pesos-2002': { width: 500, height: 498 },
  '500-pesos-2008': { width: 760, height: 731 },
  '500-pesos-2021': { width: 471, height: 500 },
};

export const yearPhotoSources: Record<string, string> = {
  '1-peso-1976': 'https://www.mercadolibre.cl/moneda-1-peso-chile-1976/up/MLCU121071072',
  '1-peso-1977': 'https://monedasdemexicoyelmundo.blogspot.com/2015/01/chile-1-peso-de-1977.html',
  '1-peso-1978': 'https://www.mercadolibre.cl/moneda-1-peso-chile-1978/up/MLCU121067798',
  '1-peso-1979': 'https://listado.mercadolibre.cl/moneda-1-peso-chile-1979-monedas-numismatica',
  '1-peso-1985': 'https://www.mercadolibre.com.ar/moneda-de-chile-1-peso--ano-1985--estado-usada/up/MLAU255276938',
  '1-peso-1987': 'https://articulo.mercadolibre.cl/MLC-1044382116-moneda-chile-1-peso-1987-unc-x1138-_JM',
  '1-peso-1992': 'https://www.mercadolibre.cl/moneda-chile-1-peso--bronce-1992-x403x421x991/up/MLCU114879985',
  '1-peso-1994': 'https://www.mercadolibre.com.ar/moneda-chile-1-peso-1994-ohiggins-boedo-capital/up/MLAU168272973',
  '1-peso-1996': 'https://www.allnumis.com/coins-catalog/chile/1975-2015-1-peso/1-peso-1996-39129',
  '1-peso-1999': 'https://www.njuskalo.hr/numizmatika-kovanice/chile-1-peso-1999-oglas-39834752',
  '1-peso-2004': 'https://www.allnumis.com/coins-catalog/chile/1975-2015-1-peso/1-peso-2004-40831',
  '1-peso-2009': 'https://www.allnumis.com/coins-catalog/chile/1975-2015-1-peso/1-peso-2009-40533',
  '1-peso-2012': 'https://hobbycorner.in/products/1-peso-2012-chile',
  '1-peso-2015': 'https://catalogonumismatica-chile.blogspot.com/2018/08/chile-km-231-1-pesos-2015-v1.html',
  '10-pesos-1977': 'https://articulo.mercadolibre.cl/MLC-1639910484-moneda-chile-10-pesos-1977x1047-_JM',
  '10-pesos-1979': 'https://articulo.mercadolibre.cl/MLC-3012937036-moneda-chile-10-pesos-1979-niquel-35-_JM',
  '10-pesos-1980': 'https://www.mercadolibre.cl/moneda-chilena-de-10-pesos-ano-1980/up/MLCU3068289975',
  '10-pesos-1981': 'https://www.mercadolibre.cl/moneda-de-10-pesos-1981-chile/up/MLCU3725237242',
  '10-pesos-1985': 'https://articulo.mercadolibre.cl/MLC-2813851088-moneda-chile-10-pesos-1985-_JM',
  '10-pesos-1987': 'https://www.allnumis.com/coins-catalog/chile/1976-2017-10-pesos/10-pesos-1987-43721',
  '10-pesos-1988': 'https://articulo.mercadolibre.cl/MLC-963788486-moneda-10-pesos-chile-1988-angel-_JM',
  '10-pesos-1990': 'https://articulo.mercadolibre.cl/MLC-2897608532-moneda-chilena-de-10-pesos-ano-1990-variante-borde-delgado-_JM',
  '10-pesos-1993': 'https://www.numismaticarosario.com.ar/MLA-1376355125-chile-10-pesos-ano-1993-bronce-km-228-_JM',
  '10-pesos-1994': 'https://articulo.mercadolibre.cl/MLC-1378388461-moneda-10-pesos-chile-1994-_JM',
  '10-pesos-1995': 'https://www.mercadolibre.com.uy/chile-10-pesos-1995-antigua-moneda-coleccion-numismatica/up/MLUU2446383272',
  '10-pesos-1996': 'https://www.mercadolibre.cl/moneda-10-pesos-chile-1996--error-clipet/up/MLCU117926264',
  '10-pesos-1997': 'https://catalogonumismatica-chile.blogspot.com/2018/06/chile-km-2282-10-pesos-1997.html',
  '10-pesos-2003': 'https://www.allnumis.ro/catalog-monede/chile/emisiunea-1976-2017-10-pesos/10-pesos-2003-26916',
  '10-pesos-2017': 'https://www.allnumis.com/coins-catalog/chile/republic-2011-2020/10-pesos-2017-48812',
  '10-pesos-2023': 'https://www.numismaticarosario.com.ar/MLA-1850922794-chile-10-pesos-ano-2023-bronce-km-228-_JM',
  '100-pesos-1981': 'https://listado.mercadolibre.cl/chile-moneda-de-100-pesos-1981',
  '100-pesos-1984': 'https://articulo.mercadolibre.cl/MLC-2063414920-moneda-100-pesos-chile-1984-unc-coleccion-nueva-_JM',
  '100-pesos-1985': 'https://www.mercadolibre.cl/moneda-chilena-100-pesos-grande-ano-1985/up/MLCU104174220',
  '100-pesos-1991': 'https://www.allnumis.com/coins-catalog/chile/republic-1981-1990/100-pesos-1991-40532',
  '100-pesos-1992': 'https://www.mercadolibre.cl/moneda-chilena-100-pesos-grande-ano-1992/up/MLCU87963249',
  '100-pesos-1995': 'https://www.allnumis.ro/catalog-monede/chile/republica-1981-1990/100-pesos-1995-36480',
  '100-pesos-1999': 'https://www.mercadolibre.cl/moneda-chilena-100-pesos-grande-ano-1999/up/MLCU104052944',
  '100-pesos-2000': 'https://www.allnumis.com/coins-catalog/chile/republic-1981-1990/100-pesos-2000-39294',
  '100-pesos-2004': 'https://www.mercadolibre.cl/moneda-chilena-100-pesos-ano-2004-grw/up/MLCU2299181112',
  '100-pesos-2005': 'https://monedasdemexicoyelmundo.blogspot.com/2013/08/chile-100-pesos-del-2005-mapuche.html',
  '100-pesos-2006': 'https://www.mercadolibre.cl/moneda-100-pesos-2006-chile-error-de-acunacion-rara/up/MLCU94850672',
  '100-pesos-2011': 'https://www.todocoleccion.net/monedas-antiguas-america/768907-moneda-chile-100-pesos-2011-santiago-ebc-bimetalico-km-236~x380311569',
  '100-pesos-2016': 'https://catalogonumismatica-chile.blogspot.com/2018/06/chile-km-236-100-pesos-2016.html',
  '100-pesos-2021': 'https://www.allnumis.com/coins-catalog/chile/republic-2001-2010/100-pesos-2021-48352',
  '100-pesos-2025': 'https://www.mercadolibre.cl/moneda-chilena-de-100-pesos-ano-2025-unc/up/MLCU3355552720',
  '5-pesos-1976': 'https://articulo.mercadolibre.cl/MLC-1583289973-moneda-chile-5-pesos-1976-ano-escaso-1419-_JM',
  '5-pesos-1980': 'https://articulo.mercadolibre.cl/MLC-2502107836-moneda-chile-5-pesos-1980-1172-_JM',
  '5-pesos-1981': 'https://articulo.mercadolibre.cl/MLC-1504432847-moneda-chilena-5-pesos-libertad-1981-grw-_JM',
  '5-pesos-1982': 'https://articulo.mercadolibre.cl/MLC-922058584-moneda-chile-5-pesos-1982-_JM',
  '5-pesos-1985': 'https://listado.mercadolibre.cl/moneda-5-pesos-1985-numismatica',
  '5-pesos-1987': 'https://articulo.mercadolibre.cl/MLC-2549627200-moneda-chilena-5-pesos-libertad-ano-1987-grw-_JM',
  '5-pesos-1990': 'https://articulo.mercadolibre.cl/MLC-1547752379-moneda-chilena-de-5-pesos-ano-1990-_JM',
  '5-pesos-1991': 'https://articulo.mercadolibre.cl/MLC-2813289534-moneda-chilena-5-pesos-1991-grw-_JM',
  '5-pesos-1994': 'https://catalogonumismatica-chile.blogspot.com/2018/08/chile-km-232-5-pesos-1994.html',
  '5-pesos-1996': 'https://www.mercadolibre.com.ar/chile-5-pesos-1996-sin-circular-km-232/up/MLAU216238803',
  '5-pesos-1998': 'https://www.mercadolibre.com.mx/moneda-de-5-pesos-republica-de-chile-1998-sin-circular/up/MLMU890753544',
  '5-pesos-1999': 'https://www.mercadolibre.com.uy/chile-5-pesos-1999-antigua-moneda-coleccion-numismatica/up/MLUU2446383268',
  '5-pesos-2002': 'https://www.allnumis.com/coins-catalog/chile/1976-2015-issue-5-pesos/5-pesos-2002-so-39269',
  '5-pesos-2004': 'https://catalogonumismatica-chile.blogspot.com/2018/08/chile-km-232-5-pesos-2004-v2.html',
  '5-pesos-2005': 'https://www.mercadolibre.com.ar/chile-5-pesos-2005-sin-circular-km-232/up/MLAU214466035',
  '5-pesos-2007': 'https://catalogonumismatica-chile.blogspot.com/2018/08/chile-km-232-5-pesos-2007-v2.html',
  '5-pesos-2013': 'https://www.todocoleccion.net/monedas-antiguas-america/928770-moneda-chile-5-pesos-2013~x351101919',
  '5-pesos-2015': 'https://catalogonumismatica-chile.blogspot.com/2018/08/chile-km-232-5-pesos-2015-v2.html',
  '50-pesos-1981': 'https://www.mercadolibre.cl/moneda-50-pesos-chile-1981-unc-nueva/p/MLC2048144070',
  '50-pesos-1987': 'https://articulo.mercadolibre.cl/MLC-588000842-moneda-chilena-50-pesos-ano-1987-grw-_JM',
  '50-pesos-1988': 'https://articulo.mercadolibre.cl/MLC-1564100939-moneda-chilena-de-50-pesos-ano-1988-baja-acunacion-_JM',
  '50-pesos-1993': 'https://www.mercadolibre.cl/moneda-chile-50-pesos-1993/up/MLCU3081835752',
  '50-pesos-1994': 'https://www.mercadolibre.cl/moneda-chilena-50-pesos-ano-1994-grw/up/MLCU790872376',
  '50-pesos-1995': 'https://articulo.mercadolibre.cl/MLC-2682721486-moneda-chilena-50-pesos-ano-1995-grw-_JM',
  '50-pesos-1998': 'https://catalogonumismatica-chile.blogspot.com/2018/07/chile-km-2192-50-pesos-1998.html',
  '50-pesos-2000': 'https://numismaticavirtual.com.br/moedas-estrangeiras/50-pesos-2000-mbc-chile',
  '50-pesos-2001': 'https://articulo.mercadolibre.cl/MLC-564212953-moneda-chilena-50-pesos-2001-grw-_JM',
  '50-pesos-2002': 'https://articulo.mercadolibre.cl/MLC-562648130-moneda-chilena-50-pesos-2002-grw-_JM',
  '50-pesos-2007': 'https://produto.mercadolivre.com.br/MLB-5325984086-moeda-50-pesos-chile-2007-original-mbc-_JM',
  '50-pesos-2008': 'https://articulo.mercadolibre.cl/MLC-1663697472-moneda-chile-50-pesos-ano-2008-error-de-acunacion-chiie-_JM',
  '50-pesos-2011': 'https://www.mercadolibre.cl/moneda-50-pesos-2011-chile-casi-unc-1281/up/MLCU77077219',
  '50-pesos-2012': 'https://numismaticarepublica.com/produto/50-pesos-2012-chile/',
  '50-pesos-2013': 'https://articulo.mercadolibre.cl/MLC-489812075-moneda-chile-50-pesos-2013-unc-x1086-x1085-_JM',
  '50-pesos-2017': 'https://www.allnumis.com/coins-catalog/chile/1981-2017-issue-50-pesos/50-pesos-2017-48388',
  '50-pesos-2023': 'https://www.mercadolibre.cl/moneda-chile-50-pesos-2023/up/MLCU3734261601',
  '500-pesos-2002': 'https://www.mercadolivre.com.br/moeda-500-pesos-de-2002-origem-chile-km235/up/MLBU2932539272',
  '500-pesos-2008': 'https://catalogonumismatica-chile.blogspot.com/2018/06/chile-km-235-500-pesos-2008-v1.html',
  '500-pesos-2021': 'https://articulo.mercadolibre.com.co/MCO-1156931845-moneda-chile-500-pesos-2021-bimetalica-cardenal-raul-silva-_JM',
};

export interface ErrorPhoto {
  /** Ruta base sin extensión en /images/numismatica/errores/ (AVIF + WebP). */
  src: string;
  alt: string;
  caption: string;
  credit: string;
  license: string;
  sourcePage: string;
  /** Foto de una moneda extranjera para ilustrar el tipo de error. */
  illustrative?: boolean;
}

export interface ErrorSource {
  label: string;
  url: string;
}

export interface ErrorEntry {
  anchor: string;
  kind: 'acuñación' | 'no-es-error';
  title: string;
  denomination: string;
  detail: string;
  collectible: string;
  /** Caso documentado específicamente en Chile (insignia en la ficha). */
  chileCase?: boolean;
  /** Foto principal mediante CoinPhoto (asset de tipo existente, p. ej. CHIIE). */
  coinPhoto?: { slug: string; alt: string; caption: string };
  /** Fotos en /images/numismatica/errores/<slug>.{avif,webp}. */
  photos?: ErrorPhoto[];
  /** Fuentes periodísticas o de catálogo del caso. */
  sources?: ErrorSource[];
}

// Dimensiones nativas de las fotos de errores (para width/height y evitar CLS).
export const errorPhotoDimensions: Record<string, { width: number; height: number }> = {
  'brockage-ejemplo-eduardoiii': { width: 800, height: 465 },
  'canto-ejemplo-broadstrike': { width: 596, height: 269 },
  'ceca-1878-doble': { width: 640, height: 480 },
  'ceca-1892-detalle': { width: 640, height: 480 },
  'ceca-1892': { width: 640, height: 480 },
  'cospel-ejemplo-partido': { width: 716, height: 384 },
  'cospel-equivocado-ejemplo-india': { width: 1200, height: 860 },
  'cospel-recortado-1934': { width: 640, height: 480 },
  'cuno-roto-ejemplo-rusia': { width: 1200, height: 631 },
  'descentrado-ejemplo-eeuu': { width: 570, height: 537 },
  'die-cap-ejemplo': { width: 477, height: 350 },
  'doble-acunacion-ejemplo-flipover': { width: 498, height: 289 },
  'doble-cuno-1951-ddo': { width: 640, height: 480 },
  'doble-cuno-1958-ddo': { width: 640, height: 480 },
  'doble-cuno-1958-ddr': { width: 640, height: 480 },
  'huevo-frito-ejemplo-euro': { width: 800, height: 754 },
  'mula-ejemplo-obv': { width: 600, height: 597 },
  'mula-ejemplo-rev': { width: 600, height: 585 },
};

export const coinErrors: ErrorEntry[] = [
  // ─── Casos documentados con fotografía ────────────────────────────────────
  {
    anchor: 'chiie',
    kind: 'acuñación',
    chileCase: true,
    title: 'La leyenda “CHIIE” en la moneda de $50 (2008)',
    denomination: '$50 de 2008 (y emisiones de 2009 con la misma variedad de cuño)',
    detail: 'Parte de la producción de $50 de 2008 salió con la leyenda “REPÚBLICA DE CHIIE” en lugar de “REPÚBLICA DE CHILE” en el anverso. Es el error tipográfico chileno más conocido: fue descubierto en febrero de 2010 en ejemplares en circulación y tuvo amplia cobertura de prensa. El catálogo de referencia le asigna valores muy superiores a los de la moneda normal del mismo año.',
    collectible: 'Es la variedad con mayor demanda del catálogo moderno. Antes de pagar por una, verifica que la segunda “I” sea realmente una I mayúscula de cuño y no un golpe o desgaste: la diferencia está en que la leyenda completa se lee “REPÚBLICA DE CHIIE”.',
    coinPhoto: {
      slug: '6853-50-pesos-error-chiie',
      alt: 'Moneda chilena de $50 de 2008 con la leyenda CHIIE en el anverso, anverso y reverso',
      caption: 'Ejemplo documentado (2008): el anverso dice «CHIIE» en lugar de «CHILE». Foto: World Coins Catalog.',
    },
    sources: [
      { label: 'World Coins Catalog — ficha de la variedad', url: 'https://www.worldcoinscatalog.com/chile/6853-50-pesos-error-chiie' },
      { label: 'BioBioChile (2022)', url: 'https://www.biobiochile.cl/noticias/sociedad/curiosidades/2022/12/05/de-10-50-o-500-que-otras-monedas-con-errores-son-valiosas-en-chile-y-donde-se-pueden-vender.shtml' },
    ],
  },
  {
    anchor: 'doble-cuno',
    kind: 'acuñación',
    chileCase: true,
    title: 'Doble cuño (DDO / DDR): la matriz se grabó dos veces',
    denomination: 'Cualquier denominación; documentado en monedas chilenas de 1928, 1951 y 1958',
    detail: 'No es una moneda golpeada dos veces: es un cuño fabricado con dos impresiones ligeramente desplazadas. Todas las piezas salidas de ese cuño muestran la misma duplicación en letras, fecha o relieves (DDO si está en el anverso, DDR si está en el reverso). Se reconoce por el contorno «fantasma» nítido y paralelo en los bordes de las letras, no por una sombra difusa.',
    collectible: 'Solo tiene mercado si la duplicación es clara y verificable en una pieza sin circular o poco circulada. El llamado machine doubling (rebote del troquel) imita el efecto pero no es un doble cuño real y vale poco.',
    photos: [
      {
        src: '/images/numismatica/errores/doble-cuno-1951-ddo',
        alt: 'Acercamiento a la leyenda CHILE duplicada en el anverso de un peso chileno de 1951',
        caption: '1 peso de 1951: doble cuño en el anverso (DDO) sobre la leyenda «CHILE».',
        credit: 'Jespinos, vía Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Un_Peso_1951_Chile_DDO_otra.jpg',
      },
      {
        src: '/images/numismatica/errores/doble-cuno-1958-ddo',
        alt: 'Nombre BERNARDO O’HIGGINS con duplicación en el anverso de un peso chileno de 1958',
        caption: '1 peso de 1958: doble cuño en el anverso (DDO) en el nombre de O’Higgins.',
        credit: 'Jespinos, vía Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Un_Peso_1958_Chile_DDO.jpg',
      },
      {
        src: '/images/numismatica/errores/doble-cuno-1958-ddr',
        alt: 'Reverso de un peso chileno de 1958 con las leyendas UN PESO y la fecha duplicadas',
        caption: '1 peso de 1958: doble cuño en el reverso (DDR) en «UN PESO» y la fecha.',
        credit: 'Jespinos, vía Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Doubled_Die_Reverse_on_1958_Chile_1_Peso_coin.jpg',
      },
    ],
  },
  {
    anchor: 'cospel-recortado',
    kind: 'acuñación',
    chileCase: true,
    title: 'Cospel recortado o “mordida” (clipped planchet)',
    denomination: '$100 bimetálica (caso reportado en 2026); documentado en monedas chilenas desde 1934',
    detail: 'El disco metálico en blanco (cospel) se corta con un tajo recto o curvo antes de acuñarse, por un fallo de la troqueladora o porque un recorte se superpone con otro. La moneda resultante muestra un segmento recto en el borde, sin canto estriado en esa zona, y el diseño puede quedar incompleto. En bimetálicas como el $100, el corte afecta al anillo y al núcleo.',
    collectible: 'Cuanto más visible sea el recorte y mejor el estado, más interés despierta. Cuidado con las “mordidas” hechas con limas o cizalla: dejan marcas de herramienta y no son errores de fábrica.',
    photos: [
      {
        src: '/images/numismatica/errores/cospel-recortado-1934',
        alt: 'Moneda chilena de 10 centavos de 1934 con un segmento recto recortado en el borde superior',
        caption: '10 centavos de 1934: el borde superior quedó cortado antes de la acuñación.',
        credit: 'Jespinos, vía Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Chile_10_Centavos_1934_clip.jpg',
      },
    ],
    sources: [
      { label: 'Meganoticias (2026)', url: 'https://www.meganoticias.cl/nacional/525588-la-moneda-de-100-que-puede-valer-100-veces-su-valor-error-mordida-26-06-2026.html' },
    ],
  },
  {
    anchor: 'marca-ceca',
    kind: 'acuñación',
    chileCase: true,
    title: 'Error en la marca de ceca o ceca duplicada',
    denomination: '20 centavos de 1878 y 1892 (Casa de Moneda de Santiago)',
    detail: 'La marca de ceca —la «S» de Santiago— se grabó dos veces o quedó mal formada en el cuño. En el 20 centavos de 1878 aparece duplicada; en el de 1892 se ve alterada respecto de la pieza normal. Es un error de cuño de época, no un daño posterior: la marca forma parte del relieve acuñado.',
    collectible: 'Interesa a coleccionistas de moneda antigua chilena que comparan cuños y marcas de ceca. En piezas de baja conservación el error pierde protagonismo; conviene documentarlo con macro y compararlo con un ejemplar normal del mismo año.',
    photos: [
      {
        src: '/images/numismatica/errores/ceca-1878-doble',
        alt: 'Acercamiento a la marca de ceca S duplicada en un 20 centavos chileno de 1878',
        caption: '20 centavos de 1878: marca de ceca «S» duplicada.',
        credit: 'Jespinos, vía Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Chile_20_Cents_1878_ceca_error.jpg',
      },
      {
        src: '/images/numismatica/errores/ceca-1892',
        alt: 'Anverso de un 20 centavos chileno de 1892 con el escudo nacional y la marca de ceca',
        caption: '20 centavos de 1892: aspecto general de la pieza.',
        credit: 'Jespinos, vía Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:20_Centavos_1892_ceca_error.jpg',
      },
      {
        src: '/images/numismatica/errores/ceca-1892-detalle',
        alt: 'Detalle de la marca de ceca alterada en un 20 centavos chileno de 1892',
        caption: '20 centavos de 1892: detalle de la marca de ceca con error.',
        credit: 'Jespinos, vía Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Chile_20_Cents_1892_mint_mark_error.jpg',
      },
    ],
  },

  // ─── Otros casos documentados en Chile ────────────────────────────────────
  {
    anchor: 'leyenda-100-2006',
    kind: 'acuñación',
    chileCase: true,
    title: 'Leyenda deformada: el $100 de 2006 y el «República de Chiif»',
    denomination: '$100 de 2006',
    detail: 'Piezas del $100 de 2006 circularon con la leyenda «REPÚBLICA DE CHILE» deformada por una impresión deficiente: en la prensa se popularizó como «República de Chiif». No es una tipografía oficial distinta, sino un defecto de acuñación o de cuño obstruido que afecta las letras finales. Antes de pagar sobreprecio, confirma con lupa y compara con un ejemplar normal del mismo año.',
    collectible: 'Hay demanda mediática, pero el precio depende de que el defecto sea nítido, esté en buen estado y sea auténtico. Una letra mordida por golpe o desgaste no vale lo mismo.',
    sources: [
      { label: 'AS Chile (2022)', url: 'https://chile.as.com/actualidad/asi-es-la-moneda-100-pesos-falla-y-que-hoy-puede-venderse-hasta-en-1500000-pesos-n/' },
    ],
  },
  {
    anchor: 'descentrado',
    kind: 'acuñación',
    chileCase: true,
    title: 'Descentrado (off-center)',
    denomination: '$10 de 1981–1982 («Ángel de la Libertad»), caso documentado en Chile; cualquier denominación',
    detail: 'La moneda se acuña desplazada respecto del cospel, de modo que una parte del diseño queda fuera y aparece borde liso donde debería haber canto. En Chile se documentó el caso de los $10 de 1981–1982 con el Ángel de la Libertad descentrado; los ejemplares anteriores a 1990 son escasos frente a los posteriores a 2000. Si el desplazamiento es leve, muchas piezas circuladas parecen descentradas solo por desgaste.',
    collectible: 'Solo interesa en descentrados francos (con pérdida visible del diseño) y en buen estado. Los descentrados chilenos de los años 80 tienen más demanda que los más recientes, aunque el precio mediático no es una tasación.',
    sources: [
      { label: 'ADN Radio (2026)', url: 'https://www.adnradio.cl/2026/06/03/se-puede-vender-en-mas-de-100-mil-asi-es-la-extrana-moneda-chilena-de-10-pesos-con-error-de-acunacion/' },
    ],
    photos: [
      {
        src: '/images/numismatica/errores/descentrado-ejemplo-eeuu',
        alt: 'Cuatro centavos de Estados Unidos acuñados fuera de centro con distintos grados de desplazamiento',
        caption: 'Cuatro centavos de EE. UU. acuñados fuera de centro; el desplazamiento varía en cada pieza.',
        credit: 'Doug coins, vía Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:4_clipped_off_center_error_cents.jpg',
        illustrative: true,
      },
    ],
  },
  {
    anchor: 'descentrado-anillo',
    kind: 'acuñación',
    chileCase: true,
    title: 'Núcleo descentrado en moneda bimetálica',
    denomination: '$100 bimetálicos (caso reportado en Chile); también $500',
    detail: 'En una moneda bimetálica, el disco interior y el anillo exterior deben quedar concéntricos. Si el núcleo se acuña desplazado, un lado del anillo queda más grueso y el otro más delgado, y el centro sobresale respecto de la circunferencia. Es un defecto de ensamblaje o acuñación, no un desgaste.',
    collectible: 'Se busca cuando el desplazamiento es evidente y la pieza está sin circular; desplazamientos mínimos son tolerancia de fabricación. En $100 el caso fue difundido por prensa en 2023.',
    sources: [
      { label: 'Meganoticias (2023)', url: 'https://www.meganoticias.cl/nacional/419088-monedas-con-fallas-chile-500-100-50-10-pdp-10-07-2023.html' },
    ],
  },
  {
    anchor: 'huevo-frito',
    kind: 'acuñación',
    chileCase: true,
    title: '«Huevo frito»: núcleo y anillo comprimidos',
    denomination: '$100 y $500 bimetálicos (caso reportado en Chile)',
    detail: 'Error típico de acuñación bimetálica: el metal del núcleo se desborda sobre el anillo en una cara y el anillo se comprime sobre el núcleo en la otra, dejando un borde irregular que recuerda a un huevo frito. Se documentó en prensa chilena para $100 y $500, y en subastas aparece un $500 de 2008 descrito como «cospel deformado (huevo frito)».',
    collectible: 'Atrae por lo espectacular del defecto; el valor depende del grado de deformación, la conservación y la demanda. No confundir con un golpe que aplasta un solo lado.',
    sources: [
      { label: 'Meganoticias (2023)', url: 'https://www.meganoticias.cl/nacional/419088-monedas-con-fallas-chile-500-100-50-10-pdp-10-07-2023.html' },
      { label: 'Al Sur del Mundo Subastas — lote 500 pesos 2008', url: 'https://auction.alsurdelmundosubastas.com/lots/view/5-23OZ26/chile-santiago-500-pesos-2008-error-cospel-deformado-huevo-frito' },
    ],
    photos: [
      {
        src: '/images/numismatica/errores/huevo-frito-ejemplo-euro',
        alt: 'Moneda bimetálica de 1 euro con el núcleo interior desplazado respecto del anillo',
        caption: 'Moneda de 1 euro con el núcleo desplazado, el error conocido como «Spiegelei» («huevo frito»).',
        credit: 'Florian Furtner, vía Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Fehlpr%C3%A4gung_%22Spiegelei%22.jpg',
        illustrative: true,
      },
    ],
  },
  {
    anchor: 'cospel-equivocado',
    kind: 'acuñación',
    chileCase: true,
    title: 'Acuñada sobre cospel equivocado (wrong planchet)',
    denomination: '$500 bimetálica acuñada en un solo metal (caso reportado en Chile); cualquier denominación',
    detail: 'El diseño se acuña sobre un disco de denominación, tamaño o metal que no corresponde. En Chile se han reportado ejemplares de $500 acuñados en bronce, latón o níquel en vez de la pieza bimetálica, además de piezas de una sola aleación. El peso y el canto suelen delatar la anomalía.',
    collectible: 'Los errores sobre cospel equivocado son raros y muy buscados, sobre todo si la pieza es evidente a simple vista. Pésala y compárala con un ejemplar normal; las monedas alteradas o bañadas no son errores de ceca.',
    sources: [
      { label: 'Meganoticias (2023)', url: 'https://www.meganoticias.cl/nacional/419088-monedas-con-fallas-chile-500-100-50-10-pdp-10-07-2023.html' },
    ],
    photos: [
      {
        src: '/images/numismatica/errores/cospel-equivocado-ejemplo-india',
        alt: 'Moneda india de 10 rupias acuñada sobre un cospel de una sola aleación en lugar de bimetálica',
        caption: 'Moneda india de 10 rupias acuñada en una sola aleación (níquel-latón) en vez de bimetálica.',
        credit: 'Billjones94, vía Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Reverse_of_a_10_Rupee_coin_of_India_in_off_metal_strike_(a_mint-made_error)_in_full_nickel-brass,_while_the_center_should_be_made_of_nickel-silver_to_make_it_a_bimetallic_coin.jpg',
        illustrative: true,
      },
    ],
  },
  {
    anchor: 'canto',
    kind: 'acuñación',
    chileCase: true,
    title: 'Canto desnivelado o collar parcial',
    denomination: '$10 de 1990 (caso reportado en Chile); cualquier denominación',
    detail: 'Si el collar que contiene el cospel durante la acuñación no encaja bien o está parcialmente ausente, el canto queda liso en una zona, más ancho o con un escalón; también puede producir una moneda expandida (broadstrike). En Chile se ha reportado un $10 de 1990 con un borde delgado en el anverso y más grueso en el reverso.',
    collectible: 'Interesa cuando el desnivel es claro y no se debe a un golpe posterior. Un canto irregular por daño mecánico es mucho más común y no tiene el mismo valor.',
    sources: [
      { label: 'Meganoticias (2023)', url: 'https://www.meganoticias.cl/nacional/419088-monedas-con-fallas-chile-500-100-50-10-pdp-10-07-2023.html' },
    ],
    photos: [
      {
        src: '/images/numismatica/errores/canto-ejemplo-broadstrike',
        alt: 'Dos monedas estadounidenses acuñadas sin collar, con el canto expandido',
        caption: 'Dos monedas de EE. UU. acuñadas sin collar (broadstrike), con el canto expandido.',
        credit: 'economic realist, vía Wikimedia Commons',
        license: 'CC BY-SA 3.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Broad_strike.jpg',
        illustrative: true,
      },
    ],
  },

  // ─── Tipos de error de acuñación (catálogo general) ───────────────────────
  {
    anchor: 'cuno-roto',
    kind: 'acuñación',
    title: 'Cuño roto o deteriorado (die crack, die break, cud)',
    denomination: 'Cualquier denominación; en Chile se ha divulgado el caso del «O’Higgins llorón» ($10 de 2000)',
    detail: 'El cuño se fisura y acuña una línea o protuberancia que «crece» con la impresión. En series grandes se ven grietas progresivas en fechas y letras. En el $10 de 2000 circula el apodo «O’Higgins llorón» para una fisura de cuño que cruza el rostro y parece una lágrima. Se distingue del daño posterior porque la marca tiene relieve metálico coherente con el resto del diseño.',
    collectible: 'Las grietas extensas y las roturas con fragmento desprendido (cud o BIE, blob of error) son buscadas. Las fisuras capilares en ejemplares gastados, no.',
    photos: [
      {
        src: '/images/numismatica/errores/cuno-roto-ejemplo-rusia',
        alt: 'Anverso y reverso de una moneda rusa de 1 rublo con grietas de cuño',
        caption: '1 rublo ruso de 2016 con grietas de cuño visibles en ambas caras.',
        credit: 'DmVlKam, vía Wikimedia Commons',
        license: 'CC BY 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:1_Rouble_%E2%80%94_Die_Crack,_Russia,_2016.jpg',
        illustrative: true,
      },
    ],
  },
  {
    anchor: 'doble-acunacion',
    kind: 'acuñación',
    title: 'Doble acuñación o golpe doble (double strike)',
    denomination: 'Cualquier denominación',
    detail: 'La moneda recibe dos impactos del cuño, con la segunda impresión desplazada o rotada; el segundo golpe puede ser total o parcial. No confundir con el doble cuño real (DDO/DDR), que se produce por una matriz defectuosa y repite el mismo relieve en todas las piezas de ese cuño.',
    collectible: 'Interesa cuando la duplicación es nítida y afecta a la fecha o al personaje. El efecto «sombra» por rebote en máquinas modernas es mucho más común y menos valioso.',
    photos: [
      {
        src: '/images/numismatica/errores/doble-acunacion-ejemplo-flipover',
        alt: 'Moneda estadounidense de un centavo con doble golpe y volteo',
        caption: 'Centavo de EE. UU. con doble acuñación y volteo (flipover).',
        credit: 'economic realist, vía Wikimedia Commons',
        license: 'CC BY-SA 3.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Flipover.jpg',
        illustrative: true,
      },
    ],
  },
  {
    anchor: 'reverso-rotado',
    kind: 'acuñación',
    title: 'Reverso rotado (rotated die)',
    denomination: 'Cualquier denominación',
    detail: 'El reverso queda acuñado girado respecto del anverso (rotaciones de 45°, 90°, 180°). Las monedas chilenas modernas se acuñan con alineación de moneda (el reverso se lee girando la moneda en vertical), así que una rotación clara se nota al voltearla.',
    collectible: 'Rotaciones francas sobre 90° en buen estado tienen mercado. Desviaciones de pocos grados son tolerancia de fabricación.',
  },
  {
    anchor: 'cospel',
    kind: 'acuñación',
    title: 'Cospel fisurado, laminado o partido',
    denomination: 'Cualquier denominación',
    detail: 'Fisuras del disco en blanco, laminaciones (capas de metal que se separan) o un cospel partido antes o durante la acuñación. También puede faltar metal por un borde irregular distinto del recorte limpio del clipped planchet. Son errores raros porque el control de calidad moderno los filtra antes de salir de la casa de moneda.',
    collectible: 'Si aparece una pieza así, no la limpies: su superficie irregular es justamente la evidencia del error. El interés depende de lo visible de la fisura o laminación.',
    photos: [
      {
        src: '/images/numismatica/errores/cospel-ejemplo-partido',
        alt: 'Moneda estadounidense de un centavo de 1963 con el cospel partido',
        caption: 'Centavo de EE. UU. de 1963 con el cospel partido antes de completar la acuñación.',
        credit: 'Patriot62371, vía Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:1963_Lincoln_Cent_Struck_Before_Split_Error.jpg',
        illustrative: true,
      },
    ],
  },
  {
    anchor: 'cuno-obstruido',
    kind: 'acuñación',
    title: 'Cuño obstruido (filled die, grease strike)',
    denomination: 'Cualquier denominación',
    detail: 'Suciedad, grasa o metal adherido rellena una zona del cuño y deja letras o relieves incompletos, borrosos o ausentes en un área localizada y de superficie lisa. Es relativamente frecuente en monedas circuladas y se confunde con desgaste: en el cuño obstruido falta un detalle puntual, mientras el resto de la moneda conserva relieve.',
    collectible: 'Solo despierta interés si la falta es llamativa y la pieza está en buen estado; la mayoría son curiosidades de bajo valor.',
  },
  {
    anchor: 'acuñacion-debil',
    kind: 'acuñación',
    title: 'Acuñación débil o por ajuste de cuño (weak strike)',
    denomination: 'Cualquier denominación',
    detail: 'La presión insuficiente o el ajuste incorrecto de los cuños produce una moneda con relieves bajos en una o ambas caras, a veces con el canto poco marcado. No es desgaste: el metal no llegó a llenar el diseño y el brillo de acuñación puede seguir presente.',
    collectible: 'Los casos extremos son coleccionables; una acuñación débil leve en una pieza común se confunde con desgaste y vale poco.',
  },
  {
    anchor: 'sobre-objeto',
    kind: 'acuñación',
    title: 'Acuñada sobre un objeto o contaminante (struck-through)',
    denomination: 'Cualquier denominación',
    detail: 'Un objeto extraño (alambre, tela, rebaba, suciedad dura) queda entre el cuño y el cospel durante el golpe. Deja una impresión incusa, es decir, hundida en la moneda, con la forma del objeto, o provoca la falta de una parte del diseño. Se distingue de un golpe posterior porque la marca coincide con el proceso de acuñación.',
    collectible: 'Las impresiones claras y reconocibles son apreciadas; las marcas pequeñas e inespecíficas, poco.',
  },
  {
    anchor: 'brockage',
    kind: 'acuñación',
    title: 'Contragolpe (brockage)',
    denomination: 'Cualquier denominación',
    detail: 'Una moneda ya acuñada se queda pegada al cuño y golpea al siguiente cospel, imprimiéndole una imagen invertida y en negativo (incusa) de la cara que quedó adherida. Una de las caras muestra el relieve normal y la otra, un espejo hundido del anverso o reverso.',
    collectible: 'Es un error raro y muy llamativo; cuanto más completo y nítido el espejo, mayor interés. Las imitaciones hechas a mano suelen tener bordes blandos y marcas de herramienta.',
    photos: [
      {
        src: '/images/numismatica/errores/brockage-ejemplo-eduardoiii',
        alt: 'Moneda medieval inglesa de plata con anverso normal y reverso con impresión incusa por contragolpe',
        caption: 'Moneda inglesa de Eduardo III: el reverso muestra la impresión incusa del contragolpe (brockage).',
        credit: 'National Museums Liverpool / Vanessa Oakden, vía Wikimedia Commons',
        license: 'CC BY-SA 2.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Silver_brockage_coin_of_Edward_III,_(1327-1377)._(FindID_281336).jpg',
        illustrative: true,
      },
    ],
  },
  {
    anchor: 'mula',
    kind: 'acuñación',
    title: 'Mula o cuño combinado (mule)',
    denomination: 'Cualquier denominación',
    detail: 'Se combinan un anverso y un reverso que no corresponden al mismo tipo o denominación: por ejemplo, cuños de dos diseños distintos o de dos valores diferentes. No es una variante de diseño ni un error de leyenda, sino un apareamiento incorrecto de cuños.',
    collectible: 'Las mulas auténticas son extremadamente raras y pueden alcanzar valores altos; requieren peritaje porque también existen falsificaciones y alteraciones.',
    photos: [
      {
        src: '/images/numismatica/errores/mula-ejemplo-obv',
        alt: 'Anverso de un halfpenny británico de Eduardo VII con el busto mirando a la derecha',
        caption: 'Halfpenny del Reino Unido: esta cara es un anverso con el busto de Eduardo VII.',
        credit: 'Berlin-George, vía Wikimedia Commons',
        license: 'Public domain',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Great_Britain_dateless_double_Obverse_Mule_Halfpenny_Edward_VII_1902_to_1910,_Error_Coin._Obverse.jpg',
        illustrative: true,
      },
      {
        src: '/images/numismatica/errores/mula-ejemplo-rev',
        alt: 'La otra cara del halfpenny con dos anversos: de nuevo el busto de Eduardo VII',
        caption: 'La otra cara del mismo halfpenny también es un anverso: por eso es una mula.',
        credit: 'Berlin-George, vía Wikimedia Commons',
        license: 'Public domain',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Great_Britain_dateless_double_Obverse_Mule_Halfpenny_Edward_VII_1902_to_1910,_Error_Coin._Reverse.jpg',
        illustrative: true,
      },
    ],
  },
  {
    anchor: 'uniface',
    kind: 'acuñación',
    title: 'Acuñada en una sola cara (uniface)',
    denomination: 'Cualquier denominación',
    detail: 'La moneda recibe el diseño de un solo cuño y la otra cara queda lisa o con una impresión muy débil, normalmente porque dos cospeles se superpusieron o faltó el cuño opuesto. El canto puede verse normal o ligeramente alterado.',
    collectible: 'Es raro y se busca si la cara acuñada está completa y la lisa no es un daño posterior. No confundir con una moneda desgastada o limpiada hasta borrar una cara.',
  },

  // ─── No es error: daño y desgaste ──────────────────────────────────────────
  {
    anchor: 'desgaste',
    kind: 'no-es-error',
    title: '“Plana” o muy gastada: no es un error',
    denomination: 'Cualquier denominación',
    detail: 'La causa más frecuente de consulta: una moneda de bolsillo pierde relieve, brillo y detalle de letras con los años. Que el personaje “se vea borroso” o que la fecha cueste leerse es desgaste normal, no una variedad. Las monedas de $1 y $5 de aluminio se degradan rápido.',
    collectible: 'Una pieza muy circulada conserva como máximo su valor nominal, salvo fechas realmente escasas. Guarda las gastadas solo como referencia de tipos.',
  },
  {
    anchor: 'rebote',
    kind: 'no-es-error',
    title: 'Doble contorno por rebote (machine doubling)',
    denomination: 'Cualquier denominación',
    detail: 'El cuño rebota o se desplaza ligeramente tras el golpe y deja un segundo contorno escalonado o una sombra aplastada en letras y relieves. No es un doble cuño real: carece de la duplicación nítida y paralela de una matriz grabada dos veces, y no se repite de forma idéntica pieza tras pieza.',
    collectible: 'Es común en monedas modernas y tiene poco valor coleccionable. No pagues sobreprecio por una “sombra” en las letras si no se trata de un DDO/DDR verificado.',
  },
  {
    anchor: 'limpieza',
    kind: 'no-es-error',
    title: 'Moneda limpiada o pulida: baja el valor',
    denomination: 'Cualquier denominación',
    detail: 'Fregar con paños, cepillos, ácidos o productos de limpieza arranca el brillo original y deja micro-rayones. Aunque la moneda se vea “más bonita”, para un coleccionista queda dañada de forma permanente.',
    collectible: 'Nunca limpies una moneda que piensas vender o coleccionar. Sostén por el canto, guarda en cápsula o funda y deja la pátina como está.',
  },
  {
    anchor: 'golpes',
    kind: 'no-es-error',
    title: 'Golpes, rayones y marcas de máquinas contadoras',
    denomination: 'Cualquier denominación',
    detail: 'Abolladuras en el canto, rayas de segregadoras y marcados por conteo son daño posterior a la acuñación. En grupos se suelen publicar como “errores”, pero el mercado coleccionable los trata como daño.',
    collectible: 'Un daño visible descuenta valor en cualquier grado. En piezas comunes, lo anula por completo.',
  },
  {
    anchor: 'corrosion',
    kind: 'no-es-error',
    title: 'Corrosión o verdín: daño químico',
    denomination: 'Cualquier denominación',
    detail: 'La humedad, la acidez de los dedos o el contacto con otros metales atacan la superficie y forman costras, picaduras o verdín. Puede “comerse” letras y relieves y parecer una acuñación incompleta, pero es corrosión posterior a la fabricación.',
    collectible: 'La corrosión severa baja mucho el valor. No la raspes ni la limpies con productos abrasivos: se elimina parte del metal y se agrava el daño.',
  },
  {
    anchor: 'patina',
    kind: 'no-es-error',
    title: 'Pátina o tono: no es un error',
    denomination: 'Cualquier denominación',
    detail: 'Con los años el metal desarrolla un tono o pátina por reacción con el ambiente y los materiales que lo rodean. Una pátina estable es parte de la historia de la pieza y puede ser apreciada; no es suciedad ni un defecto de acuñación.',
    collectible: 'Déjala como está. Limpiar para dejar la moneda “brillante” elimina pátina original, deja micro-rayones y suele reducir el valor.',
  },
  {
    anchor: 'falsificacion',
    kind: 'no-es-error',
    title: 'Fundición, copia o imitación: no es un error de ceca',
    denomination: 'Cualquier denominación',
    detail: 'Una pieza fundida o una copia puede mostrar detalles blandos, poros, burbujas, peso incorrecto o un canto mal formado y hacer pensar en una acuñación defectuosa. No salió de la Casa de Moneda: es una falsificación o una imitación, no una variedad valiosa.',
    collectible: 'Antes de comprar una pieza “con error” poco común, compara peso, canto, sonido y relieve con un ejemplar auténtico. La rareza de un supuesto error no compensa el riesgo de pagar por una copia.',
  },
  {
    anchor: 'die-cap',
    kind: 'acuñación',
    title: 'Tapa de cuño (die cap)',
    denomination: 'Cualquier denominación',
    detail: 'Una moneda ya acuñada se adhiere al cuño y actúa como un cuño improvisado: su propio relieve se deforma en forma de cápsula o tapa mientras sigue golpeando cospeles. Las piezas siguientes quedan con una impresión débil y deformada. Es el mismo mecanismo que produce el contragolpe (brockage), pero aquí la moneda adherida se conserva como una «tapa».',
    collectible: 'Es un error poco frecuente y llamativo; las piezas con la tapa conservada o con varios ejemplares del mismo episodio son muy buscadas. No confundir con una moneda abollada o prensada después de acuñada.',
    photos: [
      {
        src: '/images/numismatica/errores/die-cap-ejemplo',
        alt: 'Moneda estadounidense deformada en forma de tapa de cuño (die cap)',
        caption: 'Moneda de EE. UU. convertida en tapa de cuño (die cap) tras quedar adherida al cuño.',
        credit: 'Economicrealist, vía Wikimedia Commons',
        license: 'CC BY-SA 4.0',
        sourcePage: 'https://commons.wikimedia.org/wiki/File:Die_cap.jpg',
        illustrative: true,
      },
    ],
  },
];

export interface ConservationGrade {
  name: string;
  /** Abreviatura enlazada al glosario (si el grado la tiene). */
  abbr?: string;
  /** Ancla del término en /es/numismatica/glosario/. */
  glossaryId?: string;
  short: string;
  description: string;
  effect: string;
}

export const conservationGrades: ConservationGrade[] = [
  {
    name: 'Muy circulada',
    short: 'Gastada',
    description: 'Relieve bajo, leyendas difíciles de leer, brillo desaparecido. Típica de una moneda que vivió años en bolsillos y cajas registradoras.',
    effect: 'En la práctica vale su valor nominal, salvo años realmente escasos. Útil como referencia de tipo, no como pieza de colección.',
  },
  {
    name: 'Circulada común',
    short: 'Circulada',
    description: 'Muestra desgaste uniforme pero conserva el diseño completo. Es el estado normal de la inmensa mayoría de las monedas chilenas modernas.',
    effect: 'El estado típico de venta en grupos: cerca del valor nominal en denominaciones comunes; algo más solo si el año es de baja acuñación.',
  },
  {
    name: 'Excelente',
    abbr: 'XF / EF',
    glossaryId: 'xf',
    short: 'Grado intermedio',
    description: 'Poco desgaste, solo en puntos altos del relieve. Conserva buena parte del brillo original y las letras se leen con claridad.',
    effect: 'Aquí empiezan a notarse las diferencias de precio entre años: la misma moneda puede valer varias veces más que una circulada.',
  },
  {
    name: 'Sin circular',
    abbr: 'UNC / BU',
    glossaryId: 'unc',
    short: 'Grado de referencia',
    description: 'Sin desgaste de circulación, con brillo de acuñación. Puede tener golpes de bolsa mínimos, inevitables en monedas acuñadas por millones.',
    effect: 'El grado de referencia de los catálogos: los valores referenciales de este sitio corresponden a este estado. Una moneda UNC de año escaso es la pieza coleccionable estándar.',
  },
  {
    name: 'Presentaciones y sets',
    abbr: 'Proof',
    glossaryId: 'proof',
    short: 'Sets oficiales',
    description: 'Emisiones en estuches o sets anuales de la Casa de Moneda, pensadas para coleccionistas, con acabados cuidados.',
    effect: 'Se venden como conjunto y su valor depende de la presentación completa. Abrir un set para gastar las monedas destruye ese valor.',
  },
];

export const commonQuestions: [string, string][] = [
  [
    '¿Esta moneda vale algo?',
    'Casi todas las monedas chilenas modernas circuladas valen su valor nominal o poco más. El valor de colección aparece cuando se combina al menos una de estas cosas: año de baja acuñación, variante o error real de acuñación, y buen estado de conservación (sin circular). Revisa la ficha de tu año: ahí ves la acuñación de ese año y el nivel referencial.',
  ],
  [
    '¿Por qué mi moneda se ve “borrosa” o plana?',
    'Es desgaste de circulación, no un error. Las monedas de $1 y $5 de aluminio y bronce de aluminio pierden relieve rápido en el bolsillo. Un error de cuño, en cambio, tiene relieve metálico coherente: no “desaparece” con el uso.',
  ],
  [
    '¿Limpio la moneda antes de venderla?',
    'No. Limpiar con paños, cepillos o químicos deja micro-rayones y elimina el brillo original: el valor baja de forma permanente aunque parezca más bonita. Sostén la moneda por el canto y guárdala en cápsula o funda.',
  ],
  [
    '¿Cuánto vale la moneda de $50 que dice “CHIIE”?',
    'Es la variedad más buscada del catálogo chileno moderno: la leyenda completa del anverso se lee “REPÚBLICA DE CHIIE” en la emisión de 2008. Su valor referencial de catálogo es muy superior al de la moneda normal del mismo año. Verifica que sea la leyenda de cuño y no un daño, y compárala con la ficha de $50 de 2008.',
  ],
  [
    'Las monedas de $1 y $5 ya no se usan, ¿sirven?',
    'Dejaron de emitirse el 1 de noviembre de 2017 (con redondeo en pagos en efectivo), pero conservan curso legal y su valor nominal. En colección interesan solo años de baja acuñación o ejemplares sin circular.',
  ],
  [
    '¿Pueden tasar mi moneda por una foto?',
    'Este sitio no realiza tasaciones individuales ni compra monedas. Los valores publicados son referenciales de catálogo internacional, con fecha, para orientarte. Para una tasación seria hace falta revisar variante, estado real y mercado vigente, idealmente en persona con un comerciante o numismático.',
  ],
];


export interface StaticRouteGroup {
  id: string;
  paths: { es: string; xDefault: string };
}

const staticRouteGroups: StaticRouteGroup[] = [
  { id: 'numismatica-hub', paths: { es: '/es/numismatica/', xDefault: '/es/numismatica/' } },
  { id: 'numismatica-errores', paths: { es: '/es/numismatica/errores/', xDefault: '/es/numismatica/errores/' } },
  { id: 'numismatica-conservacion', paths: { es: '/es/numismatica/conservacion/', xDefault: '/es/numismatica/conservacion/' } },
  { id: 'numismatica-identificar', paths: { es: '/es/numismatica/identificar/', xDefault: '/es/numismatica/identificar/' } },
  { id: 'numismatica-metodologia', paths: { es: '/es/numismatica/metodologia/', xDefault: '/es/numismatica/metodologia/' } },
  { id: 'numismatica-glosario', paths: { es: '/es/numismatica/glosario/', xDefault: '/es/numismatica/glosario/' } },
  ...denominations.map((d) => ({
    id: `numismatica:${d.slug}`,
    paths: { es: `/es/numismatica/${d.slug}/`, xDefault: `/es/numismatica/${d.slug}/` },
  })),
];

/** Grupos de rutas de toda la sección (estáticos + una ficha por año/denominación). */
export const numismaticaRouteGroups: StaticRouteGroup[] = [
  ...staticRouteGroups,
  ...coinYearEntries().map((e) => ({
    id: `numismatica-year:${e.denomination.slug}-${e.year}`,
    paths: {
      es: `/es/numismatica/${e.denomination.slug}/${e.year}/`,
      xDefault: `/es/numismatica/${e.denomination.slug}/${e.year}/`,
    },
  })),
];
