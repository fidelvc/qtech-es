Dr. Unslopovich's diagnosis
Verdict: El formulario de contacto da las gracias por una solicitud que no envía a ninguna parte, y la web no ofrece otra forma de escribir a Qtech.
Stack: Astro 7 + islas React, web responsive con tema claro/oscuro (tokens Material Design 3)
Reviewed: Inicio y Contacto, en Chromium con Playwright a 375/768/1280/1920, claro/oscuro, 320 y 640 CSS px (200% de 1280), teclado y probe DOM. Tareas: entender el servicio y solicitar mantenimiento. Detector ejecutado sobre src/ (16 avisos; 1 descartado: hover-no-focus de Header cubierto por :focus-visible global).
Score: 8/24 Intensive care  Task path 0 · Truth 0 · Native fit 3 · States 1 · Access 3 · Specificity 1
Performance: Not profiled. Sin mediciones de LCP/INP/CLS; no se vieron imágenes sin dimensiones en las páginas revisadas.

Critical
- src/components/ContactForm.tsx:28-52 (y src/pages/contacto.astro:15,39) El formulario no envía nada: hace preventDefault, valida, guarda un TODO y llama a setSubmitted(true) (línea 42); después desaparece el formulario y muestra "Hemos validado tu solicitud. El envío del formulario queda pendiente de conectar con el servicio de correo o backend de Qtech." Un submit válido en Playwright generó cero peticiones de red. Mientras tanto, la página promete "Te responderemos lo antes posible" y no hay email, teléfono ni otra vía de contacto en Header, Footer, Layout ni en las páginas revisadas. Quien quiere pedir mantenimiento se queda sin poder contactar. -> Conectar el formulario a un endpoint/servicio real y mostrar éxito solo tras una respuesta 2xx, con estado de envío y error recuperable; mientras no exista backend, no simular el envío: mostrar una vía de contacto real (email/teléfono) y conservar los datos introducidos.

Noticeable
- src/styles/global.css:359-399, src/components/Hero.astro:122-135 y src/pages/index.astro:39-41 El aspecto es de plantilla generada: píldoras de eyebrow en mayúsculas espaciadas con estrella ante cada título ("SERVICIO TÉCNICO ESPECIALIZADO", "SERVICIOS DESTACADOS", "CONTACTO"), y tarjetas de servicio numeradas 01-05 con marcadores decorativos que no son pasos. En Inicio se suma el hero de logo gigante con halo radial, anillo discontinuo, trama de puntos y dos chips flotantes con estrella (Hero.astro:52-70, 234-302), más la banda CTA en degradado azul con estrella de agua (global.css:530-572, index.astro:67-75). Tapando el logo, la home podría ser la de casi cualquier servicio B2B. -> Quitar numeración decorativa y eyebrows en mayúsculas (títulos en sentence case), sustituir los chips flotantes y el halo por contenido real de Qtech (foto de taller/equipo o un dato de servicio concreto) y simplificar la banda CTA; conservar logo y azul de marca.
- src/pages/index.astro:38 + src/components/ServicesList.css:24-28 Las tarjetas de servicios destacados son <li> estáticas sin enlace ni control, pero :hover las eleva (translateY(-3px)) y les añade sombra. Al pasar el ratón parecen pulsables y al hacer clic no ocurre nada. -> Quitar elevación y sombra de hover en tarjetas no interactivas, o convertirlas en enlaces si se decide que naveguen.
- src/components/Header.astro:157-178 En móvil la navegación tiene overflow-x auto, width max-content y scrollbar oculto; a 375 px la lista mide 448 px (medido en 360 de viewport) y "Acerca de" queda fuera de pantalla sin indicio de scroll horizontal. En 320 px quedan ocultos más enlaces. -> Permitir que los enlaces envuelvan a una segunda fila en móvil o mostrar una pista visible de desplazamiento; no ocultar la única señal de que hay más navegación.
- src/components/ContactForm.tsx:23-39, 121-125 La validación muestra un único role="alert" debajo del textarea ("Completa tu nombre, email y mensaje."), sin decir qué campo falla; los inputs no tienen aria-invalid ni aria-describedby, el foco sigue en el botón Enviar y cualquier cambio en un campo borra el error (línea 25), aunque queden otros campos inválidos. Un usuario de teclado o lector de pantalla tiene que recorrer el formulario para localizar el fallo. -> Mensaje junto a cada campo inválido, aria-invalid/aria-describedby enlazados, mover el foco al primer campo con error y limpiar cada error solo al corregir su campo.

Minor
- src/components/ContactForm.css:44-56 Los placeholders usan color-muted al 72% (#77767f sobre #f5f3fa, 4.08:1, por debajo de 4.5:1) y el :focus de los inputs usa un halo del 35% del primario (#bec4ea sobre blanco, 1.71:1); el borde cambia a primario, pero el indicador principal es tenue. -> Subir la opacidad/tono del placeholder y usar un outline de foco sólido con contraste ≥3:1 desde el primario.
- src/pages/index.astro:58-59, src/components/Hero.astro:34-35 y Hero.astro:67 Flechas pegadas a las etiquetas de botones ("Ver todos los servicios →", "Solicitar mantenimiento →") y meta unida con puntos medios ("EMSCulpt · IPL · SHR · Láser"). Son tics de plantilla; el texto del botón ya dice a dónde va. -> Quitar la flecha decorativa de las etiquetas y separar la lista de equipos en texto o columnas.

Ask first
- src/pages/index.astro:38-51 Las cinco tarjetas de servicios destacados no enlazan a /servicios ni a ninguna ficha; ¿deberían ser enlaces? Convertirlas cambia la estructura de navegación y el efecto hover pasaría a tener sentido.

Worth keeping
- El contenido es específico del negocio (EMSculpt, IPL, SHR, láser de diodo, diatermia), sin cifras, testimonios ni logos inventados; conservar el logo de estrella azul y el tono sobrio.
- Base web sólida: enlaces y botones reales, h1 único, labels y autocomplete correctos, :focus-visible global, zoom permitido, sin scroll horizontal entre 320 y 1920 px, fallback global de prefers-reduced-motion, tema claro/oscuro con contraste general bueno y toggle de tema con nombre accesible.
- El detector marcó hover-no-focus en Header.astro:196, pero global.css:304-307 ya pinta :focus-visible en todos los controles (verificado con Tab en la página de contacto).

Not checked
- Performance no perfilado; no hay mediciones de campo ni de laboratorio.
- Solo se revisaron a fondo Inicio y Contacto; /servicios, /productos, /productos/detalle y /acerca-de quedaron fuera del alcance (el detector de src/ sí las escaneó).
- No se probó con lector de pantalla real, dispositivo físico, Safari ni Firefox; solo Chromium/Playwright.
- El probe DOM dejó sin calcular el contraste de 14 elementos en Inicio y 4 en Contacto por fondos/gradientes; se revisaron visualmente las capturas en claro y oscuro, sin sustituir una auditoría WCAG completa.
- No existe .unslop-anything/chart.md; las decisiones de marca se infirieron del logo y los tokens del proyecto.
