/** Rincón "Para hacer en casa": experimentos de verdad, con cosas de la cocina y siempre con un grande. */
export interface HomeExperiment {
  id: string
  title: string
  emoji: string
  color: string
  /** Cuánto lleva, para el grande. */
  time: string
  /** Qué hay que juntar. */
  needs: string[]
  /** Se piensa antes de empezar. */
  guess: string
  steps: string[]
  /** Cuidados, para el grande. */
  care: string
  /** Se abre después de probar. */
  why: string
}

export const HOME: HomeExperiment[] = [
  {
    id: 'pileta',
    title: 'La pileta de pruebas',
    emoji: '🛁',
    color: '#cfe6ee',
    time: '15 minutos',
    needs: ['Una palangana con agua', '6 cosas que se puedan mojar', 'Una toalla'],
    guess: '¿Cuáles van a flotar y cuáles se van a hundir?',
    steps: ['Hacé dos montoncitos: las que van a flotar y las que se van a hundir.', 'Ponelas en el agua, de a una.', '¿Hubo alguna sorpresa? Cambiala de montoncito.'],
    care: 'Cerca del agua, siempre con un grande. Al terminar, vacíen la palangana.',
    why: 'Flota lo que es liviano para el tamaño que tiene. Por eso una manzana flota y una moneda se hunde.',
  },
  {
    id: 'barco',
    title: 'El barco de aluminio',
    emoji: '⛵',
    color: '#dfe3f3',
    time: '15 minutos',
    needs: ['2 pedazos iguales de papel de aluminio', 'Una palangana con agua', 'Muchas monedas'],
    guess: '¿Cuántas monedas va a aguantar tu barco?',
    steps: ['Con un pedazo hacé una bolita bien apretada. Con el otro, un barco.', 'Poné los dos en el agua. ¿Cuál flota mejor?', 'Subí monedas al barco, de a una, hasta que se hunda. ¡Contalas!'],
    care: 'Las monedas no van a la boca. Cerca del agua, siempre con un grande.',
    why: 'Los dos pesan lo mismo, pero el barco ocupa más lugar en el agua, y el agua lo sostiene.',
  },
  {
    id: 'volcan',
    title: 'El volcán de espuma',
    emoji: '🌋',
    color: '#f8dccf',
    time: '10 minutos',
    needs: ['Un vaso adentro de una fuente', '2 cucharadas de bicarbonato', 'Medio vaso de vinagre', 'Un chorrito de detergente'],
    guess: '¿Qué va a pasar cuando se junten?',
    steps: ['Poné el bicarbonato y el detergente en el vaso.', 'Echá el vinagre de a poquito.', '¡Mirá cómo sube la espuma!'],
    care: 'No se toma y no tiene que ir a los ojos. No lo hagan nunca en un frasco o una botella con tapa.',
    why: 'Al juntarse, el bicarbonato y el vinagre hacen un gas. Ese gas llena el detergente de burbujas, y la espuma sube.',
  },
  {
    id: 'leche',
    title: 'La leche de colores',
    emoji: '🌈',
    color: '#f6e3f0',
    time: '10 minutos',
    needs: ['Un plato con leche entera', 'Colorante de comida', 'Un hisopo con detergente'],
    guess: '¿Qué van a hacer los colores cuando los toque el detergente?',
    steps: ['Poné gotitas de colores en la leche. No revuelvas.', 'Tocá el centro con el hisopo con detergente y dejalo quieto.', '¡Mirá cómo corren los colores!'],
    care: 'Esta leche ya no se toma. El colorante mancha la ropa.',
    why: 'La leche tiene un poquito de grasa. El detergente persigue la grasa, y al moverse arrastra los colores.',
  },
  {
    id: 'huevo',
    title: 'El huevo que sube',
    emoji: '🥚',
    color: '#fbeec6',
    time: '10 minutos',
    needs: ['Un vaso grande con agua', 'Un huevo crudo', 'Mucha sal', 'Una cuchara'],
    guess: '¿Podemos hacer que flote un huevo que se hunde?',
    steps: ['Poné el huevo en el agua. ¡Se hunde!', 'Sacalo, poné 6 cucharadas de sal y revolvé mucho.', 'Volvé a poner el huevo. Si no sube, agregá más sal.'],
    care: 'Después de tocar el huevo crudo, a lavarse las manos. El agua salada no se toma.',
    why: 'El agua con mucha sal es más pesada y sostiene mejor las cosas. Por eso también es más fácil flotar en el mar.',
  },
  {
    id: 'sombra',
    title: 'La sombra que camina',
    emoji: '☀️',
    color: '#fdeab8',
    time: '3 ratitos en un día de sol',
    needs: ['Un muñeco que se quede parado', 'Una tiza, o papel y lápiz'],
    guess: '¿La sombra va a quedarse siempre en el mismo lugar?',
    steps: ['A la mañana, poné el muñeco al sol y dibujá el borde de su sombra.', 'Al mediodía, sin moverlo, dibujala otra vez.', 'A la tarde, una vez más. ¿Cuál es la más larga?'],
    care: 'Nunca miren al sol directo. Gorra y protector solar.',
    why: 'Durante el día vemos al sol en distintos lugares del cielo. Por eso la sombra cambia de lugar y de tamaño.',
  },
  {
    id: 'hielos',
    title: 'La carrera de hielos',
    emoji: '🧊',
    color: '#d3e8f3',
    time: '30 minutos, para mirar de a ratos',
    needs: ['3 hielos iguales', '3 platitos', 'Una media de lana'],
    guess: '¿Cuál se va a derretir primero? ¿Y cuál último?',
    steps: ['Poné un hielo al sol y otro a la sombra.', 'El tercero, también a la sombra pero adentro de la media.', 'Miralos cada 5 minutos.'],
    care: 'Si el piso se moja, a secarlo para no resbalar.',
    why: 'Al sol hay más calor, y se derrite primero. La media no da calor: frena el calor que viene de afuera, y ese hielo dura más.',
  },
  {
    id: 'poroto',
    title: 'El poroto que crece',
    emoji: '🌱',
    color: '#dcebd0',
    time: 'Unos 10 días',
    needs: ['2 frascos sin tapa', 'Algodón', '4 porotos secos', 'Agua'],
    guess: '¿Van a crecer igual con agua y sin agua?',
    steps: ['Poné algodón y 2 porotos en cada frasco, contra el vidrio.', 'Mojá el algodón de uno solo. Dejalos juntos, cerca de una ventana.', 'Mojalo un poquito todos los días y dibujá lo que ves.'],
    care: 'Los porotos crudos no se comen. El algodón va húmedo, no lleno de agua.',
    why: 'La semilla necesita agua para despertarse. Es una prueba justa: lo único que cambia es el agua.',
  },
]
