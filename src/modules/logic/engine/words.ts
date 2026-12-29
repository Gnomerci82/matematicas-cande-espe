import type { Color, Fig, Shape } from './types'

export const SHAPES: Shape[] = ['circle', 'square', 'triangle', 'star', 'heart']
export const COLORS: Color[] = ['red', 'blue', 'yellow', 'green', 'violet']

const SHAPE_WORD: Record<Shape, { one: string; many: string; fem: boolean }> = {
  circle: { one: 'círculo', many: 'círculos', fem: false },
  square: { one: 'cuadrado', many: 'cuadrados', fem: false },
  triangle: { one: 'triángulo', many: 'triángulos', fem: false },
  star: { one: 'estrella', many: 'estrellas', fem: true },
  heart: { one: 'corazón', many: 'corazones', fem: false },
}

/** Masculino y femenino en singular; el plural se arma con "s" o "es". */
const COLOR_WORD: Record<Color, [string, string]> = {
  red: ['rojo', 'roja'],
  blue: ['azul', 'azul'],
  yellow: ['amarillo', 'amarilla'],
  green: ['verde', 'verde'],
  violet: ['violeta', 'violeta'],
}

export const isFem = (s: Shape) => SHAPE_WORD[s].fem
export const shapeOne = (s: Shape) => SHAPE_WORD[s].one
export const shapeMany = (s: Shape) => SHAPE_WORD[s].many
export const aShape = (s: Shape) => `${isFem(s) ? 'una' : 'un'} ${shapeOne(s)}`
export const colorOne = (c: Color, fem = false) => COLOR_WORD[c][fem ? 1 : 0]
export const colorMany = (c: Color, fem = false) => (c === 'blue' ? 'azules' : `${colorOne(c, fem)}s`)
export const sizeWord = (s: Fig['size'], fem = false) => (s === 'big' ? 'grande' : fem ? 'chica' : 'chico')

/** "estrella roja" */
export const figName = (f: Pick<Fig, 'shape' | 'color'>) => `${shapeOne(f.shape)} ${colorOne(f.color, isFem(f.shape))}`
export const aFig = (f: Pick<Fig, 'shape' | 'color'>) => `${isFem(f.shape) ? 'una' : 'un'} ${figName(f)}`
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

/** "rojo, azul y verde" */
export const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`)
