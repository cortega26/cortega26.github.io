# Numismática — permisos para fotografías de errores

Las fotos de prensa y redes sociales **no se copian** en el sitio sin autorización. Para los casos
chilenos sin foto licenciada se enlaza la fuente original y se invita a enviar una foto propia
desde `/es/numismatica/#aportar`.

## Qué se puede publicar

- Fotos propias del remitente (con confirmación explícita de autoría).
- Fotos con **licencia libre comercial** (CC0, dominio público, CC BY, CC BY-SA) verificable en
  su página de origen.
- Fotos con **permiso escrito del autor** para usarlas en tooltician.com, con crédito y licencia
  indicados en la ficha y en `/es/numismatica/metodologia/`.

No se publican capturas de redes, notas de prensa ni imágenes de terceros “citando la fuente”:
eso se resuelve con un enlace a la publicación original.

## Plantilla de solicitud (DM o correo)

> Hola [nombre]:
>
> Soy Carlos Ortega, de Tooltician (tooltician.com). Estoy ampliando la guía de errores de
> monedas chilenas en https://tooltician.com/es/numismatica/errores/ y vi tu foto del
> [moneda/error y año] en [enlace a la publicación].
>
> ¿Me autorizas a usar esa fotografía —o una versión recortada y optimizada en AVIF/WebP— en esa
> página, acreditándote como autor y enlazando a tu publicación? Si prefieres otra licencia o
> solo una de las caras, me adapto a lo que indiques.
>
> Si no puedes o no quieres, no hay problema: dejo solo el enlace a tu publicación.
>
> Gracias por el trabajo de difusión numismática.
>
> Carlos Ortega
> carlos@tooltician.com

## Checklist al recibir una respuesta

1. Guardar el permiso (correo o captura del DM) fuera del repositorio público.
2. Anotar autor, enlace original, fecha y alcance del permiso (página, formato, crédito).
3. Optimizar a AVIF/WebP en `public/images/numismatica/errores/` sin alterar el contenido
   numismático de la pieza.
4. Registrar la foto en `coinErrors` con `credit`, `license`, `sourcePage`; si es de un caso
   chileno marcar `chileCase: true` y evitar `illustrative`.
5. Actualizar créditos en `src/pages/es/numismatica/metodologia/index.astro` (se listan solos
   desde `coinErrors`) y correr `npm run build && npm test`.

## Casos chilenos aún sin foto licenciada

- `$100` de 2006 con leyenda deformada («República de Chiif»).
- `$500` bimetálico con «huevo frito» (hoy hay ilustración extranjera).
- `$10` de 1981–1982 descentrado (hoy hay ilustración extranjera).
- `$500` con cospel de un solo metal, núcleo descentrado y canto desnivelado (ilustraciones
  extranjeras cuando aplica).
- `$10` de 2000 «O’Higgins llorón» (rotura de cuño).

Prioridad de contacto: **Error Coins Chile**, **ShotCoin**, autores de notas de ADN Radio,
Meganoticias, AS Chile y BioBioChile, y coleccionistas de ANUCH que publiquen fotos propias.
