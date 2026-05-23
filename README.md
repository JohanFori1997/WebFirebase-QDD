# Firestore Query-Driven Design Workshop

Backend desarrollado para el taller de diseño de bases de datos NoSQL en Firestore, aplicando la metodología Query-Driven Design. El proyecto implementa consultas orientadas a cinco situaciones problema: streaming de videojuegos, sistema de logros, catálogo de música, reseñas de videojuegos y torneos eSports.

## Descripción

El objetivo del proyecto es modelar estructuras de datos en Cloud Firestore a partir de necesidades de consulta específicas. En lugar de seguir un modelo relacional normalizado, cada estructura fue diseñada pensando en cómo será consultada la información desde la aplicación.

El backend permite crear datos de prueba y consultar la información según los criterios de filtrado y ordenamiento definidos para cada situación.

## Tecnologías utilizadas

- Node.js
- Express
- Firebase Admin SDK
- Cloud Firestore

## Estructura del proyecto

```txt
WebFirebase
├── dao
│   ├── achievements.dao.js
│   ├── music.dao.js
│   ├── reviews.dao.js
│   ├── streams.dao.js
│   └── tournaments.dao.js
│
├── routes
│   ├── achievements.routes.js
│   ├── music.routes.js
│   ├── reviews.routes.js
│   ├── streams.routes.js
│   └── tournaments.routes.js
│
├── services
│   └── firebase.service.js
│
├── public
│   └── index.html
│
├── env
│   └── serviceAccountKey.json
│
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/memin2522/WebFirebase.git
```

Ingresar a la carpeta del proyecto:

```bash
cd WebFirebase
```

Instalar las dependencias:

```bash
npm install
```

## Configuración de Firebase

Para conectar el proyecto con Firestore se debe crear una clave privada desde Firebase Admin SDK.

La clave debe guardarse en la siguiente ruta:

```txt
env/serviceAccountKey.json
```

Este archivo no debe subirse a GitHub porque contiene credenciales privadas del proyecto.

El archivo `.gitignore` debe incluir:

```txt
node_modules
env/serviceAccountKey.json
.env
```

## Ejecución del servidor

Para iniciar el servidor:

```bash
npm start
```

El servidor se ejecuta en:

```txt
http://localhost:5000
```

## Endpoints implementados

### Situación 1: Plataforma de streaming de videojuegos

Consulta de transmisiones activas de un juego específico, ordenadas por número de espectadores.

```txt
POST /streams/games/:gameId/active
GET  /streams/games/:gameId/active
```

Consulta del historial de transmisiones de un usuario, ordenadas de más reciente a más antigua.

```txt
POST /streams/users/:userId/history
GET  /streams/users/:userId/history
```

### Situación 2: Sistema de logros

Consulta de logros desbloqueados por un jugador.

```txt
POST /achievements/players/:playerId/unlocked
GET  /achievements/players/:playerId/unlocked
```

Consulta global de logros de categoría combate, ordenados por rareza.

```txt
POST /achievements
GET  /achievements/combat
```

### Situación 3: Catálogo de música

Consulta de canciones de un álbum, ordenadas por número de pista.

```txt
POST /music/albums/:albumId/tracks
GET  /music/albums/:albumId/tracks
```

Consulta de canciones favoritas de un usuario, ordenadas por fecha de agregado.

```txt
POST /music/users/:userId/favorites
GET  /music/users/:userId/favorites
```

### Situación 4: Aplicación de reseñas de videojuegos

Consulta de las veinte reseñas más recientes de un juego para plataforma PC.

```txt
POST /reviews/games/:gameId
GET  /reviews/games/:gameId/platform/pc
```

Consulta de reseñas escritas por un usuario, ordenadas por puntuación.

```txt
POST /reviews/users/:userId
GET  /reviews/users/:userId
```

### Situación 5: Sistema de torneos eSports

Consulta de torneos en curso para un juego específico, ordenados por fecha de inicio.

```txt
POST /tournaments/games/:gameId
GET  /tournaments/games/:gameId/in-progress
```

