import { AdventDay, AnnualMilestone, CardTemplate } from '../types/advent';

const withBase = (assetPath: string): string =>
  `${import.meta.env.BASE_URL}${assetPath.replace(/^\/+/, '')}`;

/**
 * Generated high-resolution static visual assets mapped cleanly by filename.
 */
export const GENERATED_ASSETS = {
  heroHearth: withBase('src/assets/images/hero_advent_hearth_1796947770456.jpg'),
  templateGold: withBase('src/assets/images/template_classic_gold_1796947770447.jpg'),
  portraitWoman: withBase('src/assets/images/gift_woman_portrait_1796947771535.jpg'),
  portraitMan: withBase('src/assets/images/gift_man_portrait_1796947771657.jpg'),
  portraitSenior: withBase('src/assets/images/gift_senior_wisdom_1796947771254.jpg'),
  portraitGirl: withBase('src/assets/images/gift_child_girl_1797375301869.jpg'),
  portraitBoy: withBase('src/assets/images/gift_child_boy_1797375302231.jpg'),
  portraitMatureWoman: withBase('src/assets/images/gift_mature_woman_1797375302406.jpg'),
  portraitSeniorMan: withBase('src/assets/images/gift_senior_man_1797375302911.jpg'),
  farewellLake: withBase('src/assets/images/farewell_new_year_1796947772042.jpg'),
} as const;

/**
 * Curated pre-designed greeting card templates for instant customization and high-res PNG export.
 */
export const CARD_TEMPLATES: CardTemplate[] = [
  {
    id: 'botanica-dorada',
    name: 'Botánica Dorada',
    subtitle: 'Papel algodón marfil con pino y hoja de oro',
    bgHex: '#F7F3EA',
    surfaceHex: '#FFFFFF',
    accentHex: '#9A6B22',
    textHex: '#1F2D27',
    mutedHex: '#5B6862',
    borderHex: '#D8C9A8',
    patternImage: GENERATED_ASSETS.templateGold,
  },
  {
    id: 'noche-nordica',
    name: 'Noche Nórdica',
    subtitle: 'Abeto profundo con destellos ámbar',
    bgHex: '#10241F',
    surfaceHex: '#17312B',
    accentHex: '#E9B949',
    textHex: '#F6F4EE',
    mutedHex: '#B6C7C0',
    borderHex: '#2C5047',
  },
  {
    id: 'hogar-escarlata',
    name: 'Hogar Escarlata',
    subtitle: 'Terciopelo carmesí y tipografía clásica',
    bgHex: '#4E161B',
    surfaceHex: '#631D24',
    accentHex: '#F3D299',
    textHex: '#FFF8F2',
    mutedHex: '#E3C3C5',
    borderHex: '#84343B',
  },
  {
    id: 'brisa-invernal',
    name: 'Brisa Invernal',
    subtitle: 'Pizarra serena y plata minimalista',
    bgHex: '#EDF2F6',
    surfaceHex: '#FFFFFF',
    accentHex: '#2A4D69',
    textHex: '#182635',
    mutedHex: '#556779',
    borderHex: '#CBD8E4',
  },
  {
    id: 'calido-pergamino',
    name: 'Cálido Pergamino',
    subtitle: 'Arena cálida con acento bronce',
    bgHex: '#EFE7DA',
    surfaceHex: '#FAF6F0',
    accentHex: '#8B4A2B',
    textHex: '#2D211B',
    mutedHex: '#6F5E55',
    borderHex: '#D4C2AF',
  },
];

/**
 * Default 24-day Advent calendar entries combining emotive reflections,
 * daily physical/mental wellness challenges, and personalized loved-one gifts.
 */
