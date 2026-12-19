Dr. Unslopovich's diagnosis
Veredicto: La web ya permite contactar por WhatsApp, pero el formulario pide resolver una suma para algo que no envía a ningún servidor y el aspecto sigue siendo de plantilla.
Stack: Astro 7 + islas React, web responsive con tema claro/oscuro (tokens Material Design 3)
Reviewed: Seguimiento de Inicio y Contacto (última visita 2026-12-19-1858-inicio-contacto), en Chromium con Playwright a 375/768/1280/1920, claro/oscuro, 320 y 640 CSS px (200% de 1280), teclado y probe DOM. Tareas: entender el servicio y solicitar mantenimiento. Detector ejecutado sobre src/ (22 avisos; 3 descartados por :focus-visible global: Header.astro:196, Footer.astro:87, contacto.astro:169).
Score: 15/24 Admitted  Task path 3 · Truth 4 · Native fit 3 · States 2 · Access 2 · Specificity 1
Performance: Not profiled. Sin mediciones de LCP/INP/CLS; el iframe perezoso de Google Maps añade peticiones a maps.google.com, maps.gstatic.com y maps.googleapis.com, impacto sin medir.

Critical
- Ninguno. El bloqueo anterior queda resuelto: el formulario ya no simula un envío; prepara un mensaje de WhatsApp y la página ofrece enlace directo, horario, dirección y mapa.

Noticeable
- src/components/ContactForm.tsx:23,28-33,57-60,193-209 (y src/pages/contacto.astro:70-77) La suma anti-spam es un control solo de cliente sobre un formulario que no envía nada a un servidor: el enlace directo de WhatsApp (contacto.astro:70) se salta la comprobación y el honeypot ya está (ContactForm.tsx:43-45). Para una persona añade un paso y carga cognitiva (barrera para usuarios con dificultades para hacer cálculos) sin frenar spam real. -> Quitar la suma y dejar el honeypot; si algún día hay backend, poner una protección real del lado servidor.
- src/styles/global.css:359-399, src/components/Hero.astro:122-135, src/pages/index.astro:39-41, src/components/ContactForm.css:19-25 El aspecto de plantilla sigue: eyebrows en mayúsculas espaciadas con estrella ante cada sección ("CONTACTO", "SERVICIOS DESTACADOS", "UBICACIÓN" y el nuevo "CONTACTO POR WHATSAPP"), tarjetas numeradas 01-05 que no son pasos, hero de logo gigante con halo/anillo/trama/chips flotantes (Hero.astro:52-70,234-302) y banda CTA en degradado azul con estrella de agua (global.css:530-572, index.astro:67-75). La página de contacto añade cinco tarjetas de info con borde y sombra (contacto.astro:138-152) y otra tarjeta con el mapa. Tapando el logo, cualquier servicio B2B podría usar el mismo esqueleto. -> Pasar títulos y eyebrows a sentence case sin píldora, quitar números decorativos, sustituir los chips flotantes y el halo por contenido real de Qtech y reducir las tarjetas de info a una lista sobria; conservar logo y azul de marca.
- src/pages/index.astro:38 + src/components/ServicesList.css:24-28 Las tarjetas de servicios destacados siguen siendo <li> estáticas sin enlace ni control, pero :hover las eleva (translateY(-3px)) y les añade sombra. Parecen pulsables y al hacer clic no ocurre nada. -> Quitar la elevación y la sombra de hover en tarjetas no interactivas, o convertirlas en enlaces si se decide que naveguen.
- src/components/Header.astro:157-178 La navegación móvil sigue con overflow-x auto, width max-content y scrollbar oculto; a 375 px la lista mide 448 px y "Acerca de" queda fuera de pantalla sin indicio de scroll horizontal. En 320 px se ocultan más enlaces. -> Permitir que los enlaces envuelvan a una segunda fila en móvil o mostrar una pista visible de desplazamiento.
- src/components/ContactForm.tsx:35-38,47-60,89-96,231-235 La gestión de errores y foco del formulario sigue incompleta: un único role="alert" debajo del formulario sin decir qué campo falla, inputs sin aria-invalid ni aria-describedby, el foco se queda en el botón Enviar y cualquier cambio en un campo borra el error aunque queden otros campos inválidos. Tras un envío válido, el formulario se sustituye por "Mensaje preparado" y document.activeElement pasa a ser <body> (medido en Playwright), perdiendo el foco de teclado. -> Mensajes junto a cada campo inválido con aria-invalid/aria-describedby, foco al primer campo con error, limpiar solo el error de su campo y mover el foco al encabezado de "Mensaje preparado" (tabindex="-1") o al enlace de WhatsApp.
- src/components/Footer.astro:75-108 y 92-108, src/pages/contacto.astro:56-66 El nuevo botón de WhatsApp del footer usa texto blanco de 13,44 px sobre #1f9d55: 3,49:1, por debajo de 4,5:1, y aparece en todas las páginas. Además, "Términos y condiciones" y "Política de privacidad" miden 21 px de alto y los enlaces de dirección y WhatsApp de contacto 18 px, por debajo del objetivo mínimo de 24 px. -> Oscurecer el verde (por ejemplo #167a42 da 5,39:1) y dar min-height/padding suficiente (≥24-44 px) a los enlaces legales y de contacto.

