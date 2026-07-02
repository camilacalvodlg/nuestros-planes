# 🎲 Nuestros Planes

> *"Nunca volver a decir: ¿qué hacemos hoy?"*

Una app para dos personas: guardar, descubrir, organizar y recordar planes para
hacer juntos. Cada plan termina siendo un recuerdo.

Es una **PWA (Progressive Web App)** con estética iOS/Apple: se instala en el
iPhone como una app nativa, funciona offline y guarda todo localmente.

## Cómo correrla

```bash
npm install
npm run dev        # desarrollo → http://localhost:5173
npm run build      # producción → carpeta dist/
npm run preview    # servir el build de producción
```

## Publicada en GitHub Pages

Este repo se publica solo: cada `git push` a `main` dispara el workflow en
[.github/workflows/deploy.yml](.github/workflows/deploy.yml), que compila la
app y la publica en:

**https://camilacalvodlg.github.io/nuestros-planes/**

(Actívalo una sola vez en **Settings → Pages → Source: GitHub Actions** del
repositorio en GitHub.)

## Cómo instalarla en el iPhone

1. Abre la URL de arriba en **Safari** en el iPhone.
2. Toca **Compartir → Añadir a pantalla de inicio**.
3. Ábrela desde el ícono: corre a pantalla completa, sin barra de navegador,
   como una app de verdad.

> ⚠️ Los datos viven en el navegador que la abre (IndexedDB), no en este
> repositorio ni en ningún servidor. Instálala una vez y úsala siempre desde
> el mismo ícono para conservar todo. Cada teléfono tiene su propia copia de
> los datos — no se comparten entre dispositivos.

## Qué incluye

- **Inicio** — tarjeta hero con su foto, sugerencia del día, plan aleatorio,
  últimos agregados, favoritos, pendientes, agendados y recuerdos recientes.
- **🎲 Sorpréndenos** — selector de ánimo (10 estados) → animación de cartas →
  UNA sola recomendación. Cero parálisis por decisión.
- **¿Qué hacemos hoy?** — 4 botones enormes: Sorpréndenos, Quedarnos en casa,
  Salir, Planear un viaje.
- **+50 planes precargados** adaptados a Panamá (Casco, Amador, Cinta
  Costera, Taboga, El Valle…).
- **Generador de ideas** — combina actividades y antojos de forma coherente;
  cada día aparecen 3 ideas frescas al abrir la app.
- **Explorar** — búsqueda por nombre/lugar/etiqueta + 20 categorías + filtros
  de costo, tiempo, lugar, clima, energía y estado.
- **Agregar en segundos** — botón flotante “+”: solo el nombre; los detalles
  después.
- **Completar un plan** — fotos, comentario, estrellas → se convierte en
  recuerdo.
- **Recuerdos** — timeline cronológico tipo álbum digital.
- **Wishlist de viajes** — destinos con presupuesto, fecha, checklist, notas,
  fotos y estado.
- **Estadísticas** — planes realizados, restaurantes/cafeterías nuevas,
  películas, playas, viajes, mejor mes y % de completados.

## Arquitectura

```
src/
├── types.ts              # Modelo de dominio (Plan, Trip, Photo, Mood…)
├── db/
│   ├── db.ts             # Esquema Dexie (IndexedDB)
│   └── repo.ts           # Capa de repositorio — único acceso a la BD
├── data/
│   ├── constants.ts      # Categorías, ánimos, formateo
│   ├── seedPlans.ts      # Planes precargados
│   ├── ideaGenerator.ts  # Generador combinatorio de ideas (determinista/día)
│   ├── recommender.ts    # Puntuación ánimo → mejor plan
│   └── seed.ts           # Siembra atómica + ideas frescas diarias
├── nav/Navigation.tsx    # Stack navigator estilo iOS (push/pop)
├── components/           # Sheet, Stars, PhotoGrid, tarjetas, QuickAdd
└── screens/              # Home, Explorar, Hoy, Sorpréndenos, Detalle,
                          # Editor, Recuerdos, Viajes, Stats, Perfil
```

Decisiones clave:

- **Persistencia**: IndexedDB vía Dexie. Fotos como `Blob` comprimidos
  (~1400px, JPEG 82%). Toda mutación pasa por `repo.ts`, de modo que agregar
  sincronización en la nube después solo requiere cambiar esa capa.
- **Animaciones**: las transiciones estructurales (navegación, sheets,
  entradas de contenido) usan **CSS animations** — no dependen de
  `requestAnimationFrame`, así que no se congelan con la app en segundo
  plano o en modo de bajo consumo. Framer Motion queda para gestos y
  micro-interacciones (`whileTap`, la baraja de cartas).
- **Siembra atómica**: la carga inicial y las ideas diarias corren dentro de
  una transacción Dexie → sin duplicados aunque se abran dos pestañas.
- **Fechas locales**: `todayISO()` usa la zona horaria local (no UTC) para
  agendar/completar.