export const INITIAL_ADVENT_DAYS: AdventDay[] = [
  {
    day: 1,
    title: 'La Primera Luz del Mes',
    reflection:
      'Cada diciembre trae una invitación silenciosa: bajar el ritmo, agradecer lo vivido y mirar con ternura el camino que aún queda por recorrer.',
    quoteAuthor: 'Reflexión de Adviento',
    challengeTitle: 'Tres respiraciones conscientes al despertar',
    challengeDescription:
      'Antes de revisar el teléfono, inhala profundo durante 4 segundos, sostén 4 y exhala lento en 6 mientras agradeces un motivo por el cual sonreír hoy.',
    healthCategory: 'Mente y Calma',
    recipientName: 'Sofía',
    recipientGender: 'Mujer',
    recipientAgeGroup: 'Juventud (13-29 años)',
    relationship: 'Hermana',
    personalMessage:
      'Tu alegría ilumina cada mesa que compartimos. Que este mes te regale calma, sueños grandes y días llenos de salud.',
    templateId: 'botanica-dorada',
    artworkUrl: GENERATED_ASSETS.portraitWoman,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 2,
    title: 'Calor en las Manos',
    reflection:
      'Cuidar tu cuerpo también es una forma de amor hacia quienes te rodean. Pequeños gestos diarios construyen años enteros de vitalidad.',
    quoteAuthor: 'Sabiduría Invernal',
    challengeTitle: 'Hidratación tibia e infusión natural',
    challengeDescription:
      'Bebe un vaso de agua al levantarte y prepara una infusión sin azúcar por la tarde para reconfortar tu cuerpo.',
    healthCategory: 'Cuerpo y Energía',
    recipientName: 'Mateo',
    recipientGender: 'Hombre',
    recipientAgeGroup: 'Adultez (30-59 años)',
    relationship: 'Esposo / Pareja',
    personalMessage:
      'Gracias por ser refugio en los días fríos y compañero en cada meta. Te deseo paz en el corazón y energía renovada.',
    templateId: 'noche-nordica',
    artworkUrl: GENERATED_ASSETS.portraitMan,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 3,
    title: 'Raíces que Sostienen',
    reflection:
      'Quienes caminaron antes que nosotros dejaron huellas de paciencia y coraje. Honrar su historia nos da fuerza para seguir creciendo.',
    quoteAuthor: 'Memoria Familiar',
    challengeTitle: 'Llamada de voz con cariño',
    challengeDescription:
      'Dedica 10 minutos hoy a llamar o enviar un audio sincero a un mayor de tu familia preguntándole por un recuerdo feliz de su infancia.',
    healthCategory: 'Vínculos y Amor',
    recipientName: 'Abuelos Elena y Carlos',
    recipientGender: 'Familia / Pareja',
    recipientAgeGroup: 'Plenitud (60+ años)',
    relationship: 'Abuelos',
    personalMessage:
      'Su ejemplo de ternura y constancia es el mejor regalo que recibimos cada año. Los abrazamos con todo nuestro amor.',
    templateId: 'calido-pergamino',
    artworkUrl: GENERATED_ASSETS.portraitSenior,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 4,
    title: 'Pasos Bajo el Aire Fresco',
    reflection:
      'Mover el cuerpo despeja la mente más rápido que mil preocupaciones. Incluso veinte minutos de caminata transforman la perspectiva del día.',
    quoteAuthor: 'Bienestar Diario',
    challengeTitle: 'Caminata consciente de 20 minutos',
    challengeDescription:
      'Sal a caminar a paso firme observando los árboles, el cielo y tu respiración sin auriculares durante los primeros 5 minutos.',
    healthCategory: 'Cuerpo y Energía',
    recipientName: 'Valeria',
    recipientGender: 'Mujer',
    recipientAgeGroup: 'Adultez (30-59 años)',
    relationship: 'Mejor amiga',
    personalMessage:
      'Amiga, gracias por caminar conmigo incluso en las cuestas más empinadas de este año. ¡Brindo por tu salud y tu luz!',
    templateId: 'brisa-invernal',
    artworkUrl: GENERATED_ASSETS.portraitWoman,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 5,
    title: 'El Valor de lo Sencillo',
    reflection:
      'La felicidad rara vez llega con ruido; suele esconderse en una comida compartida, una risa espontánea o una manta tibia.',
    quoteAuthor: 'Crónica de Invierno',
    challengeTitle: 'Cena sin pantallas',
    challengeDescription:
      'Deja el móvil lejos de la mesa durante la cena y saborea cada bocado conversando o escuchando música suave.',
    healthCategory: 'Mente y Calma',
    recipientName: 'Daniel',
    recipientGender: 'Hombre',
    recipientAgeGroup: 'Juventud (13-29 años)',
    relationship: 'Hermano / Primo',
    personalMessage:
      'Que nunca te falte curiosidad para aprender ni momentos tranquilos para disfrutar todo lo bueno que estás logrando.',
    templateId: 'hogar-escarlata',
    artworkUrl: GENERATED_ASSETS.portraitMan,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 6,
    title: 'Gratitud Escrita',
    reflection:
      'Cuando escribimos lo que agradecemos, entrenamos al corazón para descubrir abundancia donde antes solo veía rutina.',
    quoteAuthor: 'Diario de Luz',
    challengeTitle: 'Tres motivos de gratitud del año',
    challengeDescription:
      'Anota tres momentos o aprendizajes de este año por los que hoy sientes orgullo y regístralos también en tu resumen anual.',
    healthCategory: 'Propósito y Gratitud',
    recipientName: 'Mamá Carmen',
    recipientGender: 'Mujer',
    recipientAgeGroup: 'Plenitud (60+ años)',
    relationship: 'Madre',
    personalMessage:
      'Mamá, tu entrega silenciosa y tu abrazo siempre llegan justo a tiempo. Que la vida te devuelva multiplicada toda tu bondad.',
    templateId: 'botanica-dorada',
    artworkUrl: GENERATED_ASSETS.portraitMatureWoman,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 7,
    title: 'Descanso Reparador',
    reflection:
      'Dormir bien no es perder el tiempo; es darle permiso al cuerpo y al alma de reconstruirse para el mañana.',
    quoteAuthor: 'Salud Nocturna',
    challengeTitle: 'Atardecer digital 45 minutos antes',
    challengeDescription:
      'Apaga pantallas 45 minutos antes de dormir, atenúa las luces y lee un capítulo corto o estira suavemente los hombros.',
    healthCategory: 'Cuerpo y Energía',
    recipientName: 'Lucía',
    recipientGender: 'Mujer',
    recipientAgeGroup: 'Adultez (30-59 años)',
    relationship: 'Amiga y colega',
    personalMessage:
      'Admiro tu fuerza y sensibilidad. Deseo que este cierre de año te regale noches serenas y mañanas llenas de propósito.',
    templateId: 'noche-nordica',
    artworkUrl: GENERATED_ASSETS.portraitWoman,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 8,
    title: 'Fuerza Amable',
    reflection:
      'No necesitas avanzar perfecto cada día; solo necesitas ser amable contigo cuando retomas el paso.',
    quoteAuthor: 'Inspiración de Adviento',
    challengeTitle: 'Pausa activa de movilidad',
    challengeDescription:
      'Levántate cada 2 horas, estira espalda, cuello y muñecas durante 3 minutos para liberar la tensión acumulada.',
    healthCategory: 'Cuerpo y Energía',
    recipientName: 'Papá Javier',
    recipientGender: 'Hombre',
    recipientAgeGroup: 'Plenitud (60+ años)',
    relationship: 'Padre',
    personalMessage:
      'Papá, tu serenidad y tus consejos son mi brújula. Que cada día de este invierno te encuentre fuerte, sano y muy feliz.',
    templateId: 'calido-pergamino',
    artworkUrl: GENERATED_ASSETS.portraitSeniorMan,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 9,
    title: 'Palabras que Abrazan',
    reflection:
      'Nunca subestimes el poder de decir "te aprecio" a tiempo. Una frase honesta puede cambiar la semana entera de alguien.',
    quoteAuthor: 'Puentes de Invierno',
    challengeTitle: 'Mensaje de reconocimiento sincero',
    challengeDescription:
      'Envía una nota de agradecimiento específica a alguien que haya hecho tu año más liviano.',
    healthCategory: 'Vínculos y Amor',
    recipientName: 'Andrés',
    recipientGender: 'Hombre',
    recipientAgeGroup: 'Adultez (30-59 años)',
    relationship: 'Amigo cercano',
    personalMessage:
      'Gracias por tu lealtad y buen humor en cada etapa. Que el próximo año nos regale muchos motivos para celebrar.',
    templateId: 'brisa-invernal',
    artworkUrl: GENERATED_ASSETS.portraitMan,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 10,
    title: 'Alimento que Nutre',
    reflection:
      'Elegir alimentos frescos y coloridos es celebrar la vida desde adentro hacia afuera.',
    quoteAuthor: 'Mesa Saludable',
    challengeTitle: 'Plato arcoíris en tu almuerzo',
    challengeDescription:
      'Incluye al menos tres colores naturales de vegetales o frutas de temporada en tu comida principal de hoy.',
    healthCategory: 'Cuerpo y Energía',
    recipientName: 'Camila',
    recipientGender: 'Mujer',
    recipientAgeGroup: 'Niñez (5-12 años)',
    relationship: 'Sobrina / Hija',
    personalMessage:
      'Tu risa es la melodía más bonita de esta Navidad. Sigue explorando el mundo con esa chispa tan tuya.',
    templateId: 'hogar-escarlata',
    artworkUrl: GENERATED_ASSETS.portraitGirl,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 11,
    title: 'Silencio Fértil',
    reflection:
      'En medio de las prisas de diciembre, cinco minutos de silencio son un santuario donde vuelven las buenas ideas.',
    quoteAuthor: 'Calma Interior',
    challengeTitle: 'Meditación breve de 5 minutos',
    challengeDescription:
      'Siéntate cómodo, cierra los ojos y escucha únicamente tu respiración y los sonidos lejanos durante 5 minutos.',
    healthCategory: 'Mente y Calma',
    recipientName: 'Gabriel',
    recipientGender: 'Hombre',
    recipientAgeGroup: 'Niñez (5-12 años)',
    relationship: 'Sobrino / Hijo',
    personalMessage:
      'Que tu imaginación siga volando alto y que cada aventura te enseñe a ser valiente, noble y alegre.',
    templateId: 'noche-nordica',
    artworkUrl: GENERATED_ASSETS.portraitBoy,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 12,
    title: 'Mitad del Camino',
    reflection:
      'Has recorrido medio Adviento. Celebra lo que has sostenido con constancia y suelta lo que ya cumplió su ciclo.',
    quoteAuthor: 'Horizonte de Diciembre',
    challengeTitle: 'Ordena un rincón de tu hogar',
    challengeDescription:
      'Dedica 15 minutos a despejar tu escritorio o mesita de noche para regalarle claridad visual a tu mente.',
    healthCategory: 'Propósito y Gratitud',
    recipientName: 'Isabel',
    recipientGender: 'Mujer',
    recipientAgeGroup: 'Adultez (30-59 años)',
    relationship: 'Tía / Mentora',
    personalMessage:
      'Tu sabiduría práctica y tu calidez hacen mejor cualquier lugar. Gracias por inspirarme siempre a dar lo mejor.',
    templateId: 'botanica-dorada',
    artworkUrl: GENERATED_ASSETS.portraitMatureWoman,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 13,
    title: 'Luz en la Mirada',
    reflection:
      'Aun en los días más cortos del invierno, llevamos dentro la capacidad de encender entusiasmo y esperanza.',
    quoteAuthor: 'Solsticio Cercano',
    challengeTitle: 'Baño de luz natural por la mañana',
    challengeDescription:
      'Recibe 10 minutos de luz natural al aire libre o junto a una ventana abierta para regular tu energía y estado de ánimo.',
    healthCategory: 'Cuerpo y Energía',
    recipientName: 'Ricardo',
    recipientGender: 'Hombre',
    recipientAgeGroup: 'Adultez (30-59 años)',
    relationship: 'Compañero de equipo',
    personalMessage:
      'Trabajar contigo hace que los retos pesen la mitad. Que disfrutes unas fiestas llenas de descanso y alegría.',
    templateId: 'brisa-invernal',
    artworkUrl: GENERATED_ASSETS.portraitMan,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 14,
    title: 'Generosidad Activa',
    reflection:
      'Dar sin esperar aplausos ensancha el alma y nos recuerda cuánto bien podemos sembrar con gestos pequeños.',
    quoteAuthor: 'Corazón Abierto',
    challengeTitle: 'Un acto anónimo de amabilidad',
    challengeDescription:
      'Realiza hoy un gesto amable inesperado: cede el paso con una sonrisa, comparte un café o dona algo en buen estado.',
    healthCategory: 'Vínculos y Amor',
    recipientName: 'Paula',
    recipientGender: 'Mujer',
    recipientAgeGroup: 'Juventud (13-29 años)',
    relationship: 'Amiga',
    personalMessage:
      'Tu corazón generoso deja huella en todo lo que tocas. Que nunca te falten abrazos sinceros ni salud plena.',
    templateId: 'hogar-escarlata',
    artworkUrl: GENERATED_ASSETS.portraitWoman,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 15,
    title: 'Ritmo Propio',
    reflection:
      'No compitas con el reloj de nadie más. Tu proceso tiene su propia estación y está floreciendo justo a tiempo.',
    quoteAuthor: 'Paz Cotidiana',
    challengeTitle: 'Di "no" con amabilidad a un exceso',
    challengeDescription:
      'Protege tu bienestar emocional eligiendo priorizar lo importante hoy en lugar de saturar tu agenda.',
    healthCategory: 'Mente y Calma',
    recipientName: 'Tomás',
    recipientGender: 'Hombre',
    recipientAgeGroup: 'Plenitud (60+ años)',
    relationship: 'Tío / Padrino',
    personalMessage:
      'Tus historias y tu risa franca son un tesoro familiar. Te deseamos salud de hierro y días luminosos.',
    templateId: 'calido-pergamino',
    artworkUrl: GENERATED_ASSETS.portraitSenior,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 16,
    title: 'Movimiento Alegre',
    reflection:
      'El cuerpo celebra cuando lo movemos con música y disfrute, no solo por obligación.',
    quoteAuthor: 'Energía Festiva',
    challengeTitle: '15 minutos de música y movimiento',
    challengeDescription:
      'Pon tu canción navideña favorita del reproductor y baila o haz estiramientos suaves hasta activar tu circulación.',
    healthCategory: 'Cuerpo y Energía',
    recipientName: 'Mariana',
    recipientGender: 'Mujer',
    recipientAgeGroup: 'Adultez (30-59 años)',
    relationship: 'Prima',
    personalMessage:
      'Prima querida, que la música y las risas llenen tu casa este diciembre y todo el año que viene.',
    templateId: 'botanica-dorada',
    artworkUrl: GENERATED_ASSETS.portraitWoman,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 17,
    title: 'Escucha Profunda',
    reflection:
      'Escuchar sin interrumpir ni apresurar respuestas es uno de los regalos más raros y valiosos que podemos ofrecer.',
    quoteAuthor: 'Encuentro Humano',
    challengeTitle: 'Conversación presente de 15 minutos',
    challengeDescription:
      'Escucha hoy a alguien cercano mirando a los ojos, sin mirar notificaciones ni interrumpir.',
    healthCategory: 'Vínculos y Amor',
    recipientName: 'Fernando',
    recipientGender: 'Hombre',
    recipientAgeGroup: 'Juventud (13-29 años)',
    relationship: 'Amigo de la universidad',
    personalMessage:
      'Aunque pase el tiempo, nuestra amistad sigue firme. ¡Por más cafés, metas cumplidas y buena salud!',
    templateId: 'noche-nordica',
    artworkUrl: GENERATED_ASSETS.portraitMan,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 18,
    title: 'Compasión Contigo',
    reflection:
      'Háblate hoy con la misma dulzura con la que consolarías a la persona que más amas en el mundo.',
    quoteAuthor: 'Cuidado Interior',
    challengeTitle: 'Carta breve de aliento propio',
    challengeDescription:
      'Reconoce en voz alta un obstáculo difícil que superaste este año y felicítate con sinceridad.',
    healthCategory: 'Mente y Calma',
    recipientName: 'Beatriz',
    recipientGender: 'Mujer',
    recipientAgeGroup: 'Plenitud (60+ años)',
    relationship: 'Suegra / Madrina',
    personalMessage:
      'Gracias por recibirnos siempre con mesa puesta y corazón grande. Que este cierre de año te colme de bienestar.',
    templateId: 'calido-pergamino',
    artworkUrl: GENERATED_ASSETS.portraitMatureWoman,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 19,
    title: 'Postura y Presencia',
    reflection:
      'Abrir el pecho y erguir la espalda cambia incluso la manera en que respiramos y enfrentamos el día.',
    quoteAuthor: 'Vitalidad Física',
    challengeTitle: 'Rutina de postura y cuello',
    challengeDescription:
      'Haz 10 rotaciones suaves de hombros hacia atrás y respira abriendo el pecho frente a una ventana.',
    healthCategory: 'Cuerpo y Energía',
    recipientName: 'Sebastián',
    recipientGender: 'Hombre',
    recipientAgeGroup: 'Adultez (30-59 años)',
    relationship: 'Cuñado / Amigo',
    personalMessage:
      'Que estos días festivos te regalen descanso merecido y la alegría de ver crecer a quienes amas.',
    templateId: 'brisa-invernal',
    artworkUrl: GENERATED_ASSETS.portraitMan,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 20,
    title: 'Recuerdos Compartidos',
    reflection:
      'Las fotografías y las anécdotas guardan la magia de saber que hemos sido profundamente amados.',
    quoteAuthor: 'Álbum del Alma',
    challengeTitle: 'Comparte una foto y una historia',
    challengeDescription:
      'Busca una fotografía significativa del año y compártela con un ser querido recordando por qué fue especial.',
    healthCategory: 'Vínculos y Amor',
    recipientName: 'Familia Completa',
    recipientGender: 'Familia / Pareja',
    recipientAgeGroup: 'Adultez (30-59 años)',
    relationship: 'Hogar y Familia',
    personalMessage:
      'No importa lo lejos o cerca que estemos: nuestro lazo es hogar en cualquier estación del año.',
    templateId: 'hogar-escarlata',
    artworkUrl: GENERATED_ASSETS.heroHearth,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 21,
    title: 'Solsticio de Esperanza',
    reflection:
      'Incluso en la noche más larga del año comienza el regreso gradual de la luz. Todo ciclo difícil también cede paso a la claridad.',
    quoteAuthor: 'Solsticio de Invierno',
    challengeTitle: 'Infusión nocturna y diario de logros',
    challengeDescription:
      'Prepara una bebida cálida sin cafeína y añade al menos un hito importante a tu resumen del 31 de diciembre.',
    healthCategory: 'Propósito y Gratitud',
    recipientName: 'Clara',
    recipientGender: 'Mujer',
    recipientAgeGroup: 'Juventud (13-29 años)',
    relationship: 'Amiga',
    personalMessage:
      'Que la luz nueva de esta temporada ilumine cada proyecto que emprendas con salud y valentía.',
    templateId: 'noche-nordica',
    artworkUrl: GENERATED_ASSETS.portraitWoman,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 22,
    title: 'Ligereza Emocional',
    reflection:
      'Perdonar —a otros y a uno mismo— es vaciar la mochila antes de empezar una nueva travesía.',
    quoteAuthor: 'Sendero Sereno',
    challengeTitle: 'Suelta una preocupación pendiente',
    challengeDescription:
      'Identifica algo que no puedes controlar hoy, respira profundo y decide enfocar tu energía en lo que sí está en tus manos.',
    healthCategory: 'Mente y Calma',
    recipientName: 'Héctor',
    recipientGender: 'Hombre',
    recipientAgeGroup: 'Plenitud (60+ años)',
    relationship: 'Maestro / Mentor',
    personalMessage:
      'Tus enseñanzas siguen dando fruto en nuestra vida diaria. Gracias por tanta paciencia y vocación.',
    templateId: 'botanica-dorada',
    artworkUrl: GENERATED_ASSETS.portraitSeniorMan,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 23,
    title: 'Mesa Lista con Amor',
    reflection:
      'La verdadera celebración no se mide en lujos, sino en el cuidado que ponemos al preparar un detalle para otros.',
    quoteAuthor: 'Víspera Serena',
    challengeTitle: 'Prepara un snack o plato saludable',
    challengeDescription:
      'Comparte frutas frescas, frutos secos o un postre casero equilibrado con alguien de tu casa o trabajo.',
    healthCategory: 'Cuerpo y Energía',
    recipientName: 'Natalia',
    recipientGender: 'Mujer',
    recipientAgeGroup: 'Adultez (30-59 años)',
    relationship: 'Vecina / Amiga',
    personalMessage:
      'Qué fortuna contar con tu sonrisa y apoyo en el día a día. ¡Muy felices fiestas llenas de salud!',
    templateId: 'hogar-escarlata',
    artworkUrl: GENERATED_ASSETS.portraitWoman,
    opened: false,
    challengeCompleted: false,
  },
  {
    day: 24,
    title: 'Nochebuena de Luz y Abrazo',
    reflection:
      'Hoy celebramos el milagro sencillo de estar vivos, de poder amar, agradecer y volver a empezar con el corazón encendido.',
    quoteAuthor: 'Nochebuena',
    challengeTitle: 'Brindis de gratitud por la salud',
    challengeDescription:
      'Antes de cenar, comparte en voz alta un agradecimiento por la salud, la compañía y los aprendizajes de todo este año.',
    healthCategory: 'Propósito y Gratitud',
    recipientName: 'Todos mis seres queridos',
    recipientGender: 'Familia / Pareja',
    recipientAgeGroup: 'Adultez (30-59 años)',
    relationship: 'Familia y Amigos',
    personalMessage:
      'Que esta noche abrace cada rincón de nuestro hogar con paz, salud duradera y amor sincero. ¡Feliz Navidad!',
    templateId: 'botanica-dorada',
    artworkUrl: GENERATED_ASSETS.heroHearth,
    opened: false,
    challengeCompleted: false,
  },
];