Consulta de torneos en los que participó un equipo.

```txt
POST /tournaments/teams/:teamId/history
GET  /tournaments/teams/:teamId/history
```

## Estructuras Firestore utilizadas

### Streaming

```txt
games
└── {gameId}
    └── activeStreams
        └── {streamId}

users
└── {userId}
    └── streamHistory
        └── {streamId}
```

### Achievements

```txt
players
└── {playerId}
    └── unlockedAchievements
        └── {unlockedAchievementId}

achievements
└── {achievementId}
```

### Music

```txt
albums
└── {albumId}
    └── tracks
        └── {trackId}

users
└── {userId}
    └── favoriteSongs
        └── {favoriteSongId}
```

### Reviews

```txt
reviews
└── {reviewId}

users
└── {userId}
    └── reviews
        └── {userReviewId}
```

### Tournaments

```txt
tournaments
└── {tournamentId}

teams
└── {teamId}
    └── tournamentParticipations
        └── {participationId}
```

## Índices compuestos requeridos

Algunas consultas en Firestore requieren índices compuestos debido a que combinan filtros y ordenamientos sobre diferentes campos.

### Achievements

```txt
Collection ID: achievements

Fields:
category Ascending
rarityRank Descending
```

Este índice permite consultar logros de categoría `combat` ordenados por rareza.

### Reviews

```txt
Collection ID: reviews

Fields:
gameId Ascending
platform Ascending
createdAt Descending
```

Este índice permite consultar las reseñas más recientes de un juego específico en plataforma `PC`.

### Tournaments

```txt
Collection ID: tournaments

Fields:
gameId Ascending
status Ascending
startDate Ascending
```

Este índice permite consultar torneos en curso de un juego específico, ordenados por fecha de inicio.

## Criterios de diseño aplicados

El diseño de la base de datos se realizó siguiendo los siguientes criterios:

- Cada estructura responde a una necesidad de consulta específica.
- Se usaron subcolecciones cuando la consulta depende directamente de una entidad principal.
- Se aplicó desnormalización para evitar lecturas adicionales.
- Los nombres de colecciones, documentos y campos se definieron en inglés.
- Los campos de filtrado y ordenamiento se incluyeron directamente en los documentos consultados.
- Las consultas se diseñaron para evitar recorridos innecesarios sobre colecciones completas.

## Decisiones de desnormalización

En Firestore no se utilizaron relaciones tipo SQL ni joins. Por esta razón, algunos datos se duplicaron en documentos secundarios para mejorar la eficiencia de lectura.

Ejemplos:

- `userName` se guarda en transmisiones activas para mostrar el creador del stream sin consultar el documento del usuario.
- `achievementName` y `rarity` se guardan en los logros desbloqueados de cada jugador.
- `artistName` y `albumCoverUrl` se guardan en las canciones favoritas.
- `gameName` y `platform` se guardan en las reseñas del usuario.
- `tournamentName`, `gameName` y `finalResult` se guardan en el historial de participación del equipo.

## Ejemplo de ejecución

Crear una transmisión activa:

```http
POST http://localhost:5000/streams/games/game_valorant/active
```

Body:

```json
{
  "title": "Ranked night session",
  "userId": "user_001",
  "userName": "ShadowPlayer",
  "viewerCount": 1580,
  "startedAt": "2026-05-22T15:00:00.000Z"
}
```

Consultar transmisiones activas:

```http
GET http://localhost:5000/streams/games/game_valorant/active
```

## Estado del proyecto

El proyecto cuenta con los endpoints necesarios para validar las diez consultas principales del taller:

- 2 consultas para streaming.
- 2 consultas para logros.
- 2 consultas para música.
- 2 consultas para reseñas.
- 2 consultas para torneos.

Cada consulta fue implementada con su respectiva estructura Firestore, filtros, ordenamientos y datos desnormalizados cuando fue necesario.

## Autor

Proyecto desarrollado para el taller de Diseño de Bases de Datos NoSQL.

Universidad San Buenaventura  
Facultad de Ingeniería