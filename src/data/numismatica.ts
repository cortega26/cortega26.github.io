// Catálogo numismático de monedas chilenas modernas (1975–hoy).
// Única fuente de verdad del contenido: las páginas se generan desde aquí.
//
// Datos por año (acuñación, ceca y valores referenciales de catálogo):
// World Coins Catalog / Foronum, consultado el 16 de diciembre de 2026.
// Cada tipo enlaza a su ficha en la fuente. Especificaciones por tipo:
// Banco Central de Chile (vía tablas de referencia del peso chileno).
// Los valores son referenciales de catálogo internacional en USD; ver
// `metodologia` antes de usarlos como precio de compra/venta en Chile.

export interface CoinYear {
  year: number;
  /** Cantidad acuñada según la fuente. null = sin dato en la fuente. */
  mintage: number | null;
  mint: string;
  uncRefUSD: number | null;
  xfRefUSD: number | null;
  vfRefUSD: number | null;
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
      "mint": "Santiago",
      "uncRefUSD": 0.74,
      "xfRefUSD": 0.65,
      "vfRefUSD": 0.46
     },
     {
      "year": 1977,
      "mintage": 20000000,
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
      "mint": "Santiago",
      "uncRefUSD": 0.55,
      "xfRefUSD": 0.44,
      "vfRefUSD": 0.44
     },
     {
      "year": 1979,
      "mintage": 63000000,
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
      "mint": "Santiago",
      "uncRefUSD": 0.31,
      "xfRefUSD": 0.27,
      "vfRefUSD": 0.22
     },
     {
      "year": 1984,
      "mintage": 60000000,
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 1985,
      "mintage": 20000000,
      "mint": "Santiago",
      "uncRefUSD": 0.52,
      "xfRefUSD": 0.46,
      "vfRefUSD": 0.38
     },
     {
      "year": 1986,
      "mintage": 45000000,
      "mint": "Santiago",
      "uncRefUSD": 0.51,
      "xfRefUSD": 0.45,
      "vfRefUSD": 0.37
     },
     {
      "year": 1987,
      "mintage": 80000000,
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
      "mint": "Santiago",
      "uncRefUSD": 0.91,
      "xfRefUSD": 0.8,
      "vfRefUSD": 0.66
     },
     {
      "year": 1989,
      "mintage": 205000000,
      "mint": "Santiago",
      "uncRefUSD": 0.76,
      "xfRefUSD": 0.6,
      "vfRefUSD": 0.53
     },
     {
      "year": 1990,
      "mintage": 140000000,
      "mint": "Santiago",
      "uncRefUSD": 0.54,
      "xfRefUSD": 0.43,
      "vfRefUSD": 0.36
     },
     {
      "year": 1991,
      "mintage": 140000000,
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
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.18,
      "xfRefUSD": 0.18,
      "vfRefUSD": 0.15
     },
     {
      "year": 1993,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.38,
      "xfRefUSD": 0.31,
      "vfRefUSD": 0.28
     },
     {
      "year": 1994,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.42,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.31
     },
     {
      "year": 1995,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.26,
      "xfRefUSD": 0.21,
      "vfRefUSD": 0.19
     },
     {
      "year": 1996,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.39,
      "xfRefUSD": 0.28,
      "vfRefUSD": 0.28
     },
     {
      "year": 1997,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.29,
      "xfRefUSD": 0.26,
      "vfRefUSD": 0.21
     },
     {
      "year": 1998,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.33,
      "xfRefUSD": 0.32,
      "vfRefUSD": 0.24
     },
     {
      "year": 1999,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.4,
      "xfRefUSD": 0.37,
      "vfRefUSD": 0.3
     },
     {
      "year": 2000,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.52,
      "xfRefUSD": 0.46,
      "vfRefUSD": 0.38
     },
     {
      "year": 2001,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 5.68,
      "xfRefUSD": 5.0,
      "vfRefUSD": null
     },
     {
      "year": 2002,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.23,
      "xfRefUSD": 0.2,
      "vfRefUSD": 0.17
     },
     {
      "year": 2003,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.51,
      "xfRefUSD": 0.46,
      "vfRefUSD": 0.37
     },
     {
      "year": 2004,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.4,
      "xfRefUSD": 0.3,
      "vfRefUSD": 0.29
     },
     {
      "year": 2005,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.3,
      "xfRefUSD": 0.27,
      "vfRefUSD": 0.25
     },
     {
      "year": 2006,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.22,
      "xfRefUSD": 0.16,
      "vfRefUSD": 0.16
     },
     {
      "year": 2008,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.32,
      "xfRefUSD": 0.32,
      "vfRefUSD": 0.21
     },
     {
      "year": 2009,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.32,
      "xfRefUSD": 0.28,
      "vfRefUSD": 0.28
     },
     {
      "year": 2011,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.25,
      "xfRefUSD": 0.22,
      "vfRefUSD": 0.18
     },
     {
      "year": 2012,
      "mintage": 160000000,
      "mint": "Santiago",
      "uncRefUSD": 0.96,
      "xfRefUSD": 0.84,
      "vfRefUSD": 0.62
     },
     {
      "year": 2013,
      "mintage": 257000000,
      "mint": "Santiago",
      "uncRefUSD": 0.2,
      "xfRefUSD": 0.17,
      "vfRefUSD": 0.15
     },
     {
      "year": 2015,
      "mintage": null,
      "mint": "Utrech",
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
      "mint": "Santiago",
      "uncRefUSD": 2.08,
      "xfRefUSD": 1.83,
      "vfRefUSD": 1.52
     },
     {
      "year": 1977,
      "mintage": 28300000,
      "mint": "Santiago",
      "uncRefUSD": 1.18,
      "xfRefUSD": 0.88,
      "vfRefUSD": 0.88
     },
     {
      "year": 1978,
      "mintage": 11704000,
      "mint": "Santiago",
      "uncRefUSD": 2.94,
      "xfRefUSD": 2.59,
      "vfRefUSD": 2.15
     },
     {
      "year": 1980,
      "mintage": 8200000,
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
      "mint": "Santiago",
      "uncRefUSD": 2.11,
      "xfRefUSD": 2.11,
      "vfRefUSD": 2.11
     },
     {
      "year": 1982,
      "mintage": 20000000,
      "mint": "Santiago",
      "uncRefUSD": 0.65,
      "xfRefUSD": 0.57,
      "vfRefUSD": 0.5
     },
     {
      "year": 1984,
      "mintage": 12000000,
      "mint": "Santiago",
      "uncRefUSD": 0.57,
      "xfRefUSD": 0.5,
      "vfRefUSD": 0.46
     },
     {
      "year": 1985,
      "mintage": 16000000,
      "mint": "Santiago",
      "uncRefUSD": 0.62,
      "xfRefUSD": 0.55,
      "vfRefUSD": 0.4
     },
     {
      "year": 1986,
      "mintage": 16000000,
      "mint": "Santiago",
      "uncRefUSD": 0.62,
      "xfRefUSD": 0.54,
      "vfRefUSD": 0.45
     },
     {
      "year": 1987,
      "mintage": 8000000,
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
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 1989,
      "mintage": 32000000,
      "mint": "Santiago",
      "uncRefUSD": 0.74,
      "xfRefUSD": 0.69,
      "vfRefUSD": 0.49
     },
     {
      "year": 1990,
      "mintage": 23000000,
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
      "mint": "Santiago",
      "uncRefUSD": 0.24,
      "xfRefUSD": 0.21,
      "vfRefUSD": 0.18
     },
     {
      "year": 1991,
      "mintage": 2000000,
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
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.52,
      "xfRefUSD": 0.47,
      "vfRefUSD": 0.44
     },
     {
      "year": 1993,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 2.66,
      "xfRefUSD": 2.01,
      "vfRefUSD": 2.01
     },
     {
      "year": 1994,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.43,
      "xfRefUSD": 0.35,
      "vfRefUSD": 0.32
     },
     {
      "year": 1995,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 1996,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.44,
      "xfRefUSD": 0.39,
      "vfRefUSD": 0.34
     },
     {
      "year": 1997,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.45,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.37
     },
     {
      "year": 1998,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.27,
      "xfRefUSD": 0.24,
      "vfRefUSD": 0.2
     },
     {
      "year": 1999,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 2000,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.35,
      "vfRefUSD": 0.31
     },
     {
      "year": 2001,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 2002,
      "mintage": null,
      "mint": "Armat",
      "uncRefUSD": 0.46,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.33
     },
     {
      "year": 2003,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 2004,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.62,
      "xfRefUSD": 0.55,
      "vfRefUSD": 0.46
     },
     {
      "year": 2005,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.35
     },
     {
      "year": 2006,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.77,
      "xfRefUSD": 0.59,
      "vfRefUSD": 0.56
     },
     {
      "year": 2007,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 2008,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.59,
      "xfRefUSD": 0.52,
      "vfRefUSD": 0.43
     },
     {
      "year": 2009,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.42,
      "xfRefUSD": 0.37,
      "vfRefUSD": 0.31
     },
     {
      "year": 2010,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.4,
      "xfRefUSD": 0.35,
      "vfRefUSD": 0.29
     },
     {
      "year": 2011,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.55,
      "xfRefUSD": 0.48,
      "vfRefUSD": 0.4
     },
     {
      "year": 2012,
      "mintage": 150000000,
      "mint": "Madrid",
      "uncRefUSD": 0.33,
      "xfRefUSD": 0.33,
      "vfRefUSD": 0.22
     },
     {
      "year": 2013,
      "mintage": null,
      "mint": "Madrid",
      "uncRefUSD": 0.22,
      "xfRefUSD": 0.18,
      "vfRefUSD": 0.18
     },
     {
      "year": 2014,
      "mintage": null,
      "mint": "Utrecht",
      "uncRefUSD": 2.27,
      "xfRefUSD": 2.0,
      "vfRefUSD": 1.66
     },
     {
      "year": 2015,
      "mintage": null,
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
      "mint": "Santiago",
      "uncRefUSD": 1.14,
      "xfRefUSD": 1.0,
      "vfRefUSD": null
     },
     {
      "year": 1977,
      "mintage": 30000000,
      "mint": "Santiago",
      "uncRefUSD": 1.6,
      "xfRefUSD": 1.5,
      "vfRefUSD": 1.14
     },
     {
      "year": 1978,
      "mintage": 20040000,
      "mint": "Santiago",
      "uncRefUSD": 1.14,
      "xfRefUSD": 1.09,
      "vfRefUSD": 0.82
     },
     {
      "year": 1979,
      "mintage": 7000000,
      "mint": "Santiago",
      "uncRefUSD": 2.45,
      "xfRefUSD": 2.16,
      "vfRefUSD": 1.79
     },
     {
      "year": 1980,
      "mintage": 20000000,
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
      "mint": "Santiago",
      "uncRefUSD": 0.31,
      "xfRefUSD": 0.24,
      "vfRefUSD": 0.24
     },
     {
      "year": 1982,
      "mintage": 45000000,
      "mint": "Santiago",
      "uncRefUSD": 0.63,
      "xfRefUSD": 0.56,
      "vfRefUSD": 0.47
     },
     {
      "year": 1984,
      "mintage": 30000000,
      "mint": "Santiago",
      "uncRefUSD": 0.78,
      "xfRefUSD": 0.78,
      "vfRefUSD": 0.6
     },
     {
      "year": 1985,
      "mintage": 400000,
      "mint": "Santiago",
      "uncRefUSD": 14.09,
      "xfRefUSD": 12.4,
      "vfRefUSD": 10.28
     },
     {
      "year": 1986,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.71,
      "xfRefUSD": 0.56,
      "vfRefUSD": 0.56
     },
     {
      "year": 1987,
      "mintage": 8000000,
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
      "mint": "Santiago",
      "uncRefUSD": 0.59,
      "xfRefUSD": 0.51,
      "vfRefUSD": 0.36
     },
     {
      "year": 1989,
      "mintage": 73000000,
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
      "mint": "Santiago",
      "uncRefUSD": 0.56,
      "xfRefUSD": 0.49,
      "vfRefUSD": 0.41
     },
     {
      "year": 1991,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.48,
      "xfRefUSD": 0.42,
      "vfRefUSD": 0.33
     },
     {
      "year": 1992,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.77,
      "xfRefUSD": 0.68,
      "vfRefUSD": 0.6
     },
     {
      "year": 1993,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.8,
      "xfRefUSD": 0.7,
      "vfRefUSD": 0.7
     },
     {
      "year": 1994,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.35,
      "xfRefUSD": 0.35,
      "vfRefUSD": 0.22
     },
     {
      "year": 1995,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.34,
      "vfRefUSD": 0.34
     },
     {
      "year": 1996,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.4,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.29
     },
     {
      "year": 1997,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.47,
      "xfRefUSD": 0.44,
      "vfRefUSD": 0.34
     },
     {
      "year": 1998,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.45,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.31
     },
     {
      "year": 1999,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.49,
      "xfRefUSD": 0.49,
      "vfRefUSD": 0.41
     },
     {
      "year": 2000,
      "mintage": 123600000,
      "mint": "Santiago",
      "uncRefUSD": 0.42,
      "xfRefUSD": 0.37,
      "vfRefUSD": 0.35
     },
     {
      "year": 2002,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.27,
      "xfRefUSD": 0.23,
      "vfRefUSD": 0.2
     },
     {
      "year": 2003,
      "mintage": 84000000,
      "mint": "Santiago",
      "uncRefUSD": 0.99,
      "xfRefUSD": 0.99,
      "vfRefUSD": 0.99
     },
     {
      "year": 2004,
      "mintage": 88000000,
      "mint": "Santiago",
      "uncRefUSD": 0.57,
      "xfRefUSD": 0.57,
      "vfRefUSD": 0.3
     },
     {
      "year": 2005,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.27,
      "xfRefUSD": 0.24,
      "vfRefUSD": 0.2
     },
     {
      "year": 2006,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.34,
      "xfRefUSD": 0.34,
      "vfRefUSD": 0.18
     },
     {
      "year": 2007,
      "mintage": null,
      "mint": "Ottawa",
      "uncRefUSD": 0.67,
      "xfRefUSD": 0.67,
      "vfRefUSD": 0.34
     },
     {
      "year": 2008,
      "mintage": 157000000,
      "mint": "Santiago",
      "uncRefUSD": 0.4,
      "xfRefUSD": 0.35,
      "vfRefUSD": 0.3
     },
     {
      "year": 2009,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.3,
      "xfRefUSD": 0.27,
      "vfRefUSD": 0.22
     },
     {
      "year": 2010,
      "mintage": 375000000,
      "mint": "Santiago",
      "uncRefUSD": 0.55,
      "xfRefUSD": 0.55,
      "vfRefUSD": 0.35
     },
     {
      "year": 2011,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.44,
      "xfRefUSD": 0.27,
      "vfRefUSD": 0.27
     },
     {
      "year": 2012,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.55,
      "xfRefUSD": 0.55,
      "vfRefUSD": 0.33
     },
     {
      "year": 2013,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.59,
      "xfRefUSD": 0.42,
      "vfRefUSD": 0.42
     },
     {
      "year": 2014,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.38,
      "xfRefUSD": 0.35,
      "vfRefUSD": 0.28
     },
     {
      "year": 2015,
      "mintage": null,
      "mint": "Utrecht",
      "uncRefUSD": 0.32,
      "xfRefUSD": 0.24,
      "vfRefUSD": 0.24
     },
     {
      "year": 2016,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.22,
      "xfRefUSD": 0.18,
      "vfRefUSD": 0.18
     },
     {
      "year": 2017,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.26,
      "xfRefUSD": 0.21,
      "vfRefUSD": 0.21
     },
     {
      "year": 2019,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.17,
      "xfRefUSD": 0.13,
      "vfRefUSD": 0.12
     },
     {
      "year": 2020,
      "mintage": 100000000,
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
      "mintage": null,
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
      "mint": "Santiago",
      "uncRefUSD": 1.39,
      "xfRefUSD": 1.39,
      "vfRefUSD": 0.48
     },
     {
      "year": 1982,
      "mintage": 14000000,
      "mint": "Santiago",
      "uncRefUSD": 0.55,
      "xfRefUSD": 0.41,
      "vfRefUSD": 0.4
     },
     {
      "year": 1985,
      "mintage": 400000,
      "mint": "Santiago",
      "uncRefUSD": 1.57,
      "xfRefUSD": 1.38,
      "vfRefUSD": 1.14
     },
     {
      "year": 1986,
      "mintage": 1000000,
      "mint": "Santiago",
      "uncRefUSD": 4.17,
      "xfRefUSD": 3.67,
      "vfRefUSD": 3.04
     },
     {
      "year": 1987,
      "mintage": 4000000,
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
      "mint": "Santiago",
      "uncRefUSD": 0.74,
      "xfRefUSD": 0.65,
      "vfRefUSD": 0.54
     },
     {
      "year": 1989,
      "mintage": 4000000,
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.39,
      "vfRefUSD": 0.39
     },
     {
      "year": 1991,
      "mintage": 10845000,
      "mint": "Santiago",
      "uncRefUSD": 0.54,
      "xfRefUSD": 0.49,
      "vfRefUSD": 0.49
     },
     {
      "year": 1992,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.45,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.35
     },
     {
      "year": 1993,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.41,
      "xfRefUSD": 0.36,
      "vfRefUSD": 0.3
     },
     {
      "year": 1994,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.59,
      "xfRefUSD": 0.52,
      "vfRefUSD": 0.46
     },
     {
      "year": 1995,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.45,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.35
     },
     {
      "year": 1996,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.34,
      "xfRefUSD": 0.3,
      "vfRefUSD": 0.26
     },
     {
      "year": 1997,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.48,
      "xfRefUSD": 0.45,
      "vfRefUSD": 0.32
     },
     {
      "year": 1998,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.5,
      "xfRefUSD": 0.5,
      "vfRefUSD": 0.5
     },
     {
      "year": 1999,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.48,
      "xfRefUSD": 0.37,
      "vfRefUSD": 0.37
     },
     {
      "year": 2000,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.38,
      "xfRefUSD": 1.21,
      "vfRefUSD": 1.0
     },
     {
      "year": 2001,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.49,
      "xfRefUSD": 0.49,
      "vfRefUSD": 0.3
     },
     {
      "year": 2002,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.62,
      "xfRefUSD": 0.55,
      "vfRefUSD": 0.46
     },
     {
      "year": 2005,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.09,
      "xfRefUSD": 0.08,
      "vfRefUSD": 0.06
     },
     {
      "year": 2006,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.45,
      "xfRefUSD": 0.4,
      "vfRefUSD": 0.33
     },
     {
      "year": 2007,
      "mintage": null,
      "mint": "Ottawa",
      "uncRefUSD": 0.57,
      "xfRefUSD": 0.5,
      "vfRefUSD": 0.38
     },
     {
      "year": 2008,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.27,
      "xfRefUSD": 0.24,
      "vfRefUSD": 0.23
     },
     {
      "year": 2009,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 4.03,
      "xfRefUSD": 3.55,
      "vfRefUSD": 2.94
     },
     {
      "year": 2010,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.76,
      "xfRefUSD": 0.67,
      "vfRefUSD": 0.52
     },
     {
      "year": 2011,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.68,
      "xfRefUSD": 0.6,
      "vfRefUSD": 0.5
     },
     {
      "year": 2012,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.9,
      "xfRefUSD": 0.79,
      "vfRefUSD": 0.65
     },
     {
      "year": 2013,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.76,
      "xfRefUSD": 0.67,
      "vfRefUSD": 0.56
     },
     {
      "year": 2014,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.88,
      "xfRefUSD": 0.78,
      "vfRefUSD": 0.72
     },
     {
      "year": 2015,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.25,
      "xfRefUSD": 1.25,
      "vfRefUSD": 0.73
     },
     {
      "year": 2016,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.44,
      "xfRefUSD": 1.26,
      "vfRefUSD": 1.05
     },
     {
      "year": 2017,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.37,
      "xfRefUSD": 0.27,
      "vfRefUSD": 0.27
     },
     {
      "year": 2018,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.52,
      "xfRefUSD": 0.46,
      "vfRefUSD": 0.42
     },
     {
      "year": 2019,
      "mintage": null,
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
      "mintage": null,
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
      "mint": "Santiago",
      "uncRefUSD": 0.97,
      "xfRefUSD": 0.88,
      "vfRefUSD": 0.88
     },
     {
      "year": 1984,
      "mintage": 8000000,
      "mint": "Santiago",
      "uncRefUSD": 1.0,
      "xfRefUSD": 0.65,
      "vfRefUSD": 0.65
     },
     {
      "year": 1985,
      "mintage": 15000000,
      "mint": "Santiago",
      "uncRefUSD": 0.5,
      "xfRefUSD": 0.44,
      "vfRefUSD": 0.36
     },
     {
      "year": 1986,
      "mintage": 11000000,
      "mint": "Santiago",
      "uncRefUSD": 0.68,
      "xfRefUSD": 0.56,
      "vfRefUSD": 0.5
     },
     {
      "year": 1987,
      "mintage": 15000000,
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
      "mint": "Santiago",
      "uncRefUSD": 0.89,
      "xfRefUSD": 0.67,
      "vfRefUSD": 0.67
     },
     {
      "year": 1991,
      "mintage": 4320000,
      "mint": "Santiago",
      "uncRefUSD": 2.46,
      "xfRefUSD": 2.16,
      "vfRefUSD": 1.96
     },
     {
      "year": 1992,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.03,
      "xfRefUSD": 0.91,
      "vfRefUSD": 0.73
     },
     {
      "year": 1993,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.34,
      "xfRefUSD": 1.34,
      "vfRefUSD": 0.61
     },
     {
      "year": 1994,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.29,
      "xfRefUSD": 1.29,
      "vfRefUSD": 0.61
     },
     {
      "year": 1995,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.11,
      "xfRefUSD": 1.11,
      "vfRefUSD": 0.93
     },
     {
      "year": 1996,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.78,
      "xfRefUSD": 0.74,
      "vfRefUSD": 0.52
     },
     {
      "year": 1997,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.22,
      "xfRefUSD": 0.81,
      "vfRefUSD": 0.81
     },
     {
      "year": 1998,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.49,
      "xfRefUSD": 1.46,
      "vfRefUSD": 1.46
     },
     {
      "year": 1999,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.95,
      "xfRefUSD": 0.83,
      "vfRefUSD": 0.82
     },
     {
      "year": 2000,
      "mintage": null,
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
      "mint": "Santiago",
      "uncRefUSD": 1.04,
      "xfRefUSD": 0.83,
      "vfRefUSD": 0.78
     },
     {
      "year": 2003,
      "mintage": 7000000,
      "mint": "Santiago",
      "uncRefUSD": 0.89,
      "xfRefUSD": 0.78,
      "vfRefUSD": 0.65
     },
     {
      "year": 2004,
      "mintage": 9000000,
      "mint": "Santiago",
      "uncRefUSD": 14.7,
      "xfRefUSD": 12.93,
      "vfRefUSD": 10.73
     },
     {
      "year": 2005,
      "mintage": 40000000,
      "mint": "Santiago",
      "uncRefUSD": 1.82,
      "xfRefUSD": 1.68,
      "vfRefUSD": 1.07
     },
     {
      "year": 2006,
      "mintage": 47000000,
      "mint": "Santiago",
      "uncRefUSD": 0.63,
      "xfRefUSD": 0.63,
      "vfRefUSD": 0.51
     },
     {
      "year": 2008,
      "mintage": 88000000,
      "mint": "Santiago",
      "uncRefUSD": 1.79,
      "xfRefUSD": 1.79,
      "vfRefUSD": 1.13
     },
     {
      "year": 2009,
      "mintage": 92000000,
      "mint": "Santiago",
      "uncRefUSD": 1.11,
      "xfRefUSD": 1.11,
      "vfRefUSD": 0.53
     },
     {
      "year": 2010,
      "mintage": 241000000,
      "mint": "Santiago",
      "uncRefUSD": 0.68,
      "xfRefUSD": 0.68,
      "vfRefUSD": 0.5
     },
     {
      "year": 2011,
      "mintage": 178000000,
      "mint": "Santiago",
      "uncRefUSD": 0.74,
      "xfRefUSD": 0.65,
      "vfRefUSD": 0.61
     },
     {
      "year": 2012,
      "mintage": 35000000,
      "mint": "Santiago",
      "uncRefUSD": 0.55,
      "xfRefUSD": 0.52,
      "vfRefUSD": 0.4
     },
     {
      "year": 2013,
      "mintage": 160000000,
      "mint": "Santiago",
      "uncRefUSD": 3.8,
      "xfRefUSD": 3.35,
      "vfRefUSD": 1.92
     },
     {
      "year": 2014,
      "mintage": 37000000,
      "mint": "Utrecht",
      "uncRefUSD": 0.75,
      "xfRefUSD": 0.7,
      "vfRefUSD": 0.56
     },
     {
      "year": 2015,
      "mintage": 181000000,
      "mint": "Utrecht",
      "uncRefUSD": 0.66,
      "xfRefUSD": 0.66,
      "vfRefUSD": 0.44
     },
     {
      "year": 2016,
      "mintage": 96000000,
      "mint": "Santiago",
      "uncRefUSD": 1.59,
      "xfRefUSD": 1.4,
      "vfRefUSD": 1.08
     },
     {
      "year": 2017,
      "mintage": 134400000,
      "mint": "Santiago",
      "uncRefUSD": 0.35,
      "xfRefUSD": 0.33,
      "vfRefUSD": 0.33
     },
     {
      "year": 2018,
      "mintage": null,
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
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.36,
      "xfRefUSD": 1.22,
      "vfRefUSD": 1.22
     },
     {
      "year": 2001,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.75,
      "xfRefUSD": 1.54,
      "vfRefUSD": 1.24
     },
     {
      "year": 2002,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.91,
      "xfRefUSD": 1.69,
      "vfRefUSD": 1.69
     },
     {
      "year": 2003,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.28,
      "xfRefUSD": 1.19,
      "vfRefUSD": 1.19
     },
     {
      "year": 2008,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.49,
      "xfRefUSD": 1.31,
      "vfRefUSD": 1.1
     },
     {
      "year": 2010,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.69,
      "xfRefUSD": 1.48,
      "vfRefUSD": 1.23
     },
     {
      "year": 2011,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 2.74,
      "xfRefUSD": 2.41,
      "vfRefUSD": 2.0
     },
     {
      "year": 2012,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.57,
      "xfRefUSD": 1.38,
      "vfRefUSD": 1.17
     },
     {
      "year": 2013,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.55,
      "xfRefUSD": 1.28,
      "vfRefUSD": 1.13
     },
     {
      "year": 2014,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.37,
      "xfRefUSD": 1.21,
      "vfRefUSD": 1.01
     },
     {
      "year": 2015,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.65,
      "xfRefUSD": 1.65,
      "vfRefUSD": 1.28
     },
     {
      "year": 2016,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 1.91,
      "xfRefUSD": 1.88,
      "vfRefUSD": 1.4
     },
     {
      "year": 2017,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 2.4,
      "xfRefUSD": 2.11,
      "vfRefUSD": 1.75
     },
     {
      "year": 2018,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 2.46,
      "xfRefUSD": 2.16,
      "vfRefUSD": 1.79
     },
     {
      "year": 2019,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 2.05,
      "xfRefUSD": 1.81,
      "vfRefUSD": 1.5
     },
     {
      "year": 2021,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 2.05,
      "xfRefUSD": 1.49,
      "vfRefUSD": 1.49
     },
     {
      "year": 2022,
      "mintage": null,
      "mint": "Santiago",
      "uncRefUSD": 0.68,
      "xfRefUSD": 0.6,
      "vfRefUSD": 0.5
     },
     {
      "year": 2023,
      "mintage": null,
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
export const PRICE_EXCHANGE_CLP_PER_USD = 1032;
export const PRICE_SOURCE_LABEL = 'World Coins Catalog (Foronum)';

export function formatCLP(n: number): string {
  return '$' + Math.round(n).toLocaleString('es-CL');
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

/** Nivel orientativo a partir del valor referencial UNC equivalente vs. valor facial. */
export function valueTier(entry: CoinYearEntry): { label: string; detail: string } {
  const best = entry.years.reduce<number | null>((acc, y) => {
    const v = usdToClpRef(y.uncRefUSD);
    return v === null ? acc : acc === null ? v : Math.max(acc, v);
  }, null);
  const face = entry.denomination.value;
  if (best === null) return { label: 'Sin valor referencial en la fuente', detail: 'Esta emisión aún no tiene valores de catálogo tabulados.' };
  const ratio = best / face;
  if (ratio <= 2) return { label: 'Común: manda el valor nominal', detail: 'El valor referencial de catálogo equivale a menos del doble de su valor facial. Salvo error o estado excepcional, se mueve cerca del nominal.' };
  if (ratio <= 8) return { label: 'De interés menor', detail: 'Cotiza sobre su valor facial en estado sin circular, pero sigue siendo una pieza accesible.' };
  if (ratio <= 30) return { label: 'Buscada por coleccionistas', detail: 'Su valor referencial supera varias veces el facial: escasez, año o variante la hacen atractiva.' };
  return { label: 'Pieza escasa o con variante valiosa', detail: 'Valor referencial muy por sobre el facial. Confirma variante, error y estado antes de comprar o vender.' };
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
    src: '/images/numismatica/monedas-1-y-5-pesos.webp',
    alt: 'Monedas chilenas de 1 y 5 pesos de distintos tamaños sobre fondo rojo',
    caption: 'Monedas de $1 y $5 de distintos años y tamaños: el cambio de módulo es la primera pista para datarlas.',
    credit: 'Banco Central de Chile, vía Wikimedia Commons',
    license: 'CC0 1.0',
    sourcePage: 'https://commons.wikimedia.org/wiki/File:Chile_-_Monedas_de_1_y_5_pesos.webp',
  },
  onePeso1976Obverse: {
    src: '/images/numismatica/un-peso-1976-anverso.webp',
    alt: 'Anverso de la moneda chilena de 1 peso de 1976 con el busto de Bernardo O’Higgins',
    caption: 'Anverso de la moneda de $1 de 1976: busto de Bernardo O’Higgins.',
    credit: 'Banco Central de Chile, vía Wikimedia Commons',
    license: 'CC0 1.0',
    sourcePage: 'https://commons.wikimedia.org/wiki/File:1_peso_chileno_1976-A_(31366241784).webp',
  },
  onePeso1976Reverse: {
    src: '/images/numismatica/un-peso-1976-reverso.webp',
    alt: 'Reverso de la moneda chilena de 1 peso de 1976 con el valor rodeado por una corona de laureles',
    caption: 'Reverso de la moneda de $1 de 1976: valor y año rodeados por una corona de laureles.',
    credit: 'Banco Central de Chile, vía Wikimedia Commons',
    license: 'CC0 1.0',
    sourcePage: 'https://commons.wikimedia.org/wiki/File:1_peso_chileno_1976-R_(32207590515).webp',
  },
  hundredMapucheDetail: {
    src: '/images/numismatica/cien-pesos-mapuche-detalle.webp',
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

export interface ErrorEntry {
  anchor: string;
  kind: 'acuñación' | 'no-es-error';
  title: string;
  denomination: string;
  detail: string;
  collectible: string;
}

export const coinErrors: ErrorEntry[] = [
  {
    anchor: 'chiie',
    kind: 'acuñación',
    title: 'La leyenda “CHIIE” en la moneda de $50 (2008)',
    denomination: '$50 de 2008 (y emisiones de 2009 con la misma variedad de cuño)',
    detail: 'Parte de la producción de $50 de 2008 salió con la leyenda “REPÚBLICA DE CHIIE” en lugar de “REPÚBLICA DE CHILE” en el anverso. Es el error tipográfico chileno más conocido: fue descubierto en febrero de 2010 en ejemplares en circulación y tuvo amplia cobertura de prensa. El catálogo de referencia le asigna valores muy superiores a los de la moneda normal del mismo año.',
    collectible: 'Es la variedad con mayor demanda del catálogo moderno. Antes de pagar por una, verifica que la segunda “I” sea realmente una I mayúscula de cuño y no un golpe o desgaste: la diferencia está en que la leyenda completa se lee “REPÚBLICA DE CHIIE”.',
  },
  {
    anchor: 'descentrado',
    kind: 'acuñación',
    title: 'Descentrado (off-center)',
    denomination: 'Cualquier denominación',
    detail: 'La moneda se acuña desplazada respecto del cospel, de modo que una parte del diseño queda fuera y aparece borde liso donde debería haber canto. Si el desplazamiento es leve, casi todas las piezas “recargadas” de circulación parecen descentradas por el desgaste.',
    collectible: 'Solo interesa en descentrados francos (con pérdida visible del diseño) y en buen estado. Un descentrado leve en una pieza circulada vale poco más que el nominal.',
  },
  {
    anchor: 'cuno-roto',
    kind: 'acuñación',
    title: 'Cuño roto o deteriorado (die cracks, die breaks)',
    denomination: 'Cualquier denominación',
    detail: 'El cuño se fisura y acuña una línea o protuberancia que “crece” con la impresión. En series grandes se ven grietas progresivas en fechas y letras. Se distingue del daño posterior porque la marca tiene relieve metálico coherente con el resto del diseño.',
    collectible: 'Las grietas extensas y las roturas con fragmento desprendido (BIE — “blob of error”) son buscadas. Las fisuras capilares en ejemplares gastados, no.',
  },
  {
    anchor: 'doble-acunacion',
    kind: 'acuñación',
    title: 'Doble acuñación o golpe doble',
    denomination: 'Cualquier denominación',
    detail: 'La pieza recibe dos impactos del cuño, con la segunda impresión desplazada o rotada. No confundir con el “doubled die” real (doble cuño por fabricación defectuosa de la matriz), que muestra líneas de duplicación en los bordes de las letras.',
    collectible: 'Interesa cuando la duplicación es nítida y afecta a la fecha o al personaje. El efecto “sombra” por rebote en máquinas modernas es mucho más común y menos valioso.',
  },
  {
    anchor: 'reverso-rotado',
    kind: 'acuñación',
    title: 'Reverso rotado',
    denomination: 'Cualquier denominación',
    detail: 'El reverso queda acuñado girado respecto del anverso (rotaciones de 45°, 90°, 180°). Las monedas chilenas modernas se acuñan con alineación moneda (el reverso se lee girando la moneda en vertical), así que una rotación clara se nota al voltearla.',
    collectible: 'Rotaciones francas sobre 90° en buen estado tienen mercado. Desviaciones de pocos grados son tolerancia de fabricación.',
  },
  {
    anchor: 'cospel',
    kind: 'acuñación',
    title: 'Cospel defectuoso, fisurado o sin metalizar',
    denomination: 'Cualquier denominación',
    detail: 'Fisuras del disco en blanco, laminaciones o acuñación sobre un cospel de otra denominación. Son errores raros porque el control de calidad moderno los filtra antes de salir de la casa de moneda.',
    collectible: 'Si aparece una pieza así, no la limpies: su superficie irregular es justamente la evidencia del error.',
  },
  {
    anchor: 'desgaste',
    kind: 'no-es-error',
    title: '“Plana” o muy gastada: no es un error',
    denomination: 'Cualquier denominación',
    detail: 'La causa más frecuente de consulta: una moneda de bolsillo pierde relieve, brillo y detalle de letras con los años. Que el personaje “se vea borroso” o que la fecha cueste leerse es desgaste normal, no una variedad. Las monedas de $1 y $5 de aluminio se degradan rápido.',
    collectible: 'Una pieza muy circulada conserva como máximo su valor nominal, salvo fechas realmente escasas. Guarda las gastadas solo como referencia de tipos.',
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
];

export interface ConservationGrade {
  name: string;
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
    name: 'Excelente (XF-EF)',
    short: 'Casi sin circular',
    description: 'Poco desgaste, solo en puntos altos del relieve. Conserva buena parte del brillo original y las letras se leen con claridad.',
    effect: 'Aquí empiezan a notarse las diferencias de precio entre años: la misma moneda puede valer varias veces más que una circulada.',
  },
  {
    name: 'Sin circular (UNC/BU)',
    short: 'Flor de cuño',
    description: 'Sin desgaste de circulación, con brillo de acuñación. Puede tener golpes de bolsa mínimos, inevitables en monedas acuñadas por millones.',
    effect: 'El grado de referencia de los catálogos: los valores referenciales de este sitio corresponden a este estado. Una UNC de año escaso es la pieza coleccionable estándar.',
  },
  {
    name: 'Presentaciones y sets',
    short: 'Proof / sets oficiales',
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
