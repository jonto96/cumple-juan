/**
 * Cierre de la aventura: 10 álbumes de viajes, carta y resumen del plan.
 *
 * Fotos reales en `public/photos/<viaje>/NN.webp`.
 * Cada `imageUrl` usa `${import.meta.env.BASE_URL}photos/${file}`
 * para GitHub Pages (`/cumple-juan/photos/...`).
 *
 * Audios:
 * - La radio del coche usa chiptune por defecto.
 * - Para MP3 reales, copia los archivos en `public/audio/` y descomenta
 *   `audioUrl` en `src/audio/radioTracks.ts`.
 */

export type AlbumPhoto = {
  imageUrl: string
  caption: string
  alt: string
}

export type TravelAlbum = {
  id: string
  title: string
  date: string
  location: string
  summary: string
  photos: AlbumPhoto[]
}

const photo = (file: string) => `${import.meta.env.BASE_URL}photos/${file}`

export const FINAL_DEDICATION = {
  kicker: 'PARA JUAN',
  title: 'Felices 29',
  paragraphs: [
    'Juan, los últimos 20 no se celebran cualquier día. Vale, puede sonar parecido a lo de Jaca del año pasado, pero entonces solo probamos un día por si no te gustaba.',
    'Visto que sí te puede enganchar, esta vez vamos a tope: dormir a pie de pistas, inmersión total, profesor particular para aprender de verdad y todo pagado.',
    'Ya te veo venir con lo de que hay que ahorrar para una casa: no te asustes, que lo he encontrado bastante barato... y los ratos de este año no hay dinero que los compense.',
    'Este año ha sido uno de los más especiales de mi vida. Irnos a vivir juntos ha sido lo mejor que me ha pasado en años, y ahora vuelvo a sentir de verdad lo qué es llegar a casa: no me imagino abrir la puerta y que no estés tú.',
    'Me haces reír cuando estoy triste, me aguantas cuando estoy insoportable y, hagamos lo que hagamos, si es contigo me lo paso bien. Supongo que eso significa que te quiero —y mucho— y que me siento tremendamente afortunado por estos 6 cumpleaños juntos.',
    'Preparate para disfrutar de la nieve de Gourette del 15 al 19 de enero. Te quiero mucho, Juan.'
  ],
  signoff: 'Jon',
} as const

