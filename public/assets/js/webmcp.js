/**
 * WebMCP: expose Tooltician's public site actions to browser agents.
 *
 * Registers real, local tools on page load. The current WebMCP proposal
 * (`window.toolManager.registerTool`) and the current Chrome fallback
 * (`document.modelContext.registerTool`) are feature-detected; legacy
 * navigator.modelContext registries are kept as a last resort.
 *
 * No network calls, no analytics, no page mutation until an agent calls a
 * tool. Tool data mirrors src/data/service-registry.json and
 * src/data/pricing.ts (guarded by tests/agent-readiness.mjs).
 */
(() => {
  const SERVICES = [
    {
      id: 'automation',
      name: 'Python Automation & Data Pipelines',
      nameEs: 'Automatización Python y Pipelines de Datos',
      hrefEn: '/en/services/python-automation/',
      hrefEs: '/es/servicios/automatizacion-python/',
      pricing: {
        en: { diagnostic: '$290', build: '$1,500', retainer: '$290/mo' },
        es: { diagnostic: '3 UF', build: '30 UF', retainer: '6 UF/mes' },
      },
      summary: 'Scheduled, reproducible Python automation for reporting, ETL, scraping, and manual data work.',
      keywords: ['python', 'automation', 'etl', 'pipeline', 'pipelines', 'report', 'reports', 'excel', 'csv', 'scrape', 'scraping', 'data', 'scheduled', 'recurring'],
    },
    {
      id: 'recurring-data',
      name: 'Recurring Data Collection',
      nameEs: 'Recolección Recurrente de Datos',
      hrefEn: '/en/services/recurring-data-collection/',
      hrefEs: '/es/servicios/recoleccion-recurrente-datos/',
      pricing: {
        en: { diagnostic: '$290', build: '$1,500', retainer: '$290/mo' },
        es: { diagnostic: '3 UF', build: '30 UF', retainer: '6 UF/mes' },
      },
      summary: 'Resilient recurring collection from public or authorized sources with validation, alerts, and a repair path.',
      keywords: ['scrape', 'scraper', 'scraping', 'collection', 'collector', 'source', 'sources', 'feed', 'feeds', 'monitor', 'monitoring', 'crawl', 'crawler', 'data'],
    },
    {
      id: 'internal-tools',
      name: 'Internal Tools & APIs',
      nameEs: 'Herramientas Internas y APIs',
      hrefEn: '/en/services/internal-tools/',
      hrefEs: '/es/servicios/herramientas-internas/',
      pricing: {
        en: { diagnostic: '$290', build: '$1,800', retainer: '$290/mo' },
        es: { diagnostic: '3 UF', build: '35 UF', retainer: '6 UF/mes' },
      },
      summary: 'Maintainable internal APIs, CLIs, and operator tools that replace spreadsheet handoffs and tribal knowledge.',
      keywords: ['api', 'apis', 'cli', 'tool', 'tools', 'internal', 'dashboard', 'interface', 'fastapi', 'workflow', 'backoffice', 'operator'],
    },
    {
      id: 'financial',
      name: 'Financial & Audit Systems',
      nameEs: 'Sistemas Financieros y de Auditoría',
      hrefEn: '/en/services/financial-tooling/',
      hrefEs: '/es/servicios/herramientas-financieras/',
      pricing: {
        en: { diagnostic: '$390', build: '$2,400', retainer: '$390/mo' },
        es: { diagnostic: '4 UF', build: '45 UF', retainer: '8 UF/mes' },
      },
      summary: 'Fail-closed reconciliation and financial tooling with deterministic audit trails and explicit controls.',
      keywords: ['finance', 'financial', 'reconciliation', 'reconcile', 'ledger', 'accounting', 'audit', 'bank', 'payments', 'controls', 'compliance'],
    },
    {
      id: 'web',
      name: 'Static Sites & Focused Front Ends',
      nameEs: 'Sitios Estáticos y Frontends Acotados',
      hrefEn: '/en/services/static-sites/',
      hrefEs: '/es/servicios/sitios-web/',
      pricing: {
        en: { diagnostic: '$190', build: '$1,200', retainer: '$150/mo' },
        es: { diagnostic: '2 UF', build: '25 UF', retainer: '3 UF/mes' },
      },
      summary: 'Fast, accessible, SEO-friendly static sites (Astro) with documented handoff.',
      keywords: ['website', 'web', 'site', 'static', 'astro', 'landing', 'frontend', 'seo', 'performance', 'accessibility', 'page'],
    },
    {
      id: 'htw',
      name: 'Web Technical Hygiene',
      nameEs: 'Higiene Técnica Web',
      hrefEn: '/en/services/web-technical-hygiene/',
      hrefEs: '/es/servicios/higiene-tecnica-web/',
      pricing: {
        en: { diagnostic: '$69', build: '$499', retainer: '$279/mo' },
        es: { diagnostic: '1 UF', build: '7 UF', retainer: '4 UF/mes' },
      },
      summary: 'External web technical reviews: security headers, DNS/email authentication (SPF, DKIM, DMARC), HTTPS, and form security.',
      keywords: ['security', 'headers', 'csp', 'hsts', 'dns', 'email', 'spf', 'dkim', 'dmarc', 'https', 'ssl', 'tls', 'forms', 'form', 'hygiene', 'audit', 'hardening'],
    },
  ];

  const LANGUAGE_KEY = 'tooltician-language';
  const CONTACT_EMAIL = 'carlos@tooltician.com';
  const BOOKING_URL = 'https://calendly.com/ciortega26';

  // First subtag of <html lang>; unknown or missing languages fall back to EN.
  const pageLanguage = () => (document.documentElement.lang || '').toLowerCase().split('-')[0] === 'es' ? 'es' : 'en';

  function serviceUrl(service, language) {
    return language === 'es' ? service.hrefEs : service.hrefEn;
  }

  function serializeService(service, language) {
    const lang = language === 'es' ? 'es' : 'en';
    const route = serviceUrl(service, lang);
    const price = service.pricing[lang];
    return {
      id: service.id,
      name: lang === 'es' ? service.nameEs : service.name,
      url: `${location.origin}${route}`,
      path: route,
      language: lang,
      pricing: {
        diagnostic: price.diagnostic,
        build: price.build,
        retainer: price.retainer,
      },
      summary: service.summary,
    };
  }

  function alternates() {
    return Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]'))
      .map((link) => ({
        hreflang: link.getAttribute('hreflang'),
        href: link.getAttribute('href'),
      }))
      .filter((item) => item.hreflang && item.href);
  }

  const tools = [
    {
      name: 'list_services',
      title: 'List Tooltician services',
      description: 'List the six scoped services Tooltician publishes with their English and Spanish URLs, stage-labeled pricing, and scope summary.',
      inputSchema: {
        type: 'object',
        properties: {
          language: {
            type: 'string',
            enum: ['en', 'es'],
            description: 'Preferred language for service names and URLs. Defaults to the current page language.',
          },
        },
        additionalProperties: false,
      },
      outputSchema: {
        type: 'object',
        properties: {
          language: { type: 'string', enum: ['en', 'es'] },
          services: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                url: { type: 'string' },
                path: { type: 'string' },
                language: { type: 'string', enum: ['en', 'es'] },
                pricing: {
                  type: 'object',
                  properties: {
                    diagnostic: { type: 'string' },
                    build: { type: 'string' },
                    retainer: { type: 'string' },
                  },
                  required: ['diagnostic', 'build', 'retainer'],
                },
                summary: { type: 'string' },
              },
              required: ['id', 'name', 'url', 'path', 'language', 'pricing', 'summary'],
            },
          },
        },
        required: ['language', 'services'],
      },
      execute: async ({ language } = {}) => {
        const lang = language === 'es' ? 'es' : language === 'en' ? 'en' : pageLanguage();
        return { language: lang, services: SERVICES.map((service) => serializeService(service, lang)) };
      },
    },
    {
      name: 'find_service',
      title: 'Find the closest Tooltician service',
      description: 'Match a described operational, data, finance, or web problem to the closest published Tooltician service. Returns ranked matches with page URLs and stage-labeled pricing; it does not create a quote or send anything.',
      inputSchema: {
        type: 'object',
        properties: {
          need: {
            type: 'string',
            description: 'Short description of the problem or outcome, e.g. "automate weekly Excel reconciliation reports".',
          },
          language: {
            type: 'string',
            enum: ['en', 'es'],
            description: 'Preferred language for results. Defaults to the current page language.',
          },
        },
        required: ['need'],
        additionalProperties: false,
      },
      outputSchema: {
        type: 'object',
        properties: {
          need: { type: 'string' },
          language: { type: 'string', enum: ['en', 'es'] },
          matches: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                url: { type: 'string' },
                pricing: {
                  type: 'object',
                  properties: {
                    diagnostic: { type: 'string' },
                    build: { type: 'string' },
                    retainer: { type: 'string' },
                  },
                  required: ['diagnostic', 'build', 'retainer'],
                },
                summary: { type: 'string' },
                matchedKeywords: { type: 'array', items: { type: 'string' } },
              },
              required: ['id', 'name', 'url', 'pricing', 'summary', 'matchedKeywords'],
            },
          },
        },
        required: ['need', 'language', 'matches'],
      },
      execute: async ({ need, language } = {}) => {
        const text = String(need || '').toLowerCase();
        const tokens = text.split(/[^a-z0-9]+/).filter((token) => token.length > 1);
        const lang = language === 'es' ? 'es' : language === 'en' ? 'en' : pageLanguage();
        const scored = SERVICES.map((service) => {
          const hits = service.keywords.filter((keyword) => {
            if (text.includes(keyword)) return true;
            if (keyword.length <= 4) return tokens.includes(keyword);
            return tokens.some((token) => token.startsWith(keyword) || keyword.startsWith(token));
          });
          return { service, hits };
        });
        const matched = scored.filter((entry) => entry.hits.length > 0);
        const chosen = (matched.length > 0 ? matched : scored.map((entry) => ({ ...entry, hits: [] })))
          .map((entry) => ({
            ...serializeService(entry.service, lang),
            matchedKeywords: entry.hits,
          }));
        chosen.sort((a, b) => b.matchedKeywords.length - a.matchedKeywords.length);
        return { need: String(need || ''), language: lang, matches: chosen.slice(0, 3) };
      },
    },
    {
      name: 'open_service',
      title: 'Open a Tooltician service page',
      description: 'Navigate the browser to a published Tooltician service page in the requested language.',
      inputSchema: {
        type: 'object',
        properties: {
          service: {
            type: 'string',
            enum: SERVICES.map((service) => service.id),
            description: 'Service identifier from list_services.',
          },
          language: {
            type: 'string',
            enum: ['en', 'es'],
            description: 'Page language. Defaults to the current page language.',
          },
        },
        required: ['service'],
        additionalProperties: false,
      },
      outputSchema: {
        type: 'object',
        properties: {
          service: { type: 'string' },
          language: { type: 'string', enum: ['en', 'es'] },
          url: { type: 'string' },
          navigated: { type: 'boolean' },
        },
        required: ['service', 'language', 'url', 'navigated'],
      },
      execute: async ({ service, language } = {}) => {
        const selected = SERVICES.find((entry) => entry.id === service);
        if (!selected) throw new Error(`Unknown service: ${String(service)}`);
        const lang = language === 'es' ? 'es' : language === 'en' ? 'en' : pageLanguage();
        const path = serviceUrl(selected, lang);
        try {
          window.localStorage.setItem(LANGUAGE_KEY, lang);
        } catch {
          // Storage may be unavailable in private contexts; navigation still works.
        }
        const url = `${location.origin}${path}`;
        location.assign(url);
        return { service: selected.id, language: lang, url, navigated: true };
      },
    },
    {
      name: 'switch_language',
      title: 'Switch page language',
      description: 'Switch to the equivalent page in English or Spanish using the page hreflang alternate and remember the preference.',
      inputSchema: {
        type: 'object',
        properties: {
          language: {
            type: 'string',
            enum: ['en', 'es'],
            description: 'Target site language.',
          },
        },
        required: ['language'],
        additionalProperties: false,
      },
      outputSchema: {
        type: 'object',
        properties: {
          language: { type: 'string', enum: ['en', 'es'] },
          url: { type: 'string' },
          navigated: { type: 'boolean' },
        },
        required: ['language', 'url', 'navigated'],
      },
      execute: async ({ language } = {}) => {
        const lang = language === 'es' ? 'es' : 'en';
        const alternate = alternates().find((link) => link.hreflang === lang);
        if (!alternate) throw new Error(`No ${lang} alternate is published for this page`);
        try {
          window.localStorage.setItem(LANGUAGE_KEY, lang);
        } catch {
          // Keep navigation working when storage is blocked.
        }
        const url = new URL(alternate.href, location.origin).href;
        location.assign(url);
        return { language: lang, url, navigated: true };
      },
    },
    {
      name: 'get_page_context',
      title: 'Get current page context',
      description: 'Read the current Tooltician page metadata: canonical URL, language, hreflang alternates, public contact email, and booking link.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      outputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          language: { type: 'string', enum: ['en', 'es'] },
          canonical: { type: 'string' },
          alternates: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                hreflang: { type: 'string' },
                href: { type: 'string' },
              },
              required: ['hreflang', 'href'],
            },
          },
          contactEmail: { type: 'string' },
          bookingUrl: { type: 'string' },
        },
        required: ['url', 'title', 'description', 'language', 'canonical', 'alternates', 'contactEmail', 'bookingUrl'],
      },
      execute: async () => {
        const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || location.href;
        const description = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        return {
          url: location.href,
          title: document.title,
          description,
          language: pageLanguage(),
          canonical,
          alternates: alternates(),
          contactEmail: CONTACT_EMAIL,
          bookingUrl: BOOKING_URL,
        };
      },
    },
  ];

  const toFlatTool = (tool) => ({
    name: tool.name,
    title: tool.title,
    description: tool.description,
    inputSchema: tool.inputSchema,
    execute: tool.execute,
  });

  const toCurrentTool = (tool) => ({
    name: tool.name,
    naturalLanguageProperties: {
      title: tool.title,
      description: tool.description,
      inputSchema: tool.inputSchema,
      outputSchema: tool.outputSchema,
    },
    execute: tool.execute,
  });

  const registrationController = new AbortController();

  function registerAll() {
    const manager = window.toolManager;
    if (manager && typeof manager.registerTool === 'function') {
      for (const tool of tools) {
        try {
          Promise.resolve(manager.registerTool(toCurrentTool(tool), {
            signal: registrationController.signal,
          })).catch(() => {});
        } catch {
          // A broken host API must never break the page.
        }
      }
      return;
    }

    const context = document.modelContext && typeof document.modelContext.registerTool === 'function'
      ? document.modelContext
      : navigator.modelContext && typeof navigator.modelContext.registerTool === 'function'
        ? navigator.modelContext
        : null;
    if (context) {
      for (const tool of tools) {
        try {
          Promise.resolve(context.registerTool(toFlatTool(tool))).catch(() => {});
        } catch {
          // Ignore host registration errors.
        }
      }
      return;
    }

    // Legacy experimental shape: provideContext({ tools }).
    if (navigator.modelContext && typeof navigator.modelContext.provideContext === 'function') {
      try {
        Promise.resolve(navigator.modelContext.provideContext({ tools: tools.map(toFlatTool) })).catch(() => {});
      } catch {
        // Ignore legacy host errors.
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', registerAll, { once: true });
  } else {
    registerAll();
  }
})();
