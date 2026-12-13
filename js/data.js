// ============================================================================
// ANATOMÍA PLAY - Datos curriculares de 6º de Primaria (Huesos y Músculos)
// ============================================================================
window.AnatomiaApp = window.AnatomiaApp || {};

(function (App) {
  'use strict';

  const ZONES = {
    cabeza: { id: 'cabeza', label: 'Cabeza y cuello', icon: '🧠', color: '#8b5cf6' },
    tronco: { id: 'tronco', label: 'Tronco', icon: '🛡️', color: '#0ea5e9' },
    brazos: { id: 'brazos', label: 'Extremidades superiores', icon: '💪', color: '#f59e0b' },
    piernas: { id: 'piernas', label: 'Extremidades inferiores', icon: '🏃', color: '#10b981' }
  };

  const RANKS = [
    { level: 1, minXp: 0, title: 'Curiosa del Cuerpo', emoji: '🔍' },
    { level: 2, minXp: 120, title: 'Exploradora Anatómica', emoji: '🧭' },
    { level: 3, minXp: 280, title: 'Detective de Huesos', emoji: '🦴' },
    { level: 4, minXp: 500, title: 'Atleta de Músculos', emoji: '💪' },
    { level: 5, minXp: 780, title: 'Científica Junior', emoji: '🔬' },
    { level: 6, minXp: 1150, title: 'Experta en Anatomía', emoji: '⭐' },
    { level: 7, minXp: 1600, title: 'Doctora Estrella', emoji: '🩺' },
    { level: 8, minXp: 2200, title: 'Maestra de 6º de Primaria', emoji: '👑' }
  ];

  const ACHIEVEMENTS = [
    {
      id: 'first_game',
      title: 'Primer Paso',
      desc: 'Completa tu primera partida en cualquier modo.',
      icon: '🎉'
    },
    {
      id: 'streak_5',
      title: 'En Llamas',
      desc: 'Consigue una racha de 5 aciertos seguidos.',
      icon: '🔥'
    },
    {
      id: 'streak_10',
      title: 'Imparable',
      desc: 'Consigue una racha de 10 aciertos seguidos.',
      icon: '⚡'
    },
    {
      id: 'perfect_round',
      title: '¡Nota de 10!',
      desc: 'Termina una ronda de Detective o Quiz sin ningún fallo.',
      icon: '💯'
    },
    {
      id: 'time_10',
      title: 'Rayo Anatómico',
      desc: 'Consigue 10 o más aciertos en Contrarreloj 60s.',
      icon: '⏱️'
    },
    {
      id: 'match_perfect',
      title: 'Mente Maestra',
      desc: 'Completa una ronda de Conecta Parejas sin fallar.',
      icon: '🧩'
    },
    {
      id: 'explorer_15',
      title: 'Exploradora Curiosa',
      desc: 'Descubre 15 huesos o músculos distintos en el Atlas.',
      icon: '🗺️'
    },
    {
      id: 'all_bones_1star',
      title: 'Amiga del Esqueleto',
      desc: 'Consigue al menos 1 estrella en todos los huesos.',
      icon: '🦴'
    },
    {
      id: 'all_muscles_1star',
      title: 'Súper Fuerza',
      desc: 'Consigue al menos 1 estrella en todos los músculos.',
      icon: '💪'
    },
    {
      id: 'master_20',
      title: 'Doctora Estrella',
      desc: 'Domina con 3 estrellas al menos 20 partes del cuerpo.',
      icon: '🏆'
    },
    {
      id: 'doctor_perfect',
      title: 'Doctora de Guardia',
      desc: 'Diagnostica sin ningún fallo en Consulta Médica.',
      icon: '🩺'
    },
    {
      id: 'classifier_perfect',
      title: 'Reina del Orden',
      desc: 'Consigue 100% de aciertos en Clasificador Express.',
      icon: '🗂️'
    },
    {
      id: 'theory_ace',
      title: 'Cerebro Veloz',
      desc: 'Acierta al menos 8 preguntas en Teoría Express.',
      icon: '⚡'
    },
    {
      id: 'exam_sobresaliente',
      title: '¡Sobresaliente!',
      desc: 'Saca un 9 o más en el Simulacro de Examen.',
      icon: '🎓'
    }
  ];

  // 17 Huesos + 16 Músculos = 33 estructuras clave de 6º de Primaria
  const ANATOMY_ITEMS = [
    // ==================== HUESOS (17) ====================
    {
      id: 'craneo',
      name: 'Cráneo',
      type: 'hueso',
      zone: 'cabeza',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'El casco óseo que protege el cerebro',
      functionText: 'Protege el cerebro como un casco natural súper resistente.',
      curiosity: 'Es un hueso PLANO con articulaciones inmóviles (fijas). Incluye huesos como el frontal, parietal, occipital y nasal.',
      trick: 'Cráneo (plano, fijo) protege el Cerebro — ambos empiezan por C.',
      anchor: { front: [210, 56], back: [210, 62] }
    },
    {
      id: 'mandibula',
      name: 'Mandíbula',
      type: 'hueso',
      zone: 'cabeza',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Hueso móvil de la boca para masticar',
      functionText: 'Permite abrir y cerrar la boca para hablar, reír y masticar la comida.',
      curiosity: '¡Es el único hueso de toda la cabeza que se puede mover libremente!',
      trick: 'MANdíbula sirve para MAS-ticar.',
      anchor: { front: [210, 109] }
    },
    {
      id: 'clavicula',
      name: 'Clavícula',
      type: 'hueso',
      zone: 'tronco',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Hueso fino en forma de S debajo del cuello',
      functionText: 'Conecta los hombros con el centro del pecho y mantiene los brazos separados del tronco.',
      curiosity: 'Tiene forma de letra «S» alargada y puedes notarla fácilmente tocándote justo debajo del cuello.',
      trick: 'Viene de «clavis» (llave): parece una llavecita junto al cuello.',
      anchor: { front: [164, 159] }
    },
    {
      id: 'esternon',
      name: 'Esternón',
      type: 'hueso',
      zone: 'tronco',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Hueso plano en el centro del pecho',
      functionText: 'Une las costillas por la parte delantera del pecho y protege el corazón.',
      curiosity: '¡Tiene forma de corbata o de pequeña espada protectora en mitad del tórax!',
      trick: 'Ester-nón está justo en el centro del pecho, como una corbata.',
      anchor: { front: [210, 206] }
    },
    {
      id: 'costillas',
      name: 'Costillas',
      type: 'hueso',
      zone: 'tronco',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'Forman una jaula que protege corazón y pulmones',
      functionText: 'Forman la caja torácica para proteger órganos vitales como el corazón y los pulmones.',
      curiosity: 'Tenemos 12 pares de costillas (24 en total), ¡y se mueven un poquito cada vez que respiras!',
      trick: 'Son como una cesta curva que abraza tus pulmones.',
      anchor: { front: [170, 224], back: [168, 240] }
    },
    {
      id: 'columna',
      name: 'Columna vertebral (Vértebras)',
      type: 'hueso',
      zone: 'tronco',
      views: ['back', 'front'],
      preferredView: 'back',
      shortClue: 'Eje central de la espalda formado por vértebras',
      functionText: 'Sostiene todo el cuerpo, nos permite agacharnos y protege la médula espinal.',
      curiosity: 'Está formada por 33 huesos pequeños apilados llamados vértebras, ¡como una torre flexible!',
      trick: 'Una columna sostiene un edificio; la columna vertebral sostiene tu cuerpo.',
      anchor: { back: [210, 260], front: [210, 306] }
    },
    {
      id: 'omoplato',
      name: 'Omóplato (Escápula)',
      type: 'hueso',
      zone: 'tronco',
      views: ['back'],
      preferredView: 'back',
      shortClue: 'Hueso plano y triangular en la parte alta de la espalda',
      functionText: 'Conecta el brazo con la espalda y permite mover el hombro en todas direcciones.',
      curiosity: 'También se llama escápula y a veces le dicen «las alitas» de la espalda.',
      trick: 'Es un hueso plano con forma de triángulo detrás de cada hombro.',
      anchor: { back: [164, 198] }
    },
    {
      id: 'pelvis',
      name: 'Pelvis',
      type: 'hueso',
      zone: 'tronco',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'Hueso de la cadera que une el tronco con las piernas',
      functionText: 'Sostiene la columna vertebral, protege órganos del abdomen y se une a las piernas.',
      curiosity: 'Tiene forma de gran mariposa o cuenco y aguanta tu peso cuando te sientas.',
      trick: 'La pelvis es el «cinturón óseo» de tu cadera.',
      anchor: { front: [210, 360], back: [210, 362] }
    },
    {
      id: 'humero',
      name: 'Húmero',
      type: 'hueso',
      zone: 'brazos',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'Hueso largo del brazo entre el hombro y el codo',
      functionText: 'Forma la parte superior del brazo y permite levantarlo y girarlo.',
      curiosity: '¡Es el hueso más largo y grande de toda la extremidad superior!',
      trick: 'HÚM-ero empieza cerca del HOM-bro.',
      anchor: { front: [118, 228], back: [118, 228] }
    },
    {
      id: 'radio',
      name: 'Radio',
      type: 'hueso',
      zone: 'brazos',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'Hueso del antebrazo en el lado del pulgar',
      functionText: 'Permite girar la muñeca para poner la palma de la mano hacia arriba o hacia abajo.',
      curiosity: 'Siempre está en el lado del dedo pulgar, en la parte exterior del antebrazo.',
      trick: 'Levanta el pulgar como una antena de RADIO: el radio siempre va al lado del pulgar.',
      anchor: { front: [86, 336], back: [86, 336] }
    },
    {
      id: 'cubito',
      name: 'Cúbito',
      type: 'hueso',
      zone: 'brazos',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'Hueso del antebrazo que forma el codo (lado del meñique)',
      functionText: 'Forma la articulación del codo junto con el húmero y da fuerza al antebrazo.',
      curiosity: 'Va por el lado interior del antebrazo (el del dedo meñique) y forma la puntita del codo.',
      trick: 'CÚ-bito forma la punta del CO-do y va hacia el meñique.',
      anchor: { front: [103, 336], back: [103, 330] }
    },
    {
      id: 'mano_huesos',
      name: 'Metacarpo y falanges (Mano)',
      type: 'hueso',
      zone: 'brazos',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'Carpo, metacarpo y falanges de los dedos',
      functionText: 'Nos permiten agarrar cosas, escribir, dibujar y tocar instrumentos con precisión.',
      curiosity: '¡Solo en cada mano hay 27 huesos! Entre las dos manos suman 54 huesos.',
      trick: 'Los pequeños huesitos de los dedos se llaman falanges.',
      anchor: { front: [76, 420], back: [76, 420] }
    },
    {
      id: 'femur',
      name: 'Fémur',
      type: 'hueso',
      zone: 'piernas',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'El hueso más largo y fuerte del cuerpo (en el muslo)',
      functionText: 'Forma el muslo y soporta todo el peso del cuerpo al caminar, correr y saltar.',
      curiosity: '¡Es el hueso más largo, pesado y resistente de todo el cuerpo humano!',
      trick: 'FÉmur = el más FUERte y largo (está en el muslo).',
      anchor: { front: [169, 452], back: [169, 452] }
    },
    {
      id: 'rotula',
      name: 'Rótula',
      type: 'hueso',
      zone: 'piernas',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Hueso redondeado que protege la rodilla',
      functionText: 'Protege la articulación de la rodilla por delante y ayuda a estirar la pierna con fuerza.',
      curiosity: 'Actúa como un pequeño escudo triangular con bordes suaves delante de tu rodilla.',
      trick: 'RÓ-tula protege la RO-dilla.',
      anchor: { front: [166, 524] }
    },
    {
      id: 'tibia',
      name: 'Tibia',
      type: 'hueso',
      zone: 'piernas',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'Hueso grueso de la parte delantera e interna de la pierna',
      functionText: 'Soporta casi todo el peso entre la rodilla y el tobillo (es la famosa espinilla).',
      curiosity: 'Es el segundo hueso más largo del cuerpo, justo después del fémur.',
      trick: 'La tibia es la espinilla gruesa que te proteges jugando al fútbol.',
      anchor: { front: [173, 588], back: [173, 588] }
    },
    {
      id: 'perone',
      name: 'Peroné',
      type: 'hueso',
      zone: 'piernas',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'Hueso fino y lateral que acompaña a la tibia',
      functionText: 'Da estabilidad al tobillo y sirve de punto de apoyo para varios músculos de la pierna.',
      curiosity: 'Es mucho más delgado que la tibia y siempre está en el lado exterior de la pierna.',
      trick: 'PE-roné es el hueso PE-queño y fino de fuera de la pierna.',
      anchor: { front: [152, 592], back: [152, 592] }
    },
    {
      id: 'pie_huesos',
      name: 'Metatarso y falanges (Pie)',
      type: 'hueso',
      zone: 'piernas',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'Tarso, metatarso y falanges que forman el pie',
      functionText: 'Forman un arco elástico que amortigua los pasos y nos mantiene en equilibrio.',
      curiosity: '¡Cada pie tiene 26 huesos! Entre los dos pies hay más de 50 huesos trabajando en equipo.',
      trick: 'El talón y el empeine forman el tarso, y los dedos también tienen falanges.',
      anchor: { front: [156, 682], back: [162, 680] }
    },

    // ==================== MÚSCULOS (16) ====================
    {
      id: 'frontal',
      name: 'Frontal',
      type: 'musculo',
      zone: 'cabeza',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Músculo de la frente que levanta las cejas',
      functionText: 'Permite subir las cejas y arrugar la frente cuando te sorprendes o piensas.',
      curiosity: '¡Pruébalo ahora! Si pones cara de sorpresa, acabas de activar tu músculo frontal.',
      trick: 'FRON-tal está justo en la FREN-te.',
      anchor: { front: [210, 52] }
    },
    {
      id: 'masetero',
      name: 'Masetero',
      type: 'musculo',
      zone: 'cabeza',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Músculo de la mejilla que cierra la mandíbula',
      functionText: 'Cierra la mandíbula con fuerza para masticar todo tipo de alimentos.',
      curiosity: '¡En proporción a su tamaño, es el músculo con más fuerza de todo el cuerpo!',
      trick: 'MAS-etero te da fuerza para MAS-ticar.',
      anchor: { front: [184, 98] }
    },
    {
      id: 'esternocleidomastoideo',
      name: 'Esternocleidomastoideo',
      type: 'musculo',
      zone: 'cabeza',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Músculo del cuello que gira e inclina la cabeza',
      functionText: 'Permite girar la cabeza de un lado a otro y bajarla hacia el pecho.',
      curiosity: '¡Tiene el nombre más largo de clase! Une el esternón, la clavícula (cleido) y el cráneo (mastoideo).',
      trick: 'Divídelo en 3 trozos: Esterno - cleido - mastoideo (en el cuello).',
      anchor: { front: [197, 137] }
    },
    {
      id: 'deltoides',
      name: 'Deltoides',
      type: 'musculo',
      zone: 'brazos',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'Músculo triangular que envuelve el hombro',
      functionText: 'Cubre el hombro y permite levantar el brazo hacia delante, los lados y atrás.',
      curiosity: 'Se llama así por la letra griega Delta (Δ) porque tiene forma de triángulo invertido.',
      trick: 'Delta (Δ) = el triángulo protector de tu hombro.',
      anchor: { front: [130, 174], back: [130, 176] }
    },
    {
      id: 'pectorales',
      name: 'Pectorales',
      type: 'musculo',
      zone: 'tronco',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Músculos grandes del pecho para abrazar y empujar',
      functionText: 'Acercan los brazos hacia el centro del cuerpo cuando empujas o das un abrazo.',
      curiosity: 'Tienen forma de abanico y se activan muchísimo al nadar o hacer flexiones.',
      trick: 'PEC-torales están en el PEC-ho.',
      anchor: { front: [176, 206] }
    },
    {
      id: 'abdominales',
      name: 'Abdominales',
      type: 'musculo',
      zone: 'tronco',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Músculos del vientre que doblan el tronco',
      functionText: 'Doblan el tronco hacia delante, mantienen la postura y protegen la barriga.',
      curiosity: '¡Se ejercitan un montón cada vez que te ríes a carcajadas!',
      trick: 'ABDO-minales están en el ABDO-men (la barriga).',
      anchor: { front: [210, 294] }
    },
    {
      id: 'biceps',
      name: 'Bíceps',
      type: 'musculo',
      zone: 'brazos',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Músculo delantero del brazo que dobla el codo',
      functionText: 'Dobla el brazo por el codo (flexión) y te ayuda a levantar la mochila o una botella.',
      curiosity: 'Su nombre significa «dos cabezas» porque arriba se sujeta al hombro por dos extremos.',
      trick: 'BÍ-ceps está delante del brazo y hace «bola» al doblarlo.',
      anchor: { front: [118, 232] }
    },
    {
      id: 'antebrazo',
      name: 'Músculos del antebrazo',
      type: 'musculo',
      zone: 'brazos',
      views: ['front', 'back'],
      preferredView: 'front',
      shortClue: 'Mueven la muñeca y cierran los dedos de la mano',
      functionText: 'Flexionan y estiran la muñeca y los dedos para agarrar objetos con fuerza.',
      curiosity: '¡Muchos músculos que mueven tus dedos viven en el antebrazo y tiran de ellos con tendones largos!',
      trick: 'Están entre el codo y la muñeca para controlar tu mano.',
      anchor: { front: [94, 326], back: [94, 326] }
    },
    {
      id: 'cuadriceps',
      name: 'Cuádriceps',
      type: 'musculo',
      zone: 'piernas',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Músculo largo delantero del muslo para correr y saltar',
      functionText: 'Estira la pierna por la rodilla y te da potencia para saltar, pedalear y chutar.',
      curiosity: 'Es un músculo LARGO (ejemplo clave del libro) formado por 4 músculos juntos en el muslo.',
      trick: 'CUÁ-driceps = 4 músculos largos y potentes delante del muslo.',
      anchor: { front: [165, 446] }
    },
    {
      id: 'aductor',
      name: 'Aductor',
      type: 'musculo',
      zone: 'piernas',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Músculo de la cara interna del muslo que junta las piernas',
      functionText: 'Acerca y junta una pierna hacia la otra y da estabilidad al caminar o hacer deporte.',
      curiosity: 'Trabaja un montón cuando montas a caballo, chutas con el interior del pie o mantienes el equilibrio.',
      trick: 'ADU-ctor está ADENTRO (parte interior del muslo).',
      anchor: { front: [192, 434] }
    },
    {
      id: 'tibial',
      name: 'Tibial anterior',
      type: 'musculo',
      zone: 'piernas',
      views: ['front'],
      preferredView: 'front',
      shortClue: 'Músculo delantero de la pierna junto a la tibia',
      functionText: 'Levanta la punta del pie hacia arriba para que no tropieces al caminar o correr.',
      curiosity: 'Va pegado a la tibia y trabaja sin parar en cada paso que das durante el día.',
      trick: 'TIBIAL anterior está delante, pegadito al hueso TIBIA.',
      anchor: { front: [160, 586] }
    },
    {
      id: 'trapecio',
      name: 'Trapecio',
      type: 'musculo',
      zone: 'tronco',
      views: ['back'],
      preferredView: 'back',
      shortClue: 'Músculo de la parte alta de la espalda y el cuello',
      functionText: 'Sube y baja los hombros (como al decir «no sé») y sostiene la cabeza por detrás.',
      curiosity: 'Vistos los dos lados juntos, forman la figura geométrica de un diamante o trapecio.',
      trick: 'Al encogerte de hombros trabajas el trapecio de arriba de la espalda.',
      anchor: { back: [210, 174] }
    },
    {
      id: 'triceps',
      name: 'Tríceps',
      type: 'musculo',
      zone: 'brazos',
      views: ['back'],
      preferredView: 'back',
      shortClue: 'Músculo trasero del brazo que estira el codo',
      functionText: 'Estira el brazo por el codo (extensión), haciendo lo contrario que el bíceps.',
      curiosity: 'Tiene 3 cabezas («tri-ceps») y ocupa más de la mitad del volumen del brazo.',
      trick: 'Bíceps delante (dobla), TRÍceps detrás (estira).',
      anchor: { back: [118, 232] }
    },
    {
      id: 'dorsales',
      name: 'Dorsales',
      type: 'musculo',
      zone: 'tronco',
      views: ['back'],
      preferredView: 'back',
      shortClue: 'Músculos anchos de la zona media de la espalda',
      functionText: 'Llevan los brazos hacia atrás y hacia abajo, fundamentales al nadar o trepar.',
      curiosity: 'El dorsal ancho es el músculo más extenso de toda la espalda, ¡parece unas alas!',
      trick: 'DOR-sales cubren el DOR-so (la espalda media).',
      anchor: { back: [174, 252] }
    },
    {
      id: 'lumbar',
      name: 'Lumbar',
      type: 'musculo',
      zone: 'tronco',
      views: ['back'],
      preferredView: 'back',
      shortClue: 'Músculo de la parte baja de la espalda que sostiene la columna',
      functionText: 'Mantiene la espalda recta, protege la parte baja de la columna y ayuda a enderezarse.',
      curiosity: 'Por eso en el libro insisten en mantener la espalda recta y llevar bien la mochila para cuidarlo.',
      trick: 'LUM-bar está en la parte baja de la espalda, justo encima de los glúteos.',
      anchor: { back: [210, 304] }
    },
    {
      id: 'gluteos',
      name: 'Glúteos',
      type: 'musculo',
      zone: 'piernas',
      views: ['back'],
      preferredView: 'back',
      shortClue: 'Músculos de las nalgas que impulsan al subir escaleras',
      functionText: 'Mantienen el cuerpo erguido y dan un gran impulso al correr, saltar y subir escaleras.',
      curiosity: '¡El glúteo mayor es el músculo más grande y voluminoso de todo el cuerpo humano!',
      trick: 'Están en la parte trasera de la cadera y te dan potencia al correr.',
      anchor: { back: [176, 368] }
    },
    {
      id: 'isquiotibiales',
      name: 'Bíceps femoral (Isquiotibiales)',
      type: 'musculo',
      zone: 'piernas',
      views: ['back'],
      preferredView: 'back',
      shortClue: 'Músculo trasero del muslo que dobla la rodilla',
      functionText: 'Dobla la pierna hacia atrás por la rodilla y te impulsa al correr a toda velocidad.',
      curiosity: 'En tu libro aparece como «Bíceps femoral», que es el músculo principal de los isquiotibiales.',
      trick: 'Cuádriceps delante del muslo, BÍCEPS FEMORAL (isquiotibiales) detrás.',
      anchor: { back: [168, 456] }
    },
    {
      id: 'gemelos',
      name: 'Gemelos',
      type: 'musculo',
      zone: 'piernas',
      views: ['back'],
      preferredView: 'back',
      shortClue: 'Músculos traseros de la pierna para ponerse de puntillas',
      functionText: 'Permiten ponerse de puntillas, caminar y dar saltos muy altos.',
      curiosity: 'Se llaman gemelos porque tienen dos partes casi idénticas unidas al tendón de Aquiles.',
      trick: 'Dos músculos «hermanos» detrás de la pierna baja.',
      anchor: { back: [166, 574] }
    }
  ];

  // Preguntas de curiosidades y funciones para enriquecer el Modo Quiz
  const EXTRA_QUIZ_QUESTIONS = [
    {
      id: 'q_longest_bone',
      prompt: '¿Cuál es el hueso más largo y fuerte de todo el cuerpo humano?',
      targetId: 'femur',
      type: 'hueso',
      hint: 'Está en el muslo y aguanta todo tu peso al correr.'
    },
    {
      id: 'q_brain_protect',
      prompt: '¿Qué hueso protege el cerebro como un casco natural?',
      targetId: 'craneo',
      type: 'hueso',
      hint: 'Está en la parte superior de la cabeza.'
    },
    {
      id: 'q_only_moving_head',
      prompt: '¿Cuál es el único hueso de la cabeza que se puede mover para masticar?',
      targetId: 'mandibula',
      type: 'hueso',
      hint: 'La mueves cada vez que comes o hablas.'
    },
    {
      id: 'q_ribcage',
      prompt: '¿Qué huesos forman una jaula protectora alrededor del corazón y los pulmones?',
      targetId: 'costillas',
      type: 'hueso',
      hint: 'Tenemos 12 pares y se mueven al respirar.'
    },
    {
      id: 'q_vertebrae',
      prompt: '¿Qué parte del esqueleto está formada por 33 vértebras apiladas?',
      targetId: 'columna',
      type: 'hueso',
      hint: 'Recorre el centro de toda tu espalda.'
    },
    {
      id: 'q_thumb_bone',
      prompt: '¿Qué hueso del antebrazo va siempre por el lado del dedo pulgar?',
      targetId: 'radio',
      type: 'hueso',
      hint: 'Recuerda el truco del pulgar como una antena.'
    },
    {
      id: 'q_knee_shield',
      prompt: '¿Cómo se llama el huesito redondeado que protege la rodilla por delante?',
      targetId: 'rotula',
      type: 'hueso',
      hint: 'Empieza casi igual que la palabra «rodilla».'
    },
    {
      id: 'q_shin_bone',
      prompt: '¿Cuál es el hueso grueso de la parte delantera de la pierna (la espinilla)?',
      targetId: 'tibia',
      type: 'hueso',
      hint: 'A su lado, por fuera, tiene al peroné.'
    },
    {
      id: 'q_shoulder_blade',
      prompt: '¿Qué hueso plano y triangular está en la parte alta de la espalda?',
      targetId: 'omoplato',
      type: 'hueso',
      hint: 'También se conoce como escápula.'
    },
    {
      id: 'q_largest_muscle',
      prompt: '¿Cuál es el músculo más grande y voluminoso del cuerpo humano?',
      targetId: 'gluteos',
      type: 'musculo',
      hint: 'Te da impulso al subir escaleras y está detrás de la cadera.'
    },
    {
      id: 'q_bend_arm',
      prompt: '¿Qué músculo de la parte delantera del brazo dobla el codo?',
      targetId: 'biceps',
      type: 'musculo',
      hint: 'Cuando sacas «bola» en el brazo lo estás contrayendo.'
    },
    {
      id: 'q_extend_arm',
      prompt: '¿Qué músculo de la parte trasera del brazo estira el codo?',
      targetId: 'triceps',
      type: 'musculo',
      hint: 'Tiene 3 cabezas y hace lo opuesto al bíceps.'
    },
    {
      id: 'q_tiptoe',
      prompt: '¿Qué músculos de la pierna te permiten ponerte de puntillas y saltar?',
      targetId: 'gemelos',
      type: 'musculo',
      hint: 'Son dos músculos «hermanos» unidos al tendón de Aquiles.'
    },
    {
      id: 'q_longest_name',
      prompt: '¿Qué músculo del cuello con nombre larguísimo te permite girar la cabeza?',
      targetId: 'esternocleidomastoideo',
      type: 'musculo',
      hint: 'Su nombre une esternón, clavícula y cráneo.'
    },
    {
      id: 'q_front_thigh',
      prompt: '¿Qué potente grupo de 4 músculos está en la parte delantera del muslo?',
      targetId: 'cuadriceps',
      type: 'musculo',
      hint: 'Su nombre empieza por «cuá» (cuatro).'
    },
    {
      id: 'q_chew_muscle',
      prompt: '¿Qué músculo de la mejilla te da fuerza para masticar la comida?',
      targetId: 'masetero',
      type: 'musculo',
      hint: 'Empieza por «MAS», igual que masticar.'
    },
    {
      id: 'q_shrug_muscle',
      prompt: '¿Qué músculo de la parte alta de la espalda usas al encogerte de hombros?',
      targetId: 'trapecio',
      type: 'musculo',
      hint: 'Tiene nombre de figura geométrica.'
    },
    {
      id: 'q_hug_muscle',
      prompt: '¿Qué músculos del pecho te ayudan a dar un gran abrazo o empujar?',
      targetId: 'pectorales',
      type: 'musculo',
      hint: 'Están en el pecho y tienen forma de abanico.'
    }
  ];

  const PRAISE_CORRECT = [
    '¡Clavado! ¡Qué crack!',
    '¡Exacto! Lo dominas súper bien.',
    '¡Genial! ¡Sigue así!',
    '¡Brutal! ¡Acierto de 10!',
    '¡Súper bien! Tu cerebro está en forma.',
    '¡Boom! ¡A la primera!'
  ];

  const PRAISE_STREAK = [
    '¡Racha imparable! 🔥',
    '¡Estás on fire! ⚡',
    '¡Nivel Doctora activado! 🩺',
    '¡Nadie te para hoy! 🚀'
  ];

  const ENCOURAGE_WRONG = [
    '¡Casi! Mira el truco para recordarlo mejor.',
    '¡No pasa nada! Equivocarse ayuda a memorizar.',
    '¡Buen intento! Fíjate bien dónde está.',
    '¡A la próxima seguro que lo clavas!'
  ];

  function getById(id) {
    return ANATOMY_ITEMS.find(function (item) { return item.id === id; }) || null;
  }

  function getFilteredItems(category) {
    if (category === 'hueso') {
      return ANATOMY_ITEMS.filter(function (i) { return i.type === 'hueso'; });
    }
    if (category === 'musculo') {
      return ANATOMY_ITEMS.filter(function (i) { return i.type === 'musculo'; });
    }
    return ANATOMY_ITEMS.slice();
  }

  function getRankForXp(xp) {
    var current = RANKS[0];
    var next = RANKS[1] || null;
    for (var i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].minXp) {
        current = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    var progress = 100;
    if (next) {
      var span = next.minXp - current.minXp;
      progress = Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)));
    }
    return { current: current, next: next, progress: progress };
  }

  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  App.Data = {
    ZONES: ZONES,
    RANKS: RANKS,
    ACHIEVEMENTS: ACHIEVEMENTS,
    ITEMS: ANATOMY_ITEMS,
    EXTRA_QUIZ_QUESTIONS: EXTRA_QUIZ_QUESTIONS,
    PRAISE_CORRECT: PRAISE_CORRECT,
    PRAISE_STREAK: PRAISE_STREAK,
    ENCOURAGE_WRONG: ENCOURAGE_WRONG,
    getById: getById,
    getFilteredItems: getFilteredItems,
    getRankForXp: getRankForXp,
    shuffle: shuffle,
    pickRandom: pickRandom
  };
})(window.AnatomiaApp);
