# Auditoría de licencias — fotos de tipo de Numista (borrador, no enviar sin revisar)

Objetivo: determinar si las fotos principales (anverso/reverso) de los 8 tipos de Numista
cuyas acuñaciones ya usa el catálogo pueden reutilizarse en Tooltician, y con qué licencia.

Método:

- API v3 de Numista: `GET /api/v3/types/{id}` (campos `obverse.picture`,
  `reverse.picture`, `obverse.picture_copyright`, `reverse.picture_copyright`).
  `GET /api/v3/types/{id}/issues` no trae imágenes.
- Páginas de tipo en Wayback Machine (versiones ago–sep 2025) para ver el crédito tal como
  se muestra y si existe enlace a una licencia.
- FAQ de Numista «Can I reuse pictures from the Numista catalogue…» (actualizada el
  10-04-2024) y Términos de Uso §12.2–12.3.

Conclusión general:

- La API entrega el **autor** (`picture_copyright`), **no una licencia**.
- La FAQ de Numista pide contactar directamente al propietario de la foto antes de
  reutilizarla, salvo que la imagen indique una licencia conocida que cubra el uso.
- Los Términos de Uso (§12.2) prohíben extraer/reutilizar fotografías sin autorización
  expresa.
- Ninguna foto principal de los 8 tipos indica licencia abierta. Se requiere permiso.

## Fotos principales por tipo

| N.º Numista | Tipo en Tooltician | Anverso (archivo) | Reverso (archivo) | Crédito (`picture_copyright`) | Licencia indicada | Año del ejemplar (título de la foto) |
|---|---|---|---|---|---|---|
| 1866 | $1 · KM 231 (1992–2015) | 1011-original.jpg | 1012-original.jpg | Quodlibet | Ninguna | 2008 (rev.) |
| 2843 | $5 · KM 232 (1992–2015) | 1639-original.jpg | 1640-original.jpg | Essor Prof | Ninguna | 2013 (rev.) |
| 2842 | $10 · KM 218.1 (1981–1987) | 1661-original.jpg | 1662-original.jpg | Quodlibet | Ninguna | 1986 (rev.) |
| 2756 | $10 · KM 228.2 (1990–2023) | 1119-original.jpg | 1120-original.jpg | Quodlibet | Ninguna | 1990 (rev.) |
| 2834 | $50 · KM 219.2 (1988–2023) | 1701-original.jpg | 1702-original.jpg | Quodlibet | Ninguna | 2008 (rev.) |
| 2302 | $100 · KM 226.2 (1989–2000) | 902-original.jpg | 903-original.jpg | Quodlibet | Ninguna | 1992 (rev.) |
| 2845 | $100 · KM 236 (2001–2022) | 5e67ee0f415902.79285949-original.jpg | 5e67ee0fa47558.19436004-original.jpg | Essor Prof | Ninguna | 2009 (rev.) |
| 2722 | $500 · KM 235 (2000–2023) | 898-original.jpg | 899-original.jpg | Quodlibet | Ninguna | 2008 (rev.) |

Notas:

- Total: 16 imágenes principales (12 de Quodlibet, 4 de Essor Prof).
- El año del ejemplar se lee del atributo `title` de la foto de reverso en la página
  archivada; antes de usar una foto también como foto de año debe verificarse visualmente
  que el año sea legible en la moneda a resolución completa.
- Los créditos aparecen como texto («© Quodlibet», «© Essor Prof»), sin enlace a perfil ni
  a licencia. La API v3 no expone endpoint de usuarios; el contacto es por mensaje privado
  de Numista buscando el nombre exacto del crédito.

## Otras imágenes en las mismas páginas (no son las principales de la API)

- **Excepción licenciada:** en N.º 2845 existe una foto adicional de anverso
  (`1700-*.jpg`) acreditada a **CyrusPamelaOne (CC BY-SA 4.0)**, con enlace a
  `https://creativecommons.org/licenses/by-sa/4.0/deed.en`. Es reutilizable con
  atribución y compartir igual, pero es solo un anverso de variante: no forma pareja con un
  reverso CC y la API no la entrega como foto principal.
