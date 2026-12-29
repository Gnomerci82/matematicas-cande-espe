# Isla de las Ideas

App educativa (PWA) para tablets Android en horizontal. Módulos activos: Matemática, Lógica y Experimentos.
Próximamente: Lectura e Inglés.

## Desarrollo

```bash
npm install
npm run dev     # servidor local
npm test        # pruebas (Vitest)
npm run build   # compilación de producción en dist/
```

## Estructura

- `src/core`: lógica sin React (perfiles, materias, misión, tutor, ejercicios).
- `src/services`: implementaciones intercambiables (`storage`, `voice`).
- `src/modules/<materia>`: cada materia se registra en `src/core/subjects/registry.ts`.
- `src/ui`: componentes táctiles reutilizables (teclado, voz, Esperar/Seguir, arrastrar o tocar).
- `src/screens`: pantallas de la app.

Los nombres de las chicas no están en el código: los perfiles se crean en la tablet y se guardan solo ahí.

## Publicación

Cada push a `main` compila y publica en GitHub Pages (`.github/workflows/deploy.yml`).