export const TRAVEL_ALBUMS: TravelAlbum[] = [
  {
    id: "0-nieve",
    title: "Nieve",
    date: "Ene",
    location: "Jaca - Formigal - Astun",
    summary: "Primera vez en la nieve! Superaremos a esta vez a la anterior?",
    photos: [
      {
        imageUrl: photo("0-nieve/01.webp"),
        caption: "Nuestro primer telesilla juntos AAAAAH",
        alt: "Nuestro primer telesilla juntos AAAAAH",
      },
      {
        imageUrl: photo("0-nieve/02.webp"),
        caption: "No es de este viaje pero estamos monisimos.",
        alt: "No es de este viaje pero estamos monisimos.",
      },
      {
        imageUrl: photo("0-nieve/03.webp"),
        caption: "Lo emocionado que estabas :·B",
        alt: "Lo emocionado que estabas :·B",
      },
      {
        imageUrl: photo("0-nieve/04.webp"),
        caption: "Que paisajes! Que guapo! Que bonito todo!!",
        alt: "Que paisajes! Que guapo! Que bonito todo!!",
      }
    ],
  },
  {
    id: "1-casita",
    title: "Casita",
    date: "Feb",
    location: "Calle Goiri 1 esc 2 3B",
    summary: "El paso más grande que hemos dado nunca y que contento estoy de que lo hayamos hecho.",
    photos: [
      {
        imageUrl: photo("1-casita/01.webp"),
        caption: "Despidiendote de tu casita vieja",
        alt: "Despidiendote de tu casita vieja",
      },
      {
        imageUrl: photo("1-casita/02.webp"),
        caption: "Primera de las muchas reuniones en familia en nuestra nueva casita.",
        alt: "Primera de las muchas reuniones en familia en nuestra nueva casita.",
      },
      {
        imageUrl: photo("1-casita/03.webp"),
        caption: "Mi primer cumpleaños viviendo contigo. Regalarme es agotador.",
        alt: "Mi primer cumpleaños viviendo contigo. Regalarme es agotador.",
      },
      {
        imageUrl: photo("1-casita/04.webp"),
        caption: "Las noches de verano en la terracita.",
        alt: "Las noches de verano en la terracita.",
      },
      {
        imageUrl: photo("1-casita/05.webp"),
        caption: "Ni gente sin casa ni casas sin techo.",
        alt: "Ni gente sin casa ni casas sin techo.",
      },
      {
        imageUrl: photo("1-casita/06.webp"),
        caption: "Cambio de gym pero mira lo buenorros que estamos.",
        alt: "Cambio de gym pero mira lo buenorros que estamos.",
      }
    ],
  },
  {
    id: "2-galicia",
    title: "Norte",
    date: "Feb-Mar",
    location: "Donosti y Galicia",
    summary: "Que no falten las visitas a mi norte. Buena sidra siempre y la visita a las niñas que hay que ver lo grandes que están ya...",
    photos: [
      {
        imageUrl: photo("2-galicia/01.webp"),
        caption: "Parece mentira que nuestra hija se fuese a vivir a las islas porque no dejamos de verla ni un mes. Borrachites :s",
        alt: "Parece mentira que nuestra hija se fuese a vivir a las islas porque no dejamos de verla ni un mes. Borrachites :s",
      },
      {
        imageUrl: photo("2-galicia/02.webp"),
        caption: "Rutita por el monte en el que casi morimos por no hacer caso a mi hermana. Que divertido.",
        alt: "Rutita por el monte en el que casi morimos por no hacer caso a mi hermana. Que divertido.",
      },
      {
        imageUrl: photo("2-galicia/03.webp"),
        caption: "De cuando hiciste la campaña de publicidad de las playas de Ferrol. Que divertida eres.",
        alt: "De cuando hiciste la campaña de publicidad de las playas de Ferrol. Que divertida eres.",
      },
      {
        imageUrl: photo("2-galicia/04.webp"),
        caption: "Las ferrolanas y tu. Si es que sois lindisimos.",
        alt: "Las ferrolanas y tu. Si es que sois lindisimos.",
      },
      {
        imageUrl: photo("2-galicia/05.webp"),
        caption: "Que guapo eres. Punto.",
        alt: "Que guapo eres. Punto.",
      },
      {
        imageUrl: photo("2-galicia/06.webp"),
        caption: "Esta foto me encanta. <3",
        alt: "Esta foto me encanta. <3",
      },
      {
        imageUrl: photo("2-galicia/07.webp"),
        caption: "Lujan. Nunca te olvidaremos.",
        alt: "Lujan. Nunca te olvidaremos.",
      }
    ],
  },
  {
    id: "3-penalara",
    title: "Peñalara",
    date: "Abr",
    location: "Peñalara",
    summary: "Excursión, que no viaje... Pero yo lo sentí como ir a los Alpes suizos.",
    photos: [
      {
        imageUrl: photo("3-penalara/01.webp"),
        caption: "Caminito en el que Javijo pensó que moriría",
        alt: "Caminito en el que Javijo pensó que moriría",
      },
      {
        imageUrl: photo("3-penalara/02.webp"),
        caption: "Pero ninguno morimos, ni siquiera Carlos que iba sin mangas y zapatillas de correr en la nieve. Miranos que felices",
        alt: "Pero ninguno morimos, ni siquiera Carlos que iba sin mangas y zapatillas de correr en la nieve. Miranos que felices",
      }
    ],
  },
  {
    id: "4-cadiz",
    title: "Cádiz",
    date: "May",
    location: "Cádiz y El Puerto de Santamaria",
    summary: "El año pasado estuvo más divertido pero que se convierta en tradición es bonito.",
    photos: [
      {
        imageUrl: photo("4-cadiz/01.webp"),
        caption: "Que maja nuestra regordeta. La amo.",
        alt: "Que maja nuestra regordeta. La amo.",
      },
      {
        imageUrl: photo("4-cadiz/02.webp"),
        caption: "Esta foto ni siquiera es de este viaje pero quedaba bien. Así te acuerdas de que yo tambien estoy bueno.",
        alt: "Esta foto ni siquiera es de este viaje pero quedaba bien. Así te acuerdas de que yo tambien estoy bueno.",
      },
      {
        imageUrl: photo("4-cadiz/03.webp"),
        caption: "PeEeeEEerROOo que escandalo de chiquito!! Qué bien te sienta el sur :)",
        alt: "PeEeeEEerROOo que escandalo de chiquito!! Qué bien te sienta el sur :)",
      },
      {
        imageUrl: photo("4-cadiz/04.webp"),
        caption: "La hamaca en la que aprendimos a hacer el capullo jiji",
        alt: "La hamaca en la que aprendimos a hacer el capullo jiji",
      }
    ],
  },
  {
    id: "5-italia",
    title: "Italia",
    date: "Jun",
    location: "Roma - Costa Amalfitana - Ischia - Napoles",
    summary: "Tremendo viaje en familia. Conocimos a la Nonna, tuvimos momentos románticos y sobrevivimos a semana y media con todos los niños. Supervivientes :º",
    photos: [
      {
        imageUrl: photo("5-italia/01.webp"),
        caption: "Primera fotito en Roma. Te la sudo todo lo que te conte sobre la basilica de San Pedro pero salimos monisimos en la foto.",
        alt: "Primera fotito en Roma. Te la sudo todo lo que te conte sobre la basilica de San Pedro pero salimos monisimos en la foto.",
      },
      {
        imageUrl: photo("5-italia/02.webp"),
        caption: "A lo que yo vine... fue a esto!",
        alt: "A lo que yo vine... fue a esto!",
      },
      {
        imageUrl: photo("5-italia/03.webp"),
        caption: "No se puede ser mejor modelo.",
        alt: "No se puede ser mejor modelo.",
      },
      {
        imageUrl: photo("5-italia/04.webp"),
        caption: "Los mejores momentos: cuando nos quedabamos solos.",
        alt: "Los mejores momentos: cuando nos quedabamos solos.",
      },
      {
        imageUrl: photo("5-italia/05.webp"),
        caption: "La lengüitaaaaa :p",
        alt: "La lengüitaaaaa :p",
      },
      {
        imageUrl: photo("5-italia/06.webp"),
        caption: "Que romantico <3 Esta vueltita en moto lo mejor de la costa Amalfitana.",
        alt: "Que romantico <3 Esta vueltita en moto lo mejor de la costa Amalfitana.",
      },
      {
        imageUrl: photo("5-italia/07.webp"),
        caption: "Que contento con tus niños jugando con las olas.",
        alt: "Que contento con tus niños jugando con las olas.",
      },
      {
        imageUrl: photo("5-italia/08.webp"),
        caption: "Foto xulisima que no podia no poner aquí.",
        alt: "Foto xulisima que no podia no poner aquí.",
      },
      {
        imageUrl: photo("5-italia/09.webp"),
        caption: "De cuando compramos un barquito. Te acuerdas? No? Ya... es que nunca pasó...",
        alt: "De cuando compramos un barquito. Te acuerdas? No? Ya... es que nunca pasó...",
      },
      {
        imageUrl: photo("5-italia/10.webp"),
        caption: "Estamos buenorrisimos",
        alt: "Estamos buenorrisimos",
      },
      {
        imageUrl: photo("5-italia/11.webp"),
        caption: "Foto en familia :D",
        alt: "Foto en familia :D",
      }
    ],
  },
  {
    id: "6-sonorama",
    title: "Sonorama",
    date: "Ago",
    location: "Aranda de Duero - Sonorama",
    summary: "Que bien me lo pasé. Lo que me divertí contigo esos tres días con las pistolas, los conciertos, nuestros amigos, todo el plan... fue increíble. TQ",
    photos: [
      {
        imageUrl: photo("6-sonorama/01.webp"),
        caption: "Siempre guapos, aun con un chaparron de verano encima.",
        alt: "Siempre guapos, aun con un chaparron de verano encima.",
      },
      {
        imageUrl: photo("6-sonorama/02.webp"),
        caption: "Primera vez durmiendo juntos en tienda de campaña <3",
        alt: "Primera vez durmiendo juntos en tienda de campaña <3",
      },
      {
        imageUrl: photo("6-sonorama/03.webp"),
        caption: "Vida de camping",
        alt: "Vida de camping",
      },
      {
        imageUrl: photo("6-sonorama/04.webp"),
        caption: "Como puedes seguir siendo tan sexy hasta en estas condiciones :@",
        alt: "Como puedes seguir siendo tan sexy hasta en estas condiciones :@",
      },
      {
        imageUrl: photo("6-sonorama/05.webp"),
        caption: "Que bien nos lo pasamos con nuesta niña con apego dependiente y con el independiente. Bueno... no se si tu lo estabas disfrutando tanto...",
        alt: "Que bien nos lo pasamos con nuesta niña con apego dependiente y con el independiente. Bueno... no se si tu lo estabas disfrutando tanto...",
      },
      {
        imageUrl: photo("6-sonorama/06.webp"),
        caption: "Pero esto si que lo disfrutaste jajaja encontraste tu habitat natural",
        alt: "Pero esto si que lo disfrutaste jajaja encontraste tu habitat natural",
      }
    ],
  },
  {
    id: "7-torremolinos",
    title: "Torremolinos",
    date: "Ago",
    location: "Torremolinos",
    summary: "Por mucho que me queje, que agusto estamos cuando vamos a Torremolinos. Tenemos que ir más.",
    photos: [
      {
        imageUrl: photo("7-torremolinos/01.webp"),
        caption: "Que feliz con tu colchonetita",
        alt: "Que feliz con tu colchonetita",
      },
      {
        imageUrl: photo("7-torremolinos/02.webp"),
        caption: "Sois monisimos",
        alt: "Sois monisimos",
      },
      {
        imageUrl: photo("7-torremolinos/03.webp"),
        caption: "Somos monisimos",
        alt: "Somos monisimos",
      }
    ],
  },
  {
    id: "8-portugal",
    title: "Portugal",
    date: "Ago",
    location: "Lisboa y Algarve",
    summary: "El viaje del verano. Coche, playa, acantilados y por fin solos desconectando una semanita preciosa. Muchas fotos bonitas y la envidia de todo Instagram.",
    photos: [
      {
        imageUrl: photo("8-portugal/01.webp"),
        caption: "Tremendos outfits. Que guapos.",
        alt: "Tremendos outfits. Que guapos.",
      },
      {
        imageUrl: photo("8-portugal/02.webp"),
        caption: "Como buenos bros en nuestra piragua en el Algar de Benagil. Recuerdos de parte del monitor ;)",
        alt: "Como buenos bros en nuestra piragua en el Algar de Benagil. Recuerdos de parte del monitor ;)",
      },
      {
        imageUrl: photo("8-portugal/03.webp"),
        caption: "De las unicas fotos que tenemos dandonos un besito.",
        alt: "De las unicas fotos que tenemos dandonos un besito.",
      },
      {
        imageUrl: photo("8-portugal/04.webp"),
        caption: "BOF... como estamos tan buenos??",
        alt: "BOF... como estamos tan buenos??",
      },
      {
        imageUrl: photo("8-portugal/05.webp"),
        caption: "Que dibujo de conchitas tan bonito te hice.",
        alt: "Que dibujo de conchitas tan bonito te hice.",
      },
      {
        imageUrl: photo("8-portugal/06.webp"),
        caption: "No coments...",
        alt: "No coments...",
      },
      {
        imageUrl: photo("8-portugal/07.webp"),
        caption: "Tuenti",
        alt: "Tuenti",
      },
      {
        imageUrl: photo("8-portugal/08.webp"),
        caption: "Que bonitos acantilados... lastima que no pudiesemos bajar a las calitas...",
        alt: "Que bonitos acantilados... lastima que no pudiesemos bajar a las calitas...",
      }
    ],
  },
  {
    id: "9-belgica",
    title: "Bélgica",
    date: "Oct",
    location: "Bélgica",
    summary: "Gracias por acompañarme de vuelta a mis recuerdos del Erasmus y por aguantar mi mal humor del trayecto de vuelta jeje",
    photos: [
      {
        imageUrl: photo("9-belgica/01.webp"),
        caption: "Gante. Si ya de base es bonito contigo aun más <3",
        alt: "Gante. Si ya de base es bonito contigo aun más <3",
      },
      {
        imageUrl: photo("9-belgica/02.webp"),
        caption: "Foton. Que bien te sientan los viajesitos.",
        alt: "Foton. Que bien te sientan los viajesitos.",
      },
      {
        imageUrl: photo("9-belgica/03.webp"),
        caption: "El lugar donde adoptamos 34 hijas.",
        alt: "El lugar donde adoptamos 34 hijas.",
      },
      {
        imageUrl: photo("9-belgica/04.webp"),
        caption: "Bruselas. Detrás un niño meando.",
        alt: "Bruselas. Detrás un niño meando.",
      },
      {
        imageUrl: photo("9-belgica/05.webp"),
        caption: "Amberes. Dices que no soportas la lluvia pero ahí no te paró de visitar un barrio chulisimo con escaparates preciosos.",
        alt: "Amberes. Dices que no soportas la lluvia pero ahí no te paró de visitar un barrio chulisimo con escaparates preciosos.",
      }
    ],
  },
]

export const TRIP_PLAN = {
  kicker: 'EL PLAN',
  title: 'Gourette · 15–19 enero 2027',
  lines: [
    'Salida el viernes a las 14:30 desde Calle Goiri 1, Madrid',
    'Ruta de 5 h 33 min hasta el Club Belambra Lou Sarri',
    '4 noches en Gourette a pie de pistas',
    '3 días de esqui con hora y media de clases particulares al día'
  ],
} as const

export const TRIP_SUMMARY = [
  'Alojamiento 4 noches · 15–19 ene',
  'Media pensión',
  'Forfait 3 días',
  'Material 3 días',
  'Clases particulares 1,5 h x 3 días',
] as const

export const HOTEL_URL = 'https://www.gourette.com/en/holiday-villages/belambra-club-lou-sarri/'
export const GOURETTE_URL = 'https://www.gourette.com/'