/**
 * Default annual milestones seeded for the December 31st interactive year-end summary.
 * Users can add, edit, or delete milestones, and Advent completions sync automatically.
 */
export const INITIAL_MILESTONES: AnnualMilestone[] = [
  {
    id: 'm-1',
    month: 2,
    title: 'Retomé caminatas matutinas constantes',
    category: 'Cuerpo y Energía',
    impactScore: 8,
    note: 'Tres días por semana al aire libre mejoraron mi energía y descanso.',
  },
  {
    id: 'm-2',
    month: 4,
    title: 'Aprendí a poner límites saludables',
    category: 'Mente y Calma',
    impactScore: 9,
    note: 'Prioricé mis horas de sueño y reduje el estrés laboral.',
  },
  {
    id: 'm-3',
    month: 6,
    title: 'Reencuentro familiar de mitad de año',
    category: 'Vínculos y Amor',
    impactScore: 10,
    note: 'Compartimos mesa, historias y fotos que atesoraré siempre.',
  },
  {
    id: 'm-4',
    month: 8,
    title: 'Completé mi meta de lectura y formación',
    category: 'Propósito y Gratitud',
    impactScore: 8,
    note: 'Terminé proyectos personales que llevaba tiempo postergando.',
  },
  {
    id: 'm-5',
    month: 10,
    title: 'Chequeo médico preventivo al día',
    category: 'Cuerpo y Energía',
    impactScore: 9,
    note: 'Cuidar mi salud a tiempo me dio tranquilidad para cerrar el año.',
  },
  {
    id: 'm-6',
    month: 11,
    title: 'Diario semanal de gratitud y calma',
    category: 'Mente y Calma',
    impactScore: 8,
    note: 'Registrar lo bueno de cada semana transformó mi ánimo.',
  },
];

export const MONTH_NAMES_SHORT = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];
