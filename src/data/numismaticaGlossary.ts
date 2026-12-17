// Glosario numismático de la sección /es/numismatica/.
// Fuente única de verdad para la página de glosario y para los enlaces
// contextuales de abreviaturas (<GlossaryRef id="unc" />, etc.).

export interface GlossaryTerm {
  /** Ancla del término en /es/numismatica/glosario/#<id>. */
  id: string;
  /** Abreviatura o nombre visible. */
  term: string;
  /** Expansión breve (en inglés y/o español). */
  expansion: string;
  definition: string;
  note?: string;
}

export interface GradeEquivalence {
  international: string;
  spanish: string;
  meaning: string;
}

export const gradeTerms: GlossaryTerm[] = [
  {
    id: 'unc',
    term: 'UNC',
    expansion: 'Uncirculated · Sin circular',
    definition:
      'Moneda sin desgaste de circulación que conserva el brillo original de acuñación. En catálogos internacionales también aparece como MS (Mint State) o BU (Brilliant Uncirculated); en la nomenclatura española, como SC (sin circular).',
    note: 'Es el grado de referencia de los valores tabulados en este catálogo.',
  },
  {
    id: 'au',
    term: 'AU',
    expansion: 'About Uncirculated · Casi sin circular',
    definition:
      'Desgaste mínimo, visible solo en los puntos más altos del relieve. Conserva casi todo el brillo original. Es el grado inmediatamente inferior a UNC.',
  },
  {
    id: 'xf',
    term: 'XF / EF',
    expansion: 'Extremely Fine · Excelente',
    definition:
      'Desgaste leve en los puntos altos del relieve. Todas las leyendas y los detalles principales se leen con claridad y suele quedar brillo original. Equivale aproximadamente al español EBC (Excelente Bien Conservada).',
  },
  {
    id: 'vf',
    term: 'VF',
    expansion: 'Very Fine · Muy fina',
    definition:
      'Desgaste visible en todo el relieve, pero los detalles principales y las leyendas se conservan completos. Equivale aproximadamente a MBC (Muy Bien Conservada).',
  },
  {
    id: 'f',
    term: 'F',
    expansion: 'Fine · Fina',
    definition:
      'Desgaste considerable. El diseño principal se distingue, pero los detalles finos ya se han perdido. Equivale aproximadamente a BC (Bien Conservada).',
  },
  {
    id: 'vg',
    term: 'VG',
    expansion: 'Very Good · Muy buena',
    definition:
      'Muy gastada: se reconocen el tipo y los relieves principales, pero faltan casi todos los detalles finos. Equivale aproximadamente a RC (Regular Conservada).',
  },
  {
    id: 'fdc',
    term: 'FDC',
    expansion: 'Fleur de Coin · Flor de cuño',
    definition:
      'Grado máximo: moneda sin circular, con relieve completo y brillo intacto, sin marcas visibles ni siquiera con lupa. En la escala Sheldon suele corresponder a MS-65 o superior. No es lo mismo que Proof: Proof es un método de fabricación.',
  },
  {
    id: 'proof',
    term: 'Proof',
    expansion: 'Acabado de colección',
    definition:
      'No es un grado de desgaste sino un método de acuñación: cospeles y cuños especialmente preparados producen fondos espejo y relieves mate. Se ofrece en estuches o sets oficiales y no debe confundirse con una moneda UNC de circulación ordinaria.',
  },
];

export const gradeEquivalences: GradeEquivalence[] = [
  { international: 'UNC / BU / MS', spanish: 'SC / FDC', meaning: 'Sin circular; conserva el brillo de acuñación.' },
  { international: 'AU', spanish: 'EBC', meaning: 'Casi sin circular; desgaste mínimo en los puntos altos.' },
  { international: 'XF / EF', spanish: 'EBC / MBC+', meaning: 'Desgaste leve; leyendas y detalles principales nítidos.' },
  { international: 'VF', spanish: 'MBC', meaning: 'Desgaste visible, pero relieves y leyendas completos.' },
  { international: 'F', spanish: 'BC', meaning: 'Desgaste considerable; se pierden los detalles finos.' },
  { international: 'VG', spanish: 'RC', meaning: 'Muy gastada; solo se reconocen los relieves principales.' },
];

