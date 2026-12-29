/** Paletas suaves estilo libro ilustrado, una por isla o materia. */
export interface ScenePalette {
  sky: string
  water: string
  sand: string
  hillBack: string
  hill: string
  hillLight: string
  mountain: string
  mountainShade: string
  tree: string
  treeLight: string
  roof: string
  flag: string
}

const base: ScenePalette = {
  sky: '#e6efe6',
  water: '#c9e2dc',
  sand: '#e8d2a6',
  hillBack: '#b7d19c',
  hill: '#8fbb78',
  hillLight: '#cfe2a9',
  mountain: '#b8cdb6',
  mountainShade: '#9db8a3',
  tree: '#3f7a57',
  treeLight: '#6a9f6f',
  roof: '#c8795a',
  flag: '#ea9466',
}

export const PALETTES: Record<string, ScenePalette> = {
  math: base,
  logic: { ...base, sky: '#ebe7f4', water: '#d3d6ee', hillBack: '#c9c0e4', hill: '#a99bd6', hillLight: '#ddd5f0', mountain: '#c7c3dd', mountainShade: '#aaa5cc', tree: '#5b5a9a', treeLight: '#8a86c4', flag: '#f0b25c' },
  reading: { ...base, sky: '#f6e9e4', water: '#f0d4d2', hillBack: '#f2c7b8', hill: '#e5a593', hillLight: '#f8dccf', mountain: '#e8cfc6', mountainShade: '#d7b3a8', tree: '#a2584f', treeLight: '#cc8a7b', roof: '#7d8fbf' },
  english: { ...base, sky: '#f7efd9', water: '#d9e6d2', hillBack: '#ecd795', hill: '#dbbd62', hillLight: '#f4e6b6', mountain: '#e2d6b4', mountainShade: '#cdbf96', tree: '#8a7a2f', treeLight: '#b8a552', roof: '#5f8fb0' },
  experiments: { ...base, sky: '#e2eff3', water: '#bcdde6', hillBack: '#a9d3d0', hill: '#78b6b2', hillLight: '#cde7e3', mountain: '#b6cfd6', mountainShade: '#97b7c1', tree: '#2f6f75', treeLight: '#5f9ea2', roof: '#d0825f' },
  'add-sub': base,
  'mult-share': { ...base, hillBack: '#cfc8e8', hill: '#b2a6dc', hillLight: '#e3ddf4', tree: '#5b5a9a', treeLight: '#8a86c4' },
  measures: { ...base, water: '#c8e0e6', hillBack: '#f1d9a6', hill: '#e2b973', hillLight: '#f8ebc4', tree: '#4f8a63', treeLight: '#83b27a' },
}

export const INK = '#2f5d46'
