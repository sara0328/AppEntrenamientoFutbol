# Plan de Andrés

App personal de plan de entrenamiento (React + Vite). Funciona 100% en el navegador,
sin servidor ni IA: todos los datos se guardan en `localStorage` de tu dispositivo.

## Uso en local

```bash
npm install
npm run dev
```

Abre la URL que muestra la terminal (normalmente http://localhost:5173).

## Build de producción

```bash
npm run build      # genera la carpeta dist/
npm run preview    # sirve el build para probarlo
```

## Desplegar en Vercel

1. Sube esta carpeta a un repositorio de GitHub.
2. En https://vercel.com → **Add New Project** → importa el repo.
3. Vercel detecta **Vite** automáticamente (Build: `npm run build`, Output: `dist`).
4. Deploy.

> Los datos se guardan por navegador/dispositivo. Si abres la app en otro
> dispositivo, empieza vacía (no hay cuenta ni sincronización).