export const coinTerms: GlossaryTerm[] = [
  {
    id: 'anverso',
    term: 'Anverso',
    expansion: 'Cara principal',
    definition:
      'Cara principal de la moneda. En las monedas chilenas modernas suele llevar el retrato o escudo y la leyenda REPÚBLICA DE CHILE.',
  },
  {
    id: 'reverso',
    term: 'Reverso',
    expansion: 'Cara del valor y el año',
    definition:
      'Cara opuesta al anverso. En las monedas chilenas modernas muestra el valor facial, el año y, en muchos diseños, una corona de laureles.',
  },
  {
    id: 'canto',
    term: 'Canto',
    expansion: 'Borde de la moneda',
    definition:
      'Borde lateral de la moneda. Puede ser estriado, liso o llevar una leyenda; se describe junto con el diámetro y la composición porque ayuda a distinguir tipos y variantes.',
  },
  {
    id: 'ceca',
    term: 'Ceca',
    expansion: 'Casa de la moneda',
    definition:
      'Fábrica donde se acuña la moneda. En las monedas chilenas modernas es la Casa de Moneda de Chile, en Santiago; su marca es una «S» con un círculo encima.',
  },
  {
    id: 'modulo',
    term: 'Módulo',
    expansion: 'Diámetro de la moneda',
    definition:
      'Diámetro de la moneda, medido en milímetros. Junto con el color y el motivo principal es una de las primeras pistas para identificar un tipo.',
  },
  {
    id: 'acunacion',
    term: 'Acuñación',
    expansion: 'Cantidad emitida (tiraje)',
    definition:
      'Cantidad de ejemplares fabricados de una moneda en un año y tipo determinados. Si la fuente no publica la cifra, en este catálogo aparece «Sin dato en la fuente» en vez de una estimación.',
  },
  {
    id: 'variante',
    term: 'Variante de cuño',
    expansion: 'Versión oficial distinta',
    definition:
      'Diferencia de cuño dentro de un mismo tipo y año (por ejemplo, un cambio de letra, de busto o de módulo). No es un error: es una versión oficial distinta que puede tener su propio valor.',
  },
  {
    id: 'error',
    term: 'Error de acuñación',
    expansion: 'Defecto de fabricación',
    definition:
      'Defecto producido durante la acuñación, como un cuño roto, un descentrado, una doble acuñación o la leyenda «CHIIE». Se distingue del desgaste o del daño posterior a la fabricación.',
  },
  {
    id: 'desgaste',
    term: 'Desgaste',
    expansion: 'Pérdida natural de relieve',
    definition:
      'Pérdida gradual de relieve y brillo por el uso normal de la moneda. No es un error de acuñación, aunque a simple vista pueda parecerlo.',
  },
  {
    id: 'patina',
    term: 'Pátina',
    expansion: 'Tono del metal con el tiempo',
    definition:
      'Capa o tono que desarrolla el metal con el tiempo y el ambiente. Una pátina estable puede ser apreciada por coleccionistas; la limpieza agresiva la elimina y suele restar valor.',
  },
  {
    id: 'limpieza',
    term: 'Limpieza',
    expansion: 'Daño por limpiar la moneda',
    definition:
      'Rayas, brillo artificial o pérdida de pátina causados por limpiar la moneda. En coleccionismo se penaliza: una pieza limpiada vale menos que una sin tocar.',
  },
  {
    id: 'km',
    term: 'KM',
    expansion: 'Krause-Mishler · número de catálogo',
    definition:
      'Sistema de referencia de catálogos internacionales (originalmente de Krause Publications) para identificar cada tipo de moneda. Cada tipo de este catálogo indica su número KM y enlaza a World Coins Catalog.',
  },
  {
    id: 'valor-referencial',
    term: 'Valor referencial',
    expansion: 'Referencia de catálogo, no tasación',
    definition:
      'Estimación que un catálogo internacional publica para una moneda en un grado y fecha dados, generalmente con metodología no pública. No es un promedio de ventas cerradas, una oferta de compra ni una tasación: el precio real depende del estado, la variante y el mercado local.',
  },
];

export const allGlossaryTerms: GlossaryTerm[] = [...gradeTerms, ...coinTerms];

export const glossaryByAnchor: Record<string, GlossaryTerm> = Object.fromEntries(
  allGlossaryTerms.map((term) => [term.id, term]),
);
