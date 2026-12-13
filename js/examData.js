// ============================================================================
// ANATOMÍA PLAY - Datos del Examen Real (Págs. 40, 41, 42 y 43 del libro)
// Aparato locomotor, tipos de huesos/músculos, articulaciones, cartílagos,
// tendones, enfermedades del sistema nervioso, lesiones y hábitos saludables.
// ============================================================================
window.AnatomiaApp = window.AnatomiaApp || {};

(function (App) {
  'use strict';

  // ==================== 1. CONSULTA MÉDICA (Pág. 42) ====================
  var MEDICAL_CONDITIONS = [
    {
      id: 'parkinson',
      name: 'Parkinson',
      system: 'Sistema nervioso',
      category: 'Enfermedad neurodegenerativa',
      icon: '🧠',
      definition: 'Se debe a la muerte de neuronas, que puede dar lugar a la dificultad de movimiento y a la descoordinación.',
      trick: 'Parkinson = muerte de neuronas → dificultad de MOVIMIENTO y DESCOORDINACIÓN.',
      cases: [
        'Un abuelo nota que le cuesta iniciar los movimientos, le tiemblan las manos y tiene descoordinación porque ha perdido neuronas.',
        'En el hospital explican que esta enfermedad neurodegenerativa provoca dificultad de movimiento y descoordinación por muerte de neuronas.'
      ]
    },
    {
      id: 'alzheimer',
      name: 'Alzheimer',
      system: 'Sistema nervioso',
      category: 'Enfermedad neurodegenerativa',
      icon: '🧩',
      definition: 'Se produce por la muerte de neuronas, que causa la pérdida progresiva de memoria.',
      trick: 'Alzheimer = muerte de neuronas → pérdida progresiva de MEMORIA.',
      cases: [
        'Una paciente mayor empieza a olvidar cosas recientes y tiene una pérdida progresiva de memoria causada por la muerte de neuronas.',
        'Enfermedad neurodegenerativa provocada por la muerte de neuronas cuyo síntoma principal es la pérdida progresiva de memoria.'
      ]
    },
    {
      id: 'meningitis',
      name: 'Meningitis',
      system: 'Sistema nervioso',
      category: 'Enfermedad infecciosa',
      icon: '🦠',
      definition: 'Es una inflamación de las meninges, las membranas que protegen el cerebro y la médula espinal, por causa de algunos microorganismos.',
      trick: 'MENING-itis = inflamación de las MENINGES causada por microorganismos (infecciosa).',
      cases: [
        'Un paciente llega con fiebre alta porque unos microorganismos han inflamado las meninges que protegen el cerebro y la médula espinal.',
        'Enfermedad infecciosa que consiste en la inflamación de las membranas protectoras del cerebro y la médula espinal.'
      ]
    },
    {
      id: 'ictus',
      name: 'Ictus',
      system: 'Sistema nervioso',
      category: 'Enfermedad vascular',
      icon: '🩸',
      definition: 'Aparece cuando la sangre no llega bien a una parte del encéfalo, normalmente porque un vaso sanguíneo se obstruye o se rompe.',
      trick: 'Ictus = enfermedad VASCULAR (un vaso sanguíneo del encéfalo se obstruye o se rompe).',
      cases: [
        'De repente un vaso sanguíneo se obstruye y la sangre deja de llegar bien a una parte del encéfalo del paciente.',
        'Enfermedad vascular del sistema nervioso causada porque un vaso sanguíneo se rompe o se tapona e impide que llegue sangre al encéfalo.'
      ]
    },
    {
      id: 'tetraplejia',
      name: 'Tetraplejia',
      system: 'Sistema nervioso',
      category: 'Lesión del sistema nervioso',
      icon: '🦽',
      definition: 'Es una lesión en la médula espinal causada con frecuencia por accidentes graves (caídas o accidentes de tráfico). Provoca pérdida de movimiento y sensibilidad en brazos y piernas.',
      trick: 'TETRA = 4 extremidades (pérdida de movimiento y sensibilidad en brazos y piernas por lesión medular).',
      cases: [
        'Tras una caída muy grave con daño en la médula espinal, el paciente pierde el movimiento y la sensibilidad tanto en brazos como en piernas.',
        'Lesión de la médula espinal causada frecuentemente por accidentes de tráfico o caídas que afecta a brazos y piernas.'
      ]
    },
    {
      id: 'fractura',
      name: 'Fractura',
      system: 'Aparato locomotor',
      category: 'Lesión del aparato locomotor',
      icon: '🦴',
      definition: 'Se produce cuando un hueso se rompe debido a un golpe fuerte o una caída. También puede suceder que el hueso se fisure sin llegar a romperse.',
      trick: 'FRACTURA = HUESO roto o fisurado (ej. fractura de radio por una caída).',
      cases: [
        'Una niña se cae del patinete con un golpe fuerte y en la radiografía se ve que se ha roto el hueso radio.',
        'Un hueso sufre una grieta o fisura tras una caída fuerte, aunque no se ha llegado a partir del todo.'
      ]
    },
    {
      id: 'esguince',
      name: 'Esguince',
      system: 'Aparato locomotor',
      category: 'Lesión del aparato locomotor',
      icon: '🦶',
      definition: 'Consiste en la rasgadura o rotura de un ligamento en las articulaciones de los tobillos, las rodillas o las muñecas.',
      trick: 'ESGUINCE = rasgadura o rotura de un LIGAMENTO en tobillo, rodilla o muñeca.',
      cases: [
        'Jugando al baloncesto pisa mal al aterrizar y sufre la rasgadura de un ligamento en la articulación del tobillo.',
        'Al apoyarse mal sobre la mano, se rasga un ligamento de la articulación de la muñeca.'
      ]
    },
    {
      id: 'tendinitis',
      name: 'Tendinitis',
      system: 'Aparato locomotor',
      category: 'Lesión del aparato locomotor',
      icon: '🔥',
      definition: 'Es la inflamación de un tendón causada por movimientos repetitivos o esfuerzos excesivos. Provoca dolor y dificultad de movimiento.',
      trick: 'TENDIN-itis = inflamación de un TENDÓN por movimientos repetitivos o esfuerzos excesivos.',
      cases: [
        'Un tenista entrena demasiadas horas repitiendo el mismo golpe y se le inflama un tendón del codo, causándole dolor al moverlo.',
        'Después de muchos esfuerzos excesivos y movimientos repetitivos, aparece dolor porque un tendón está inflamado.'
      ]
    }
  ];

  // ==================== 2. CLASIFICADOR EXPRESS (4 mazos del libro) ====================
  var CLASSIFIER_DECKS = [
    {
      id: 'huesos_esqueleto',
      title: '🦴 Tipos de huesos y esqueleto',
      subtitle: 'Clasifica huesos largos, cortos y planos + piezas del esqueleto (Pág. 40)',
      buckets: [
        { id: 'largo', label: 'Hueso largo', icon: '📏', color: 'sky' },
        { id: 'corto', label: 'Hueso corto', icon: '🎲', color: 'amber' },
        { id: 'plano', label: 'Hueso plano', icon: '🛡️', color: 'purple' }
      ],
      cards: [
        { text: 'Fémur', answer: 'largo', explain: 'El fémur es el ejemplo principal de hueso largo del libro.' },
        { text: 'Falanges de la mano', answer: 'corto', explain: 'Las falanges de manos y pies son ejemplos de huesos cortos en el libro.' },
        { text: 'Cráneo', answer: 'plano', explain: 'El cráneo es un hueso plano que protege el cerebro.' },
        { text: 'Costillas', answer: 'plano', explain: 'Las costillas son huesos planos que protegen el corazón y los pulmones.' },
        { text: 'Falanges del pie', answer: 'corto', explain: 'Las falanges de los pies son huesos cortos.' },
        { text: 'Húmero', answer: 'largo', explain: 'El húmero es un hueso largo situado en la parte superior del brazo.' },
        { text: 'Tibia', answer: 'largo', explain: 'La tibia es un hueso largo de la pierna.' },
        { text: 'Omóplato', answer: 'plano', explain: 'El omóplato (escápula) es un hueso plano y triangular de la espalda.' },
        { text: 'Esternón', answer: 'plano', explain: 'El esternón es un hueso plano en el centro del pecho.' },
        { text: 'Radio', answer: 'largo', explain: 'El radio es un hueso largo del antebrazo.' },
        { text: 'Peroné', answer: 'largo', explain: 'El peroné es un hueso largo y fino de la pierna.' },
        { text: 'Vértebras', answer: 'corto', explain: 'Las vértebras son huesos cortos apilados que forman la columna vertebral.' }
      ]
    },
    {
      id: 'tipos_musculos',
      title: '💪 Tipos de músculos (Tabla pág. 41)',
      subtitle: 'Clasifica exactamente como en la tabla de tu libro: Largos, Cortos, Anchos o Planos',
      buckets: [
        { id: 'largos', label: 'Largos', icon: '📏', color: 'sky' },
        { id: 'cortos', label: 'Cortos', icon: '🤏', color: 'amber' },
        { id: 'anchos', label: 'Anchos', icon: '👐', color: 'coral' },
        { id: 'planos', label: 'Planos', icon: '🧱', color: 'emerald' }
      ],
      cards: [
        { text: 'Cuádriceps', answer: 'largos', explain: 'En la tabla del libro, el cuádriceps es un músculo LARGO.' },
        { text: 'Bíceps', answer: 'largos', explain: 'El bíceps es un músculo LARGO del brazo.' },
        { text: 'Tríceps', answer: 'largos', explain: 'El tríceps es un músculo LARGO de la parte trasera del brazo.' },
        { text: 'Músculos de la mano', answer: 'cortos', explain: 'Los músculos de la mano son músculos CORTOS.' },
        { text: 'Músculos del pie', answer: 'cortos', explain: 'Los músculos del pie son músculos CORTOS.' },
        { text: 'Músculos de la mandíbula (Masetero)', answer: 'cortos', explain: 'Los músculos de la mandíbula son músculos CORTOS.' },
        { text: 'Pectorales', answer: 'anchos', explain: 'Según tu libro, los pectorales son músculos ANCHOS.' },
        { text: 'Abdominales', answer: 'planos', explain: 'Según tu libro, los abdominales son músculos PLANOS.' }
      ]
    },
    {
      id: 'enfermedades_lesiones',
      title: '🩺 Enfermedades y Lesiones (Pág. 42)',
      subtitle: '¿Es del Sistema Nervioso o una Lesión del Aparato Locomotor?',
      buckets: [
        { id: 'neuro', label: 'S. Nervioso · Neurodegenerativa', icon: '🧠', color: 'purple' },
        { id: 'nerv_otra', label: 'S. Nervioso · Infecciosa / Vascular / Lesión', icon: '⚡', color: 'sky' },
        { id: 'locomotor', label: 'Lesión del Aparato Locomotor', icon: '🦴', color: 'coral' }
      ],
      cards: [
        { text: 'Parkinson', answer: 'neuro', explain: 'Enfermedad neurodegenerativa causada por muerte de neuronas (dificultad de movimiento).' },
        { text: 'Alzheimer', answer: 'neuro', explain: 'Enfermedad neurodegenerativa causada por muerte de neuronas (pérdida de memoria).' },
        { text: 'Meningitis', answer: 'nerv_otra', explain: 'Enfermedad INFECCIOSA del sistema nervioso (inflamación de las meninges).' },
        { text: 'Ictus', answer: 'nerv_otra', explain: 'Enfermedad VASCULAR del sistema nervioso (falta de sangre en el encéfalo).' },
        { text: 'Tetraplejia', answer: 'nerv_otra', explain: 'LESIÓN del sistema nervioso (daño en la médula espinal).' },
        { text: 'Fractura', answer: 'locomotor', explain: 'Lesión del aparato locomotor: rotura o fisura de un hueso.' },
        { text: 'Esguince', answer: 'locomotor', explain: 'Lesión del aparato locomotor: rasgadura o rotura de un ligamento.' },
        { text: 'Tendinitis', answer: 'locomotor', explain: 'Lesión del aparato locomotor: inflamación de un tendón por esfuerzo repetitivo.' }
      ]
    },
    {
      id: 'habitos_saludables',
      title: '🌟 Hábitos Saludables (Pág. 43)',
      subtitle: 'Distingue hábitos físicos (nervios y aparato locomotor), equilibrio emocional y malos hábitos',
      buckets: [
        { id: 'fisica', label: 'Salud Física (Cuerpo y Nervios)', icon: '🏃', color: 'emerald' },
        { id: 'emocional', label: 'Equilibrio Emocional', icon: '💛', color: 'amber' },
        { id: 'malo', label: '¡Mal hábito! (Evitar)', icon: '🚫', color: 'coral' }
      ],
      cards: [
        { text: 'Dormir las horas suficientes cada noche', answer: 'fisica', explain: 'Permite que el sistema nervioso descanse y el cuerpo se recupere.' },
        { text: 'Practicar ejercicio físico con regularidad', answer: 'fisica', explain: 'Fortalece músculos y huesos y mejora la coordinación.' },
        { text: 'Mantener la espalda recta y llevar bien la mochila', answer: 'fisica', explain: 'Protege la columna vertebral frente a dolores y lesiones.' },
        { text: 'Dedicar tiempo diario a leer, deporte o jugar sin pantallas', answer: 'emocional', explain: 'Gestionar el tiempo libre y el uso de tecnología protege el equilibrio emocional.' },
        { text: 'Confiar en uno mismo y aprender de los errores', answer: 'emocional', explain: 'Fomenta la autoestima y la seguridad personal.' },
        { text: 'Reconocer, expresar y respetar las emociones con empatía', answer: 'emocional', explain: 'La empatía nos ayuda a ponernos en el lugar de otras personas.' },
        { text: 'Cargar la mochila muy pesada en un solo hombro', answer: 'malo', explain: '¡Mal hábito! Puede dañar tu espalda y columna vertebral.' },
        { text: 'Quedarse hasta muy tarde con pantallas sin dormir bien', answer: 'malo', explain: 'Impide que el sistema nervioso descanse y daña el equilibrio emocional.' },
        { text: 'Burlarse de los errores propios o de un compañero', answer: 'malo', explain: 'Daña la autoestima y va en contra de la empatía y el respeto.' }
      ]
    }
  ];

  // ==================== 3. TEORÍA EXPRESS: V/F + COMPLETA EL HUECO ====================
  var THEORY_QUESTIONS = [
    // --- Verdadero / Falso ---
    {
      kind: 'tf',
      topic: 'El esqueleto (Pág. 40)',
      statement: 'En el cuerpo humano hay 206 huesos, que son duros y rígidos.',
      isTrue: true,
      explain: '¡Verdadero! El esqueleto adulto tiene 206 huesos duros y rígidos.'
    },
    {
      kind: 'tf',
      topic: 'El esqueleto (Pág. 40)',
      statement: 'Las articulaciones del cráneo son articulaciones móviles porque permiten movimientos muy amplios.',
      isTrue: false,
      explain: '¡Falso! Las articulaciones del cráneo son INMÓVILES o FIJAS para dar estabilidad. Móviles son la rodilla o el codo.'
    },
    {
      kind: 'tf',
      topic: 'El esqueleto (Pág. 40)',
      statement: 'Los cartílagos son más flexibles que los huesos y forman la parte externa de las orejas y la nariz.',
      isTrue: true,
      explain: '¡Verdadero! Además recubren los extremos de los huesos en las articulaciones.'
    },
    {
      kind: 'tf',
      topic: 'La musculatura (Pág. 41)',
      statement: 'El sistema muscular está compuesto por más de 600 músculos.',
      isTrue: true,
      explain: '¡Verdadero! Tenemos más de 600 músculos y 206 huesos.'
    },
    {
      kind: 'tf',
      topic: 'La musculatura (Pág. 41)',
      statement: 'Los tendones son los tejidos resistentes que unen los músculos a los huesos.',
      isTrue: true,
      explain: '¡Verdadero! Los tendones unen músculo con hueso (y los ligamentos unen hueso con hueso en las articulaciones).'
    },
    {
      kind: 'tf',
      topic: 'La musculatura (Pág. 41)',
      statement: 'Al contraerse, los músculos se alargan, y al relajarse se encogen.',
      isTrue: false,
      explain: '¡Falso! Es justo al revés: al CONTRAERSE se encogen, y al RELAJARSE se alargan.'
    },
    {
      kind: 'tf',
      topic: 'Enfermedades (Pág. 42)',
      statement: 'Tanto el Parkinson como el Alzheimer se producen por la muerte de neuronas.',
      isTrue: true,
      explain: '¡Verdadero! Ambas son enfermedades neurodegenerativas causadas por muerte de neuronas.'
    },
    {
      kind: 'tf',
      topic: 'Enfermedades (Pág. 42)',
      statement: 'La meningitis es una enfermedad vascular producida porque un vaso sanguíneo se rompe.',
      isTrue: false,
      explain: '¡Falso! Eso es el ICTUS. La meningitis es una enfermedad INFECCIOSA (inflamación de las meninges por microorganismos).'
    },
    {
      kind: 'tf',
      topic: 'Lesiones (Pág. 42)',
      statement: 'Un esguince ocurre cuando un hueso se rompe por completo debido a una caída.',
      isTrue: false,
      explain: '¡Falso! Cuando un hueso se rompe es una FRACTURA. El esguince es la rasgadura o rotura de un LIGAMENTO.'
    },
    {
      kind: 'tf',
      topic: 'Lesiones (Pág. 42)',
      statement: 'La tendinitis es la inflamación de un tendón causada por movimientos repetitivos o esfuerzos excesivos.',
      isTrue: true,
      explain: '¡Verdadero! Provoca dolor y dificultad de movimiento.'
    },
    {
      kind: 'tf',
      topic: 'Hábitos saludables (Pág. 43)',
      statement: 'Dormir lo suficiente permite que el sistema nervioso descanse y ayuda al cuerpo a recuperarse.',
      isTrue: true,
      explain: '¡Verdadero! Es uno de los 3 hábitos clave para el sistema nervioso y locomotor.'
    },
    {
      kind: 'tf',
      topic: 'Equilibrio emocional (Pág. 43)',
      statement: 'La empatía es la capacidad de ponernos en el lugar de otras personas.',
      isTrue: true,
      explain: '¡Verdadero! Reconocer, expresar y respetar las emociones es clave para relacionarnos con empatía.'
    },

    // --- Completa el hueco (Frases clave del examen) ---
    {
      kind: 'cloze',
      topic: 'Aparato locomotor (Pág. 40)',
      sentence: 'El aparato locomotor está compuesto por dos partes principales: el _____ y la _____.',
      options: ['esqueleto y la musculatura', 'cerebro y los pulmones', 'cartílago y los tendones', 'cráneo y la columna'],
      correctIndex: 0,
      explain: 'El aparato locomotor está formado por el esqueleto (sistema óseo) y la musculatura (sistema muscular).'
    },
    {
      kind: 'cloze',
      topic: 'Aparato locomotor (Pág. 40)',
      sentence: 'El aparato locomotor ejecuta el movimiento en respuesta a lo que ordena el _____.',
      options: ['sistema nervioso', 'aparato digestivo', 'esqueleto externo', 'cartílago'],
      correctIndex: 0,
      explain: 'El sistema nervioso envía las órdenes (por nervios motores) y el aparato locomotor ejecuta el movimiento.'
    },
    {
      kind: 'cloze',
      topic: 'Articulaciones (Pág. 40)',
      sentence: 'Las articulaciones _____ permiten movimientos amplios y flexibles, como la rodilla y el codo.',
      options: ['móviles', 'inmóviles o fijas', 'planas', 'vasculares'],
      correctIndex: 0,
      explain: 'Articulaciones móviles = rodilla y codo. Articulaciones inmóviles o fijas = cráneo.'
    },
    {
      kind: 'cloze',
      topic: 'La musculatura (Pág. 41)',
      sentence: 'La contracción de los músculos está controlada de forma voluntaria por el sistema nervioso central mediante los _____.',
      options: ['nervios motores', 'ligamentos', 'cartílagos', 'glóbulos rojos'],
      correctIndex: 0,
      explain: 'Los músculos responden a los impulsos que llegan a través de los nervios motores.'
    },
    {
      kind: 'cloze',
      topic: 'Enfermedades (Pág. 42)',
      sentence: 'El _____ aparece cuando la sangre no llega bien a una parte del encéfalo porque un vaso sanguíneo se obstruye o se rompe.',
      options: ['ictus', 'Alzheimer', 'esguince', 'Parkinson'],
      correctIndex: 0,
      explain: 'El ictus es una enfermedad vascular del sistema nervioso.'
    },
    {
      kind: 'cloze',
      topic: 'Lesiones (Pág. 42)',
      sentence: 'La _____ es una lesión en la médula espinal que suele provocar pérdida de movimiento y sensibilidad en brazos y piernas.',
      options: ['tetraplejia', 'tendinitis', 'meningitis', 'fractura'],
      correctIndex: 0,
      explain: 'La tetraplejia suele ocurrir por accidentes graves como caídas o accidentes de tráfico.'
    },
    {
      kind: 'cloze',
      topic: 'Lesiones (Pág. 42)',
      sentence: 'Un _____ consiste en la rasgadura o rotura de un ligamento en tobillos, rodillas o muñecas.',
      options: ['esguince', 'ictus', 'tendinitis', 'cartílago'],
      correctIndex: 0,
      explain: 'Recuerda: Esguince = ligamento; Fractura = hueso; Tendinitis = tendón.'
    },
    {
      kind: 'cloze',
      topic: 'Hábitos saludables (Pág. 43)',
      sentence: 'Mantener la espalda recta y llevar bien la mochila sirve para proteger la _____.',
      options: ['columna vertebral', 'mandíbula', 'rótula', 'meninge'],
      correctIndex: 0,
      explain: 'Llevar bien la mochila en los dos hombros y sentarse con la espalda recta protege la columna vertebral.'
    },
    {
      kind: 'cloze',
      topic: 'Equilibrio emocional (Pág. 43)',
      sentence: 'Confiar en uno mismo, aceptar los errores y aprender de ellos fomenta la _____ y la seguridad personal.',
      options: ['autoestima', 'descoordinación', 'tendinitis', 'contracción'],
      correctIndex: 0,
      explain: 'Aceptar los errores y aprender de ellos es clave para una buena autoestima.'
    },
    {
      kind: 'cloze',
      topic: 'Tipos de músculos (Pág. 41)',
      sentence: 'Según la tabla de tu libro, los pectorales son músculos _____ y los abdominales son músculos _____.',
      options: ['anchos y planos', 'cortos y largos', 'fijos y móviles', 'duros y rígidos'],
      correctIndex: 0,
      explain: 'Tabla pág. 41: Largos (cuádriceps, bíceps, tríceps), Cortos (mano, pie, mandíbula), Anchos (pectorales), Planos (abdominales).'
    }
  ];

  // ==================== 4. TARJETAS DE REPASO DE ACTIVIDADES DEL LIBRO (Págs. 41-43) ====================
  var OPEN_EXAM_CARDS = [
    {
      page: 'Pág. 41 · Ej. 1',
      question: '¿Qué dos sistemas integran el aparato locomotor?',
      answer: 'El esqueleto (o sistema óseo) y la musculatura (o sistema muscular).'
    },
    {
      page: 'Pág. 41 · Ej. 2',
      question: 'Explica la diferencia entre una articulación inmóvil y una móvil (y pon ejemplos).',
      answer: 'Las articulaciones inmóviles o fijas NO permiten movimiento entre los huesos y dan estabilidad (ejemplo: cráneo). Las móviles permiten movimientos amplios y flexibles (ejemplos: rodilla y codo).'
    },
    {
      page: 'Pág. 41 · Ej. 3a',
      question: 'Nombra tres huesos de los brazos y tres huesos de las piernas.',
      answer: 'Brazos: húmero, radio y cúbito (también metacarpo y falanges). Piernas: fémur, tibia y peroné (también rótula, metatarso y falanges).'
    },
    {
      page: 'Pág. 41 · Ej. 3b',
      question: 'Nombra tres músculos que participan en el movimiento del brazo y dos necesarios para mover las piernas.',
      answer: 'Brazos: deltoides, bíceps y tríceps (también pectoral o dorsal). Piernas: cuádriceps y gemelo (también aductor, glúteo, bíceps femoral o tibial).'
    },
    {
      page: 'Pág. 42 · Ej. 1 y 2',
      question: 'Nombra dos enfermedades causadas por la muerte de neuronas y sus síntomas.',
      answer: 'Parkinson (dificultad de movimiento y descoordinación) y Alzheimer (pérdida progresiva de memoria). Ambas son enfermedades neurodegenerativas del sistema nervioso.'
    },
    {
      page: 'Pág. 42 · Ej. 3',
      question: 'Diferencia una fractura de una tendinitis (y de un esguince).',
      answer: 'Fractura: un hueso se rompe o se fisura por un golpe o caída. Tendinitis: se inflama un tendón por movimientos repetitivos o esfuerzos excesivos. (Esguince: se rasga o rompe un ligamento en una articulación).'
    },
    {
      page: 'Pág. 43 · Ej. 4 y 5',
      question: '¿Qué tres hábitos saludables previenen enfermedades del sistema nervioso y lesiones del aparato locomotor?',
      answer: '1) Dormir lo suficiente (descansa el sistema nervioso y recupera el cuerpo). 2) Practicar ejercicio con regularidad (fortalece huesos y músculos y mejora la coordinación). 3) Mantener la espalda recta y llevar bien la mochila (protege la columna vertebral).'
    },
    {
      page: 'Pág. 43 · Ej. 6 y 7',
      question: '¿Qué tres hábitos cuidan nuestro equilibrio emocional y qué consejo darías a un compañero triste?',
      answer: '1) Gestionar el tiempo libre y reducir pantallas. 2) Fomentar la autoestima aceptando errores. 3) Reconocer, expresar y respetar las emociones con empatía. Consejo: escucharle con empatía, animarle a expresar cómo se siente, invitarle a jugar en el recreo y recordar que puede pedir ayuda.'
    }
  ];

  // ==================== 5. BANCO DE PREGUNTAS DEL SIMULACRO DE EXAMEN ====================
  var EXAM_MC_BANK = [
    {
      topic: 'El esqueleto (Pág. 40)',
      prompt: '¿Qué tres elementos componen el esqueleto humano?',
      options: [
        'Huesos, articulaciones y cartílagos',
        'Músculos, tendones y nervios',
        'Cráneo, columna y piernas',
        'Ligamentos, meninges y neuronas'
      ],
      correctIndex: 0,
      explain: 'El esqueleto está compuesto por huesos, articulaciones y cartílagos.'
    },
    {
      topic: 'El esqueleto (Pág. 40)',
      prompt: '¿Cuál de estas parejas muestra un hueso LARGO y un hueso PLANO según tu libro?',
      options: [
        'Fémur (largo) y cráneo o costillas (planos)',
        'Falanges (largos) y fémur (plano)',
        'Cráneo (largo) y falanges (planas)',
        'Costillas (cortas) y vértebras (largas)'
      ],
      correctIndex: 0,
      explain: 'Libro pág. 40: Largos (fémur), Cortos (falanges en manos y pies), Planos (cráneo y costillas).'
    },
    {
      topic: 'Articulaciones y cartílagos (Pág. 40)',
      prompt: '¿Qué diferencia a una articulación inmóvil de una articulación móvil?',
      options: [
        'La inmóvil no permite movimiento (cráneo) y la móvil permite movimientos amplios (rodilla, codo)',
        'La inmóvil está en las piernas y la móvil en las orejas',
        'La inmóvil está hecha de tendones y la móvil de neuronas',
        'No hay diferencia: todas las articulaciones se mueven igual'
      ],
      correctIndex: 0,
      explain: 'Inmóviles o fijas = cráneo (dan estabilidad). Móviles = rodilla y codo (movimientos amplios y flexibles).'
    },
    {
      topic: 'La musculatura (Pág. 41)',
      prompt: '¿Cómo producen el movimiento los músculos y cómo se unen a los huesos?',
      options: [
        'Al contraerse (encogerse) y relajarse (alargarse), y se unen a los huesos mediante tendones',
        'Al endurecerse para siempre, y se unen mediante cartílagos',
        'Solo al estirarse, y se unen mediante las meninges',
        'Al vibrar, y se unen mediante articulaciones fijas'
      ],
      correctIndex: 0,
      explain: 'Los músculos se contraen y relajan bajo el control del sistema nervioso central y se unen a los huesos con tendones.'
    },
    {
      topic: 'Tipos de músculos (Pág. 41)',
      prompt: 'Según la tabla de tu libro, ¿qué grupo de músculos son todos LARGOS?',
      options: [
        'Cuádriceps, bíceps y tríceps',
        'Pectorales, abdominales y mano',
        'Músculos de la mano, del pie y de la mandíbula',
        'Abdominales, pectorales y glúteos'
      ],
      correctIndex: 0,
      explain: 'Largos: cuádriceps, bíceps y tríceps. Cortos: mano, pie, mandíbula. Anchos: pectorales. Planos: abdominales.'
    },
    {
      topic: 'Sistema nervioso (Pág. 42)',
      prompt: '¿Qué dos enfermedades se deben a la muerte de neuronas?',
      options: [
        'Parkinson y Alzheimer',
        'Meningitis e ictus',
        'Fractura y esguince',
        'Tetraplejia y tendinitis'
      ],
      correctIndex: 0,
      explain: 'Parkinson (dificultad de movimiento y descoordinación) y Alzheimer (pérdida progresiva de memoria).'
    },
    {
      topic: 'Sistema nervioso (Pág. 42)',
      prompt: '¿Qué es exactamente la meningitis?',
      options: [
        'Una inflamación infecciosa de las meninges (membranas que protegen cerebro y médula) causada por microorganismos',
        'La obstrucción de un vaso sanguíneo del encéfalo',
        'La pérdida de memoria por muerte de neuronas',
        'La inflamación de un tendón por esfuerzo excesivo'
      ],
      correctIndex: 0,
      explain: 'Meningitis = enfermedad infecciosa de las meninges causada por microorganismos.'
    },
    {
      topic: 'Sistema nervioso (Pág. 42)',
      prompt: '¿Cuándo aparece un ictus?',
      options: [
        'Cuando la sangre no llega bien a una parte del encéfalo porque un vaso sanguíneo se obstruye o se rompe',
        'Cuando se rompe un hueso tras una caída fuerte',
        'Cuando se rasga un ligamento del tobillo',
        'Cuando dormimos pocas horas un día'
      ],
      correctIndex: 0,
      explain: 'El ictus es una enfermedad vascular del sistema nervioso.'
    },
    {
      topic: 'Lesiones (Pág. 42)',
      prompt: '¿En qué se diferencia un esguince de una tendinitis?',
      options: [
        'El esguince es la rasgadura o rotura de un ligamento; la tendinitis es la inflamación de un tendón',
        'El esguince rompe un hueso y la tendinitis afecta al cerebro',
        'El esguince es infeccioso y la tendinitis es vascular',
        'Son exactamente la misma lesión con dos nombres'
      ],
      correctIndex: 0,
      explain: 'Esguince = ligamento (tobillo, rodilla, muñeca). Tendinitis = tendón inflamado por movimientos repetitivos.'
    },
    {
      topic: 'Lesiones (Pág. 42)',
      prompt: '¿Qué provoca con frecuencia una tetraplejia?',
      options: [
        'Una lesión en la médula espinal por accidentes graves, con pérdida de movimiento y sensibilidad en brazos y piernas',
        'Una fisura leve en el radio',
        'La inflamación de un músculo del brazo',
        'Un golpe en las costillas al hacer deporte'
      ],
      correctIndex: 0,
      explain: 'La tetraplejia es una lesión de la médula espinal (sistema nervioso).'
    },
    {
      topic: 'Hábitos saludables (Pág. 43)',
      prompt: '¿Qué beneficio principal tiene practicar ejercicio físico con regularidad?',
      options: [
        'Fortalece los músculos y los huesos y mejora la coordinación',
        'Hace que los huesos se vuelvan blandos y flexibles',
        'Evita tener que dormir por las noches',
        'Convierte las articulaciones móviles en fijas'
      ],
      correctIndex: 0,
      explain: 'Ejercicio regular = fortalece músculos y huesos + mejora la coordinación.'
    },
    {
      topic: 'Equilibrio emocional (Pág. 43)',
      prompt: '¿Qué es la empatía según tu libro?',
      options: [
        'La capacidad de ponernos en el lugar de otras personas',
        'Usar pantallas durante todo nuestro tiempo libre',
        'No contar nunca a nadie cómo nos sentimos',
        'No equivocarse jamás en un examen'
      ],
      correctIndex: 0,
      explain: 'Reconocer, expresar y respetar las emociones es clave para relacionarnos con empatía.'
    }
  ];

  App.ExamData = {
    MEDICAL_CONDITIONS: MEDICAL_CONDITIONS,
    CLASSIFIER_DECKS: CLASSIFIER_DECKS,
    THEORY_QUESTIONS: THEORY_QUESTIONS,
    OPEN_EXAM_CARDS: OPEN_EXAM_CARDS,
    EXAM_MC_BANK: EXAM_MC_BANK
  };
})(window.AnatomiaApp);