Minor
- src/components/ContactForm.css:67-80 Los placeholders siguen al 72% de color-muted (#77767f sobre #f5f3fa, 4,08:1) y el foco de los inputs usa un halo del 35% del primario (#bec4ea sobre blanco, 1,71:1); el borde cambia a primario, pero el indicador principal es tenue. -> Subir el contraste del placeholder y usar un outline de foco sólido ≥3:1.
- src/pages/index.astro:58-59, src/components/Hero.astro:34-35,67 Siguen las flechas pegadas a etiquetas ("Ver todos los servicios →", "Solicitar mantenimiento →") y la meta con puntos medios ("EMSCulpt · IPL · SHR · Láser"). -> Quitar la flecha decorativa y separar la lista de equipos en texto o columnas.
- src/pages/contacto.astro:60-77,115-122, src/components/Footer.astro:19-31, src/components/ContactForm.tsx:237-239 La página de contacto repite cinco acciones de WhatsApp (enlace de número, botón directo, envío del formulario, botón del mapa y botón del footer). Compiten entre sí y hacen menos clara la acción principal. -> Dejar una acción primaria por bloque y convertir el número en texto o enlace secundario.

Ask first
- src/pages/index.astro:38-51 Las cinco tarjetas de servicios destacados no enlazan a /servicios ni a ninguna ficha; ¿deberían ser enlaces? Convertirlas cambia la estructura de navegación y el hover pasaría a tener sentido.

Worth keeping
- El formulario ya es honesto: arma la URL https://wa.me/34662930058?text=... (verificado con un envío completo), dice "Mensaje preparado" y aclara que hay que pulsar enviar en el chat de WhatsApp; no afirma que la solicitud esté enviada. Conservar ese texto y flujo.
- Añadidos útiles y verificados: horario, dirección, enlace y mapa de Google con title, enlaces legales, política de privacidad coherente con que el formulario no envía datos a servidores, y consentimiento con enlace que abre privacidad sin marcar la casilla.
- Base web sólida: enlaces y botones reales, h1 único, labels y autocomplete correctos, :focus-visible global, zoom permitido, sin scroll horizontal entre 320 y 1920 px, fallback de prefers-reduced-motion, tema claro/oscuro y toggle accesible. El contraste general sigue bien salvo el botón verde del footer.
- El detector marcó hover-no-focus en Header.astro:196, Footer.astro:87 y contacto.astro:169, pero global.css:304-307 ya pinta :focus-visible en todos los controles (verificado con Tab).

Not checked
- Performance no perfilado; sin mediciones de campo ni laboratorio. El mapa se carga con loading="lazy" y solo apareció tras hacer scroll; las capturas full-page sin scroll lo muestran vacío por eso, no por un fallo.
- Las nuevas /privacidad y /terminos no se revisaron a fondo como pantallas; tampoco /servicios (incluida la lista de precios), /productos, /productos/detalle ni /acerca-de. El detector sí escaneó todo src/.
- No se probó con lector de pantalla real, dispositivo físico, Safari ni Firefox; solo Chromium/Playwright.
- El probe DOM dejó sin calcular el contraste de elementos sobre fondos con gradiente; se revisaron las capturas en claro y oscuro y se midieron los tokens principales, sin sustituir una auditoría WCAG completa.
- No existe .unslop-anything/chart.md; las decisiones de marca se infirieron del logo y los tokens del proyecto.

Task path 0 -> 3
Truth 0 -> 4
Native fit 3 -> 3
States and input 1 -> 2
Access 3 -> 2
Specificity 1 -> 1
