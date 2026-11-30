export const es = {
  meta: {
    title: 'Luis Ruiz — Director de Desarrollo de Software & Entusiasta de TI',
    description:
      '+25 años construyendo tecnología para la educación. IA, equipos autónomos de agentes y sistemas que realmente importan.',
  },
  nav: {
    label: 'Secciones',
    skills: 'Habilidades',
    photography: 'Fotografía',
    about: 'Sobre mí',
  },
  hero: {
    name: 'Luis Ruiz',
    title: 'Director de Desarrollo de Software & Entusiasta de TI',
    passion:
      '+25 años construyendo tecnología para la educación. Hoy en el cruce entre IA, equipos autónomos de agentes y sistemas que realmente importan.',
    cta: 'Ver habilidades',
  },
  skills: {
    title: 'Habilidades',
    intro: 'Frontend, backend, cloud y datos, e inteligencia artificial.',
    narrative:
      'En la intersección entre la inteligencia artificial, los equipos autónomos de agentes y la tecnología educativa. Construyo sistemas que no solo funcionan — transforman cómo aprendemos y enseñamos.',
    categories: {
      frontend: 'Frontend',
      backend: 'Backend',
      cloud: 'Cloud & Datos',
      ai: 'IA & ML',
    },
  },
  photography: {
    title: 'Fotografía',
    intro:
      'Capturo momentos que cuentan historias. La fotografía en blanco y negro me permite enfocarme en lo esencial: luz, forma y emoción.',
    close: 'Cerrar',
    // Alt de las seis fotos, en el orden del grid de SectionPhotography.
    // Solo lo visible en el cuadro: sin lugares, fechas ni datos de cámara.
    photos: [
      'Sendero de tierra que serpentea entre matorral abierto hacia el horizonte, bajo un cielo lleno de nubes',
      'Lago en calma que refleja cumbres escarpadas entre niebla baja y coníferas',
      'Oleaje rompiendo sobre rocas oscuras al pie de un acantilado, bajo nubes de tormenta',
      'Luz de sol filtrándose entre un bosque brumoso de troncos altos y helechos',
      'Árbol seco solitario sobre tierra agrietada, bajo un cielo cargado',
      'Sol bajo sobre cumbres escarpadas y un valle lleno de nubes, con rocas en primer plano',
    ],
  },
  playground: {
    title: 'El modelo en tu navegador',
    intro:
      'Una demostración honesta del trabajo con IA: un modelo de 0,5 mil millones de parámetros corre dentro de tu navegador y responde solo con lo que este sitio cuenta de mí. No hay servidor detrás; solo tu GPU.',
    unsupported:
      'Tu navegador no soporta WebGPU, así que el modelo no puede correr aquí. Chrome, Edge, Firefox (en escritorio) y Safari 26 sí lo traen; esta demostración no ofrece alternativa.',
    startButton:
      'Descargar el modelo (~276 MB) y ejecutarlo aquí',
    downloadNote:
      'Se descarga una sola vez y queda en la caché de tu navegador. Durante la descarga no se envía nada: la respuesta se genera en tu máquina.',
    loading: 'Preparando el modelo…',
    inputLabel: 'Tu pregunta',
    inputPlaceholder: '¿Qué tecnología usa? ¿Qué fotografía?',
    askButton: 'Preguntar',
    stopButton: 'Detener',
    thinking: 'Generando…',
    errorDevice:
      'La GPU perdió el dispositivo y la generación se detuvo. Recarga la página para reintentar.',
    errorMemory:
      'La GPU se quedó sin memoria para correr el modelo en esta máquina.',
    errorQuota:
      'Tu navegador no tiene almacenamiento suficiente para guardar el modelo. Libera espacio y reintenta.',
    errorGeneric: 'Algo falló al ejecutar el modelo.',
    errorDetailLabel: 'Detalle técnico:',
    firstTokenLabel: 'Primer token',
    tokensPerSecLabel: 'tokens/s',
    contextNote:
      'Las respuestas salen únicamente del texto curado de este sitio; si algo no está ahí, el modelo dice que no lo sabe.',
    attribution:
      'Modelo: Qwen2.5-0.5B-Instruct (Apache-2.0), ejecutado en tu navegador con WebLLM.',
    privacy: 'Nada sale de tu navegador: ni la pregunta ni la respuesta tocan un servidor.',
  },
  about: {
    title: 'Sobre mí',
    body: 'Más de 25 años en tecnología, siempre cerca de la educación. He liderado equipos de desarrollo, diseñado arquitecturas y construido plataformas que impactan a millones de estudiantes. Hoy exploro el cruce entre inteligencia artificial y equipos autónomos de agentes — porque creo que el futuro del software está en sistemas que piensan, colaboran y evolucionan.',
  },
  footer: {
    linkedin: 'LinkedIn',
    github: 'GitHub',
  },
  a11y: {
    skipToContent: 'Saltar al contenido',
  },
};
