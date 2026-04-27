# 📱 My Reminders Frontend (Bento UI)

Interfaz de usuario moderna y minimalista inspirada en el diseño de **Bento Grids**. Optimizada para dispositivos móviles y enfocada en una experiencia de usuario fluida.

## 🛠️ Tech Stack
- **Framework:** React 18 con TypeScript
- **Estilos:** Tailwind CSS (Diseño basado en utilidades)
- **Cliente API:** Apollo Client (GraphQL)
- **Animaciones:** Framer Motion (Transiciones fluidas y microinteracciones)
- **Componentes UI:** Vaul (Drawers nativos de iOS style) y Lucide React (Iconografía)

## 🎨 Concepto de Diseño: "Bento Premium"
- **Grillas Orgánicas:** Uso de tarjetas con bordes redondeados (`32px`+) para organizar la información.
- **Feedback Visual:** Estados de carga con Shimmer/Skeleton y alertas en tiempo real.
- **Paleta de Colores:** Uso de tonos Slate para tipografía y pasteles para indicadores de prioridad.

## 🌟 Características
- **Sincronización en Tiempo Real:** Las notificaciones aparecen instantáneamente gracias a las Subscriptions de Apollo.
- **Modo Offline Ready:** Gestión de estado optimizada para evitar re-cargas innecesarias.
- **Filtros Inteligentes:** Búsqueda y ordenamiento de recordatorios por prioridad en tiempo real.

## 📂 Estructura del Proyecto
```text
src/
├── components/     # Componentes visuales (Card, Detail, Panel)
├── graphql/        # Queries, Mutations y Subscriptions (.ts)
└── App.tsx         # Orquestador principal