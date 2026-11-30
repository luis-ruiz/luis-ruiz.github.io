export const es = {
  intro: {
    words: 'aprender · construir · enseñar',
  },
  method: {
    title: 'Cómo trabajo',
    intro:
      'Un problema entra, se explora antes de tocarlo, las decisiones que no son mías vuelven a quien corresponde, se construye en unidades chicas y se entrega con evidencia. Nada de eso ocurre fuera de los límites y permisos que alguien definió antes.',
    steps: [
      { title: 'Pedido', sub: 'qué hay que lograr' },
      { title: 'Explorar', sub: 'leer antes de tocar' },
      { title: 'Decidir', sub: 'lo tuyo, no lo mío' },
      { title: 'Construir', sub: 'unidades chicas' },
      { title: 'Verificar', sub: 'evidencia, no opinión' },
      { title: 'Entrega', sub: 'probada y documentada' },
    ],
    edges: ['entender', 'acordar', 'acotar', 'medir', 'pasa'],
    retry: 'si no pasa, vuelve',
    owner: 'no me corresponde',
    band: 'límites y permisos',
  },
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
      '+25 años construyendo tecnología para la {rotate}. Hoy en el cruce entre IA, equipos autónomos de agentes y sistemas que realmente importan.',
    // La palabra que rota: variantes verdaderas, de largo parecido, para que el
    // párrafo no se reacomode en cada cambio.
    rotate: ['educación', 'enseñanza', 'formación'],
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
    previous: 'Fotografía anterior',
    next: 'Fotografía siguiente',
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