- Anversos secundarios sin licencia indicada: DMK Collection (N.º 2842),
  Italiancoincollector (N.º 2756), ZacUK (N.º 2302), adnansami (N.º 2722).
- Ilustraciones de variedades en comentarios, acreditadas en algunos casos a
  Alexandr Prokofyev, sin licencia indicada.

## Mensajes de solicitud de permiso

Enviar por mensaje privado de Numista al usuario cuyo nombre coincide con el crédito.
No usar ninguna imagen hasta recibir respuesta afirmativa. Sustituir los datos entre
corchetes.

### Para Quodlibet (12 imágenes, 6 tipos)

> Subject: Permission request — reuse of your $1/$10/$50/$100/$500 coin photos on Tooltician
>
> Hello Quodlibet,
>
> I run Tooltician (tooltician.com), a free, non-commercial Spanish-language catalogue of
> modern Chilean coins. I am writing about the obverse and reverse photos credited to you
> on Numista for these types:
>
> - 1 Peso (N#1866): photos 1011 / 1012
> - 10 Pesos 1981–1990 (N#2842): photos 1661 / 1662
> - 10 Pesos 1990– (N#2756): photos 1119 / 1120
> - 50 Pesos (N#2834): photos 1701 / 1702
> - 100 Pesos 1981–2000 (N#2302): photos 902 / 903
> - 500 Pesos (N#2722): photos 898 / 899
>
> Would you allow us to display those images (resized and compressed to AVIF/WebP) in the
> corresponding type entries of our catalogue, with the credit «© Quodlibet» and a link to
> the Numista type page? If you agree, please tell me the license you prefer (for example
> CC BY 4.0) or any restriction you want (for example, non-commercial use only).
>
> I will not use the images unless you confirm. Thank you very much.
>
> [Nombre], Tooltician — [URL de contacto]

### Para Essor Prof (4 imágenes, 2 tipos)

> Subject: Permission request — reuse of your 5 Pesos and 100 Pesos coin photos on Tooltician
>
> Hello Essor Prof,
>
> I run Tooltician (tooltician.com), a free, non-commercial Spanish-language catalogue of
> modern Chilean coins. I am writing about the obverse and reverse photos credited to you
> on Numista for these types:
>
> - 5 Pesos (N#2843): photos 1639 / 1640
> - 100 Pesos 2001– (N#2845): photos 5e67ee0f415902.79285949 / 5e67ee0fa47558.19436004
>
> Would you allow us to display those images (resized and compressed to AVIF/WebP) in the
> corresponding type entries of our catalogue, with the credit «© Essor Prof» and a link to
> the Numista type page? If you agree, please tell me the license you prefer (for example
> CC BY 4.0) or any restriction you want (for example, non-commercial use only).
>
> I will not use the images unless you confirm. Thank you very much.
>
> [Nombre], Tooltician — [URL de contacto]

### Versión corta en español (si se prefiere escribir en español)

> Hola [Quodlibet / Essor Prof]:
>
> Administro Tooltician (tooltician.com), un catálogo gratuito y sin fines comerciales de
> monedas chilenas modernas. Te escribo por las fotos de anverso y reverso acreditadas a ti
> en Numista para los tipos [lista]. ¿Nos autorizas a mostrarlas (redimensionadas y
> comprimidas) en las fichas correspondientes, con el crédito «© [autor]» y un enlace a la
> ficha de Numista? Si aceptas, indícanos la licencia que prefieras (por ejemplo, CC BY 4.0)
> o cualquier restricción (por ejemplo, solo uso no comercial).
>
> No las usaremos sin tu confirmación. Muchas gracias.
>
> [Nombre], Tooltician — [URL de contacto]

## Si el permiso llega

1. Guardar la confirmación (captura/texto, fecha y alcance) junto a la ficha del autor.
2. Añadir cada imagen con `PhotoCredit` (autor, licencia o permiso, página de origen
   y crédito visible).
3. Descargar el original, redimensionar/comprimir y verificar visualmente año legible solo
   si además se usará como foto de año.
4. Respetar la licencia indicada (atribución, compartir igual si es CC BY-SA, no comercial
   si se pide).
