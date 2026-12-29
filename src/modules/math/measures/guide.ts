/** Rincón "¿Cuánto es…?": cada cantidad explicada con cosas de todos los días. */
export interface Amount {
  id: string
  label: string
  /** Otra forma de verlo, para leer en voz alta. */
  about: string
  examples: { pic: string; text: string }[]
  /** Para hacer en casa, lejos de la pantalla. */
  tryIt: string
  /** Segundos para sentir pasar ese tiempo con la tortuga. */
  feel?: number
  /** Minutos que se pintan en el reloj. */
  clock?: number
}

export interface AmountGroup {
  id: string
  title: string
  emoji: string
  color: string
  amounts: Amount[]
}

export const GUIDE: AmountGroup[] = [
  {
    id: 'tiempo',
    title: 'Tiempo',
    emoji: '⏰',
    color: '#d3e6e9',
    amounts: [
      {
        id: '1-segundo',
        label: '1 segundo',
        about: 'Es cortito, cortito.',
        examples: [
          { pic: '👏', text: 'un aplauso' },
          { pic: '🤧', text: 'un estornudo' },
        ],
        tryIt: 'Decí «un elefante». Tardaste más o menos 1 segundo.',
      },
      {
        id: '10-segundos',
        label: '10 segundos',
        about: 'Son 10 segundos, uno atrás de otro.',
        examples: [
          { pic: '✍️', text: 'escribir tu nombre' },
          { pic: '👟', text: 'ponerte una zapatilla' },
        ],
        tryIt: 'Contá despacito hasta 10.',
        feel: 10,
      },
      {
        id: '1-minuto',
        label: '1 minuto',
        about: 'Son 60 segundos. Es como contar despacito hasta 60.',
        examples: [
          { pic: '👕', text: 'vestirte rápido' },
          { pic: '🎵', text: 'cantar una canción cortita' },
        ],
        tryIt: 'Cerrá los ojos y abrilos cuando creas que pasó 1 minuto. ¡Que alguien mire el reloj!',
        feel: 60,
        clock: 1,
      },
      {
        id: '5-minutos',
        label: '5 minutos',
        about: 'Son 5 minutos seguidos. La aguja larga avanza un número.',
        examples: [
          { pic: '🛏️', text: 'tender la cama y ordenar un poco' },
          { pic: '🎶', text: 'escuchar una o dos canciones' },
        ],
        tryIt: 'Poné una canción larga: cuando termina pasaron casi 5 minutos.',
        feel: 300,
        clock: 5,
      },
      {
        id: '10-minutos',
        label: '10 minutos',
        about: 'Son 10 minutos seguidos. La aguja larga avanza dos números.',
        examples: [
          { pic: '🥚', text: 'hacer un huevo duro' },
          { pic: '🚿', text: 'darse una ducha' },
          { pic: '📺', text: 'ver un dibujito corto' },
        ],
        tryIt: 'Poné la tortuga y andá a jugar. Te avisa cuando pasen los 10 minutos.',
        feel: 600,
        clock: 10,
      },
      {
        id: '30-minutos',
        label: 'Media hora',
        about: 'Son 30 minutos: 3 veces 10. La aguja larga da media vuelta.',
        examples: [
          { pic: '🍝', text: 'cocinar unos fideos y comerlos' },
          { pic: '🎨', text: 'pintar un dibujo grande' },
        ],
        tryIt: 'Mirá dónde está la aguja larga y volvé a mirar cuando dio media vuelta.',
        clock: 30,
      },
      {
        id: '1-hora',
        label: '1 hora',
        about: 'Son 60 minutos: 6 veces 10. La aguja larga da una vuelta entera.',
        examples: [
          { pic: '🎂', text: 'preparar y hornear una torta' },
          { pic: '🎬', text: 'la mitad de una película' },
        ],
        tryIt: 'Fijate en qué número está la aguja corta. Cuando pase al siguiente, pasó 1 hora.',
        clock: 60,
      },
      {
        id: '1-dia',
        label: '1 día',
        about: 'Son 24 horas: el día con su noche.',
        examples: [
          { pic: '🌞', text: 'desde que te levantás' },
          { pic: '🌙', text: 'hasta que te levantás otra vez' },
        ],
        tryIt: 'Pensá qué estabas haciendo ayer a esta hora. Eso fue hace 1 día.',
      },
    ],
  },
  {
    id: 'peso',
    title: 'Peso',
    emoji: '⚖️',
    color: '#f8e0cf',
    amounts: [
      {
        id: '1-gramo',
        label: '1 gramo',
        about: 'Es livianito: casi no se siente en la mano.',
        examples: [
          { pic: '📎', text: 'un clip' },
          { pic: '🍇', text: 'una pasa de uva' },
        ],
        tryIt: 'Poné un clip en la palma de la mano. ¿Lo sentís?',
      },
      {
        id: '100-gramos',
        label: '100 gramos',
        about: 'Son 100 veces 1 gramo.',
        examples: [
          { pic: '🍊', text: 'una mandarina' },
          { pic: '🧼', text: 'un jabón' },
        ],
        tryIt: 'Buscá en la cocina algo que diga 100 g en el paquete.',
      },
      {
        id: 'medio-kilo',
        label: 'Medio kilo',
        about: 'Son 500 gramos: la mitad de 1 kilo.',
        examples: [
          { pic: 'fideos', text: 'un paquete de fideos' },
          { pic: 'botella', text: 'una botellita de agua llena' },
        ],
        tryIt: 'Levantá un paquete de fideos con una mano.',
      },
      {
        id: '1-kilo',
        label: '1 kilo',
        about: 'Son 1000 gramos, o dos medios kilos.',
        examples: [
          { pic: 'azucar', text: 'un paquete de azúcar' },
          { pic: 'harina', text: 'un paquete de harina' },
          { pic: '🍎', text: 'unas 6 manzanas' },
        ],
        tryIt: 'Pedí un paquete de azúcar y levantalo. ¡Eso es 1 kilo!',
      },
      {
        id: '10-kilos',
        label: '10 kilos',
        about: 'Son 10 paquetes de azúcar juntos.',
        examples: [
          { pic: '👶', text: 'un bebé de 1 año' },
          { pic: 'balde', text: 'un balde lleno de agua' },
        ],
        tryIt: 'No lo levantes sola: ¡es pesado! Imaginate 10 paquetes de azúcar en una bolsa.',
      },
    ],
  },
  {
    id: 'largo',
    title: 'Largo',
    emoji: '📏',
    color: '#fbeec2',
    amounts: [
      {
        id: '1-centimetro',
        label: '1 centímetro',
        about: 'Es chiquito.',
        examples: [
          { pic: '👆', text: 'el ancho de un dedo' },
          { pic: '🐞', text: 'una vaquita de San Antonio grande' },
        ],
        tryIt: 'Buscá una regla y mirá cuánto hay entre el 0 y el 1.',
      },
      {
        id: '10-centimetros',
        label: '10 centímetros',
        about: 'Son 10 centímetros, uno al lado del otro.',
        examples: [
          { pic: '🖍️', text: 'un crayón' },
          { pic: '🍓', text: '3 frutillas en fila' },
        ],
        tryIt: 'Medí tu mano con una regla. ¿Mide más o menos que 10?',
      },
      {
        id: '1-metro',
        label: '1 metro',
        about: 'Son 100 centímetros.',
        examples: [
          { pic: 'picaporte', text: 'del piso al picaporte' },
          { pic: '🎸', text: 'una guitarra' },
        ],
        tryIt: 'Pedile a un grande que dé un paso muy largo. Eso es casi 1 metro.',
      },
      {
        id: '100-metros',
        label: '100 metros',
        about: 'Son 100 pasos muy largos de un grande.',
        examples: [
          { pic: '🏘️', text: 'una cuadra' },
          { pic: '⚽', text: 'el largo de una cancha de fútbol' },
        ],
        tryIt: 'La próxima vez que salgan, caminá de una esquina a la otra. ¡Son 100 metros!',
      },
      {
        id: '1-kilometro',
        label: '1 kilómetro',
        about: 'Son 1000 metros: 10 cuadras.',
        examples: [
          { pic: '🚶', text: 'caminar unos 15 minutos' },
          { pic: '🏘️', text: '10 cuadras' },
        ],
        tryIt: 'En el auto, buscá los carteles verdes de la ruta: marcan los kilómetros.',
      },
    ],
  },
  {
    id: 'liquidos',
    title: 'Líquidos',
    emoji: '🥛',
    color: '#d6e9f2',
    amounts: [
      {
        id: '5-mililitros',
        label: '5 mililitros',
        about: 'Es poquito.',
        examples: [{ pic: '🥄', text: 'una cucharita' }],
        tryIt: 'Pasá agua de un vaso a otro con una cucharita. ¡Hacen falta un montón!',
      },
      {
        id: '1-vaso',
        label: '1 vaso',
        about: 'Son más o menos 250 mililitros. Con 4 vasos hacemos 1 litro.',
        examples: [
          { pic: 'vaso', text: 'un vaso de agua' },
          { pic: '☕', text: 'una taza de leche' },
        ],
        tryIt: 'Contá cuántos vasos de agua tomás hoy.',
      },
      {
        id: 'medio-litro',
        label: 'Medio litro',
        about: 'Son 2 vasos.',
        examples: [{ pic: 'botella', text: 'una botellita de agua' }],
        tryIt: 'Llená 2 vasos con una botellita. ¿Alcanzó justo?',
      },
      {
        id: '1-litro',
        label: '1 litro',
        about: 'Son 4 vasos.',
        examples: [
          { pic: 'leche', text: 'una caja de leche' },
          { pic: 'jarra', text: 'una jarra de 4 vasos' },
        ],
        tryIt: 'Guardá una caja de leche vacía. Llenala con agua y contá cuántos vasos salen.',
      },
      {
        id: '10-litros',
        label: '10 litros',
        about: 'Son 10 cajas de leche.',
        examples: [{ pic: 'balde', text: 'un balde lleno' }],
        tryIt: 'Pensá: ¿cuántos vasos entran en 10 litros? Contá de 4 en 4.',
      },
    ],
  },
  {
    id: 'temperatura',
    title: 'Frío y calor',
    emoji: '🌡️',
    color: '#f6d9d9',
    amounts: [
      {
        id: '0-grados',
        label: '0 grados',
        about: 'Hace muchísimo frío: el agua se convierte en hielo.',
        examples: [
          { pic: '❄️', text: 'la nieve' },
          { pic: '⛄', text: 'un día para hacer un muñeco de nieve' },
        ],
        tryIt: 'Tocá un cubito de hielo un ratito.',
      },
      {
        id: '20-grados',
        label: '20 grados',
        about: 'No hace ni frío ni calor.',
        examples: [
          { pic: '🌤️', text: 'un lindo día para la plaza' },
          { pic: '👕', text: 'un día de manga larga finita' },
        ],
        tryIt: 'Preguntá cuántos grados hace hoy. ¿Es más o menos que 20?',
      },
      {
        id: '30-grados',
        label: '30 grados',
        about: 'Hace calor.',
        examples: [
          { pic: '🏊', text: 'un día de pileta' },
          { pic: '🍦', text: 'un día de helado' },
        ],
        tryIt: 'Pensá qué ropa te pondrías con 30 grados.',
      },
      {
        id: '36-grados',
        label: '36 grados y medio',
        about: 'Es la temperatura de tu cuerpo cuando estás sana. Con 38 ya hay fiebre.',
        examples: [{ pic: '🤒', text: 'por eso usamos el termómetro' }],
        tryIt: 'Tocate la frente: así de tibio es tu cuerpo.',
      },
      {
        id: '100-grados',
        label: '100 grados',
        about: 'Es muchísimo calor: el agua hierve y hace burbujas.',
        examples: [{ pic: '🍲', text: 'la olla de los fideos' }],
        tryIt: 'Mirá de lejos, con un grande, cómo sale vapor. ¡No se toca!',
      },
    ],
  },
]
