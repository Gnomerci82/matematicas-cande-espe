/** Frases con una palabra que falta. La primera opción es la correcta. */
export const GAPS: [string, [string, string, string]][] = [
  ['La abeja hace ___.', ['miel', 'mesa', 'mar']],
  ['El pez nada en el ___.', ['agua', 'árbol', 'auto']],
  ['Me lavo los dientes con el ___.', ['cepillo', 'cuchillo', 'castillo']],
  ['De noche sale la ___.', ['luna', 'lupa', 'lana']],
  ['La gallina puso un ___.', ['huevo', 'hueso', 'nuevo']],
  ['Cuando llueve abro el ___.', ['paraguas', 'pantalón', 'pan']],
  ['El perro mueve la ___.', ['cola', 'cama', 'copa']],
  ['Tengo frío y me pongo la ___.', ['campera', 'cuchara', 'canilla']],
  ['Corto el papel con la ___.', ['tijera', 'tortuga', 'taza']],
  ['Abro la puerta con la ___.', ['llave', 'lluvia', 'leche']],
  ['El pájaro duerme en su ___.', ['nido', 'nudo', 'nube']],
  ['Tomo la sopa con la ___.', ['cuchara', 'camisa', 'cortina']],
  ['La vaca nos da ___.', ['leche', 'lana', 'luces']],
  ['En mi cumple soplo las ___.', ['velas', 'vacas', 'botas']],
  ['El tren va por las ___.', ['vías', 'tías', 'víboras']],
  ['Me duermo en la ___.', ['cama', 'cara', 'rama']],
]

/** Frases para ordenar. La mayúscula y el punto muestran dónde empieza y dónde termina. */
export const TO_ORDER = [
  'El gato toma leche.',
  'Mi abuela hace tortas.',
  'La rana salta alto.',
  'El sol da calor.',
  'Papá lee un cuento.',
  'La tortuga camina despacio.',
  'El oso duerme en la cueva.',
  'Mi hermana juega con la pelota.',
  'El pato nada en el lago.',
  'Los chicos corren por la plaza.',
  'La luna brilla de noche.',
  'Mamá riega las plantas.',
]

export interface TextQuestion {
  /** Tipo de pregunta. */
  type: string
  q: string
  /** La primera es la correcta. */
  options: [string, string, string]
  /** Renglón donde está la respuesta, o la pista. */
  line: number
  /** Solo en las que hay que deducir. */
  why?: string
}

export interface Story {
  title: string
  emoji: string
  lines: string[]
  questions: TextQuestion[]
}

