// Index of the published ES guides (Plan 032). The guide pages are the copy
// authority for their article body; this index mirrors their H1 and meta
// description for the /es/guias/ hub, the home resources strip, and tests.

export interface GuideEntry {
  slug: string;
  href: string;
  title: string;
  description: string;
  serviceHref: string;
  serviceLabel: string;
}

export const guides: GuideEntry[] = [
  {
    slug: 'auditoria-tecnica-web-negocios-pequenos',
    href: '/es/guias/auditoria-tecnica-web-negocios-pequenos/',
    title: 'Auditoría técnica web para negocios pequeños: qué revisa y cuándo pedirla',
    description:
      'Qué revisa una auditoría técnica web para negocios pequeños: headers, HTTPS, correo, formularios y SEO básico, y cómo decidir el siguiente paso sin alarmismo.',
    serviceHref: '/es/servicios/higiene-tecnica-web/',
    serviceLabel: 'Higiene Técnica Web',
  },
  {
    slug: 'automatizar-reportes-excel-python',
    href: '/es/guias/automatizar-reportes-excel-python/',
    title: 'Automatizar reportes de Excel con Python: qué conviene y qué no',
    description:
      'Guía práctica para automatizar reportes de Excel con Python: qué flujos conviene automatizar, cómo es un pipeline reproducible y qué pedir en el alcance.',
    serviceHref: '/es/servicios/automatizacion-python/',
    serviceLabel: 'Automatización Python',
  },
  {
    slug: 'pagina-web-estatica-cuando-conviene',
    href: '/es/guias/pagina-web-estatica-cuando-conviene/',
    title: 'Qué es una página web estática y cuándo conviene',
    description:
      'Qué es una página web estática, qué ventajas ofrece frente a un CMS y en qué casos conviene elegirla para el sitio de un negocio pequeño.',
    serviceHref: '/es/servicios/sitios-web/',
    serviceLabel: 'Sitios Estáticos y Frontends Acotados',
  },
  {
    slug: 'checklist-diagnostico-web',
    href: '/es/guias/checklist-diagnostico-web/',
    title: 'Checklist de diagnóstico web: por qué hay visitas y no llegan contactos',
    description:
      'Checklist de diagnóstico web en minutos: formularios, WhatsApp, velocidad e indexación. Detecta por qué tu sitio recibe visitas y no genera contactos.',
    serviceHref: '/es/servicios/higiene-tecnica-web/',
    serviceLabel: 'Higiene Técnica Web',
  },
  {
    slug: 'de-excel-a-python-conciliaciones',
    href: '/es/guias/de-excel-a-python-conciliaciones/',
    title:
      'Cuándo dejar de usar Excel para conciliaciones y reportes (y cómo pasar a Python sin romper la operación)',
    description:
      'Señales de que Excel llegó a su límite en conciliaciones y reportes, y cómo migrar a Python sin romper la operación: flujo, validación y traspaso.',
    serviceHref: '/es/servicios/automatizacion-python/',
    serviceLabel: 'Automatización Python',
  },
  {
    slug: 'nocode-vs-python-integraciones',
    href: '/es/guias/nocode-vs-python-integraciones/',
    title: 'Integraciones entre sistemas: cuándo usar Zapier/Make y cuándo conviene un script a medida',
    description:
      'Compara no-code y scripts a medida por volumen, costo recurrente, errores, privacidad y mantenimiento. Una regla práctica para decidir sin rehacer todo.',
    serviceHref: '/es/servicios/automatizacion-python/',
    serviceLabel: 'Automatización Python',
  },
  {
    slug: 'diagnosticar-web-lenta',
    href: '/es/guias/diagnosticar-web-lenta/',
    title: 'Cómo diagnosticar una web lenta sin pagar un rediseño completo',
    description:
      'Flujo paso a paso para diagnosticar una web lenta con herramientas gratuitas: síntoma, causa probable y corrección de mayor impacto, sin rediseño completo.',
    serviceHref: '/es/servicios/higiene-tecnica-web/',
    serviceLabel: 'Higiene Técnica Web',
  },
  {
    slug: 'errores-automatizacion-produccion',
    href: '/es/guias/errores-automatizacion-produccion/',
    title: 'Por qué fallan las automatizaciones en producción (y los controles que las evitan)',
    description:
      'Fallos típicos de automatizaciones en producción —esquemas que cambian, timeouts y duplicados— y controles: validación, idempotencia, logging y alertas.',
    serviceHref: '/es/servicios/automatizacion-python/',
    serviceLabel: 'Automatización Python',
  },
];