/** Van de más corto a más largo. */
export const STORIES: Story[] = [
  {
    title: 'La pelota de Lola',
    emoji: '⚽',
    lines: ['Lola tiene una pelota roja.', 'La pelota se fue al agua.', 'Un pato la empujó hasta la orilla.'],
    questions: [
      { type: 'que', q: '¿De qué color es la pelota?', options: ['Roja', 'Azul', 'Verde'], line: 0 },
      { type: 'donde', q: '¿A dónde se fue la pelota?', options: ['Al agua', 'Al techo', 'A la calle'], line: 1 },
      { type: 'quien', q: '¿Quién ayudó a Lola?', options: ['Un pato', 'Un perro', 'Su mamá'], line: 2 },
    ],
  },
  {
    title: 'El gato Milo',
    emoji: '🐱',
    lines: ['Milo es un gato muy dormilón.', 'Duerme adentro de una caja.', 'Se despierta cuando huele pescado.'],
    questions: [
      { type: 'quien', q: '¿Quién es Milo?', options: ['Un gato', 'Un nene', 'Un pez'], line: 0 },
      { type: 'donde', q: '¿Dónde duerme Milo?', options: ['En una caja', 'En una cama', 'En un árbol'], line: 1 },
      { type: 'cuando', q: '¿Cuándo se despierta?', options: ['Cuando huele pescado', 'Cuando suena un timbre', 'Cuando sale la luna'], line: 2 },
    ],
  },
  {
    title: 'La torta',
    emoji: '🎂',
    lines: ['Tomás y su abuela hicieron una torta.', 'Primero pusieron los huevos y después la harina.', 'Al final le agregaron frutillas.'],
    questions: [
      { type: 'quien', q: '¿Con quién cocinó Tomás?', options: ['Con su abuela', 'Con su papá', 'Con su maestra'], line: 0 },
      { type: 'cuando', q: '¿Qué pusieron primero?', options: ['Los huevos', 'La harina', 'Las frutillas'], line: 1 },
      { type: 'que', q: '¿Qué fruta le pusieron?', options: ['Frutillas', 'Bananas', 'Uvas'], line: 2 },
    ],
  },
  {
    title: 'El caracol viajero',
    emoji: '🐌',
    lines: ['Un caracol quería llegar al jardín.', 'Caminó toda la mañana, muy despacio.', 'A la tarde encontró una lechuga riquísima.', 'Se la comió con su amiga, la hormiga.'],
    questions: [
      { type: 'donde', q: '¿A dónde quería llegar el caracol?', options: ['Al jardín', 'Al mar', 'A la escuela'], line: 0 },
      { type: 'cuando', q: '¿Cuándo encontró la lechuga?', options: ['A la tarde', 'A la mañana', 'A la noche'], line: 2 },
      { type: 'quien', q: '¿Quién es su amiga?', options: ['La hormiga', 'La abeja', 'La rana'], line: 3 },
    ],
  },
  {
    title: 'La carpa',
    emoji: '⛺',
    lines: ['Nina armó una carpa con sábanas en su pieza.', 'Adentro puso almohadones y una linterna.', 'Invitó a su hermano a leer cuentos.', 'Después, los dos se quedaron dormidos.'],
    questions: [
      { type: 'donde', q: '¿Dónde armó la carpa?', options: ['En su pieza', 'En la playa', 'En el patio'], line: 0 },
      { type: 'que', q: '¿Qué puso adentro?', options: ['Almohadones y una linterna', 'Una mesa y una silla', 'Muñecas y una pelota'], line: 1 },
      { type: 'cuando', q: '¿Qué hicieron después de leer?', options: ['Se durmieron', 'Se fueron a bañar', 'Salieron a jugar'], line: 3 },
    ],
  },
  {
    title: 'El perro del panadero',
    emoji: '🐶',
    lines: ['Don Pedro es panadero y tiene un perro, Pancho.', 'Todos los días Pancho lleva el pan a los vecinos.', 'Lo lleva en una canasta amarilla.', 'Los vecinos le dan las gracias con una caricia.'],
    questions: [
      { type: 'quien', q: '¿Quién es Pancho?', options: ['El perro', 'El panadero', 'Un vecino'], line: 0 },
      { type: 'que', q: '¿Qué lleva Pancho?', options: ['Pan', 'Cartas', 'Flores'], line: 1 },
      { type: 'que', q: '¿Cómo es la canasta?', options: ['Amarilla', 'Roja', 'Muy grande'], line: 2 },
    ],
  },
  {
    title: 'La semilla',
    emoji: '🌻',
    lines: ['Emma plantó una semilla en una maceta.', 'La regó todos los días y la puso al sol.', 'El lunes salió una hojita verde.', 'Un mes después, había un girasol más alto que ella.'],
    questions: [
      { type: 'donde', q: '¿Dónde plantó la semilla?', options: ['En una maceta', 'En el parque', 'En un vaso'], line: 0 },
      { type: 'cuando', q: '¿Cuándo salió la hojita?', options: ['El lunes', 'El sábado', 'Un mes después'], line: 2 },
      { type: 'que', q: '¿Qué flor creció?', options: ['Un girasol', 'Una rosa', 'Una margarita'], line: 3 },
    ],
  },
  {
    title: 'El dragón sin fuego',
    emoji: '🐉',
    lines: ['Había una vez un dragón que no podía echar fuego.', 'Cuando soplaba, le salían burbujas.', 'Los otros dragones se reían, y él se escondió en una cueva.', 'Un día se quemó el bosque, y el dragón sopló y sopló.', 'Sus burbujas apagaron el fuego, y todos lo aplaudieron.'],
    questions: [
      { type: 'que', q: '¿Qué le salía cuando soplaba?', options: ['Burbujas', 'Fuego', 'Humo'], line: 1 },
      { type: 'donde', q: '¿Dónde se escondió?', options: ['En una cueva', 'En el bosque', 'En un castillo'], line: 2 },
      { type: 'cuando', q: '¿Cuándo lo aplaudieron?', options: ['Cuando apagó el fuego', 'Cuando se escondió', 'Cuando nació'], line: 4 },
    ],
  },
  {
    title: 'La luna en el balde',
    emoji: '🌙',
    lines: ['Una noche, Simón vio la luna adentro de un balde con agua.', '“¡La atrapé!”, gritó muy contento.', 'Corrió a llamar a su hermana Julia.', 'Julia metió la mano y la luna se movió.', 'Los dos miraron para arriba: ¡la luna seguía en el cielo!'],
    questions: [
      { type: 'donde', q: '¿Dónde vio Simón la luna?', options: ['En un balde', 'En un espejo', 'En el mar'], line: 0 },
      { type: 'quien', q: '¿Quién es Julia?', options: ['Su hermana', 'Su prima', 'Su maestra'], line: 2 },
      { type: 'que', q: '¿Qué pasó cuando Julia metió la mano?', options: ['La luna se movió', 'El balde se rompió', 'Salió el sol'], line: 3 },
    ],
  },
  {
    title: 'El barco de papel',
    emoji: '⛵',
    lines: ['Llovía mucho, y Clara hizo un barco de papel.', 'Lo puso en el agua que corría al lado de la vereda.', 'Una hormiga se subió y navegó hasta la esquina.', 'Ahí, el barco chocó con una hoja y se frenó.', 'La hormiga bajó y siguió su camino, sin mojarse ni una pata.'],
    questions: [
      { type: 'que', q: '¿De qué era el barco?', options: ['De papel', 'De madera', 'De plástico'], line: 0 },
      { type: 'quien', q: '¿Quién viajó en el barco?', options: ['Una hormiga', 'Clara', 'Un caracol'], line: 2 },
      { type: 'donde', q: '¿Hasta dónde llegó?', options: ['Hasta la esquina', 'Hasta el río', 'Hasta la escuela'], line: 2 },
    ],
  },
]

export interface Clue extends TextQuestion {
  emoji: string
  title: string
  lines: string[]
  why: string
}

const c = (type: string, emoji: string, title: string, lines: string[], q: string, options: [string, string, string], line: number, why: string): Clue => ({ type, emoji, title, lines, q, options, line, why })

/** Textos donde la respuesta no está escrita: se descubre con pistas. De más fácil a más difícil. */
export const CLUES: Clue[] = [
  c('lugar', '🔎', 'El paseo de Ana', ['Ana se sacó las zapatillas.', 'Hizo un castillo de arena y juntó caracoles.'], '¿Dónde está Ana?', ['En la playa', 'En la escuela', 'En el cine'], 1, 'Hay arena y caracoles: eso se encuentra en la playa.'),
  c('siente', '🔎', 'El globo', ['A Leo se le voló el globo.', 'Se le llenaron los ojos de lágrimas.'], '¿Cómo se siente Leo?', ['Triste', 'Contento', 'Con sueño'], 1, 'Tiene lágrimas porque perdió su globo: está triste.'),
  c('porque', '🔎', 'La vereda', ['Mora abrió el paraguas.', 'Saltó un charco y llegó con las botas mojadas.'], '¿Por qué abrió el paraguas?', ['Porque llovía', 'Porque había sol', 'Porque era de noche'], 1, 'Había charcos y se mojó las botas: estaba lloviendo.'),
  c('despues', '🔎', 'La vela', ['Todos cantaron el feliz cumpleaños.', 'Bruno miró las velitas y tomó mucho aire.'], '¿Qué va a hacer Bruno ahora?', ['Soplar las velitas', 'Irse a dormir', 'Lavar los platos'], 1, 'Tomó mucho aire delante de las velitas: las va a soplar.'),
  c('quien', '🔎', 'En el árbol', ['Tiene plumas y dos alas.', 'Lleva ramitas en el pico para hacer su nido.'], '¿Quién es?', ['Un pájaro', 'Un gato', 'Una abeja'], 1, 'Tiene plumas, pico y hace un nido: es un pájaro.'),
  c('siente', '🔎', 'La sorpresa', ['Juana abrió la caja y encontró un gatito.', 'Empezó a saltar y a reírse.'], '¿Cómo se siente Juana?', ['Contenta', 'Enojada', 'Aburrida'], 1, 'Salta y se ríe: eso lo hacemos cuando estamos contentas.'),
  c('lugar', '🔎', 'Silencio', ['Hay muchos libros en los estantes.', 'Todos hablan bajito para no molestar.'], '¿Qué lugar es?', ['Una biblioteca', 'Una pileta', 'Una cancha'], 0, 'Hay muchos libros y se habla bajito: es una biblioteca.'),
  c('porque', '🔎', 'La galletita', ['Había migas en la alfombra.', 'Toby, el perro, se relamía el hocico.'], '¿Qué pasó con la galletita?', ['Se la comió Toby', 'Se la llevó el viento', 'La guardó mamá'], 1, 'Quedaron migas y Toby se relame: se la comió él.'),
  c('despues', '🔎', 'La torre', ['Pilar hizo una torre altísima con bloques.', 'La torre empezó a moverse para un lado y para el otro.'], '¿Qué puede pasar ahora?', ['Que la torre se caiga', 'Que la torre crezca', 'Que la torre cante'], 1, 'Se mueve para los dos lados: está por caerse.'),
  c('quien', '🔎', 'Guardapolvo blanco', ['Me escuchó el corazón y me miró la garganta.', 'Después me dio un jarabe para la tos.'], '¿Quién me atendió?', ['Una doctora', 'Una cocinera', 'Una bombera'], 0, 'Revisa la garganta y da remedios: es una doctora.'),
  c('siente', '🔎', 'La tormenta', ['Sonó un trueno muy fuerte.', 'Facu se tapó hasta la cabeza y abrazó a su oso.'], '¿Cómo se siente Facu?', ['Con miedo', 'Con hambre', 'Contento'], 1, 'Se tapó y abrazó a su oso por el trueno: tiene miedo.'),
  c('lugar', '🔎', 'Animales', ['Vimos una jirafa y dos leones.', 'Un cartel decía: “No darles comida”.'], '¿Dónde estábamos?', ['En un parque de animales', 'En un supermercado', 'En la pileta'], 1, 'Había jirafas, leones y un cartel para cuidarlos: es un parque de animales.'),
  c('porque', '🔎', 'La planta', ['La planta tenía las hojas caídas y la tierra seca.', 'Rita le puso agua, y al otro día estaba linda.'], '¿Por qué estaba mal la planta?', ['Porque le faltaba agua', 'Porque tenía frío', 'Porque era muy vieja'], 0, 'La tierra estaba seca, y con agua mejoró: tenía sed.'),
  c('despues', '🔎', 'El bolso', ['Sofi puso en el bolso la malla, la toalla y las antiparras.', 'Después se subió al auto.'], '¿Qué va a hacer Sofi?', ['Ir a nadar', 'Ir a la escuela', 'Ir a dormir'], 0, 'Malla, toalla y antiparras se usan para nadar.'),
  c('quien', '🔎', 'La casa a cuestas', ['Camina muy, muy despacio.', 'Cuando se asusta, se esconde adentro de su caparazón.'], '¿Quién es?', ['Una tortuga', 'Un conejo', 'Un pez'], 1, 'Es lenta y tiene caparazón: es una tortuga.'),
  c('siente', '🔎', 'El turno', ['Vera esperó un montón para subir a la hamaca.', 'Cuando le tocaba, un nene se metió adelante.', 'Vera frunció el ceño y cruzó los brazos.'], '¿Cómo se siente Vera?', ['Enojada', 'Contenta', 'Con sueño'], 2, 'Le sacaron el lugar, y frunció el ceño: está enojada.'),
  c('lugar', '🔎', 'Apagan la luz', ['Compramos pochoclos y buscamos nuestros asientos.', 'Se apagó la luz y empezó la película.'], '¿Dónde estamos?', ['En el cine', 'En la plaza', 'En la cocina'], 1, 'Hay asientos, pochoclos y una película: es el cine.'),
  c('porque', '🔎', 'El muñeco de nieve', ['Hicimos un muñeco de nieve a la mañana.', 'Al mediodía salió un sol muy fuerte.', 'A la tarde solo quedaban la bufanda y un charco.'], '¿Qué pasó con el muñeco?', ['Se derritió', 'Se fue caminando', 'Se lo llevaron'], 1, 'Salió el sol y quedó un charco: la nieve se derritió.'),
  c('despues', '🔎', 'El arquero', ['Mateo corre con la pelota.', 'Llega solo frente al arco y levanta la pierna.'], '¿Qué va a hacer Mateo?', ['Patear la pelota', 'Sentarse a comer', 'Guardar la pelota'], 1, 'Está frente al arco con la pierna levantada: va a patear.'),
  c('quien', '🔎', 'La sirena', ['Se puso el casco y subió al camión rojo.', 'Con la manguera apagó el fuego.'], '¿Quién es?', ['Una bombera', 'Una maestra', 'Una doctora'], 1, 'Casco, camión rojo y manguera para el fuego: es una bombera.'),
  c('siente', '🔎', 'El dibujo', ['Lucas pintó toda la tarde.', 'La maestra colgó su dibujo en la pared.', 'Lucas se lo mostró a todos con una gran sonrisa.'], '¿Cómo se siente Lucas?', ['Orgulloso', 'Asustado', 'Enojado'], 2, 'Trabajó mucho y lo muestra sonriendo: está orgulloso.'),
  c('porque', '🔎', 'En puntas de pie', ['Papá entró en puntas de pie.', 'Cerró la puerta muy despacio.', 'En la cuna, la beba respiraba tranquila.'], '¿Por qué papá no hizo ruido?', ['Porque la beba dormía', 'Porque estaba enojado', 'Porque se había perdido'], 2, 'La beba estaba en la cuna, tranquila: dormía, y papá no la quería despertar.'),
  c('despues', '🔎', 'Nubes negras', ['La ropa estaba colgada al sol.', 'De pronto, el cielo se llenó de nubes negras.', 'Mamá salió corriendo al patio.'], '¿Qué va a hacer mamá?', ['Entrar la ropa', 'Regar las plantas', 'Colgar más ropa'], 1, 'Viene la lluvia y la ropa se va a mojar: la va a entrar.'),
  c('lugar', '🔎', 'Por la ventanilla', ['Las casas se veían chiquitas como juguetes.', 'Pasamos al lado de una nube.'], '¿Dónde estamos?', ['En un avión', 'En un barco', 'En un colectivo'], 1, 'Solo desde muy alto se ve todo chiquito y hay nubes al lado: es un avión.'),
]
