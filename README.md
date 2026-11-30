# Backend - Sistema de Turnos y Reservas

## Descripción

Quinto entregable: API REST desarrollada con Node.js, Express y File System que gestiona dos recursos principales: **servicios** y **reservas**, con persistencia de datos en archivos JSON (`services.json` y `bookings.json`).

En esta pre-entrega se refactorizó la arquitectura interna del proyecto incorporando una arquitectura en capas compuesta por **Routers, Controllers, Services, Repositories y DAO**. Esta reorganización permite separar las responsabilidades de cada componente, manteniendo las rutas y el comportamiento externo de la API.

La nueva estructura también facilita futuras modificaciones en la persistencia de datos, especialmente la migración desde archivos JSON hacia MongoDB Atlas con Mongoose.

## Tecnologías

- Node.js
- Express
- JavaScript (ES Modules)
- dotenv
- File System (`node:fs/promises`)

## Instalación

Clonar el repositorio e instalar las dependencias:

```bash
npm install
```

Crear un archivo `.env` en la raíz del proyecto siguiendo el formato de `.env.example` (sin subir `.env` ni `node_modules` al repositorio).

## Ejecución

Modo desarrollo:

```bash
npm run dev
```

Modo normal:

```bash
npm start
```

El servidor estará disponible en `http://localhost:8080` (o el puerto configurado en las variables de entorno).

## Variables de entorno

| **Variable** | **Descripción**      |
| ------------ | -------------------- |
| PORT         | Puerto de ejecución  |
| NODE_ENV     | Entorno de ejecución |
| APP_NAME     | Nombre del proyecto  |

## Estructura del proyecto

```text
src/
├── config/
│   └── env.config.js
├── controllers/
│   ├── bookings.controller.js
│   └── services.controller.js
├── services/
│   ├── bookings.service.js
│   └── services.service.js
├── repositories/
│   ├── bookings.repository.js
│   └── services.repository.js
├── dao/
│   ├── bookings.dao.js
│   └── services.dao.js
├── routes/
│   ├── bookings.router.js
│   └── services.router.js
├── data/
│   ├── bookings.json
│   └── services.json
├── app.js
└── server.js
package.json
package-lock.json
.env.example
.gitignore
README.md
```

---

## Recursos de la API

### 1. Servicios (`/api/services`)

Cada servicio contiene:

- `id` (generado automáticamente)
- `name`
- `description`
- `duration`
- `price`
- `category`
- `available`

Los datos se almacenan en `src/data/services.json`.

#### Endpoints disponibles

| **Método HTTP** | **Ruta**             | **Descripción**                                     |
| --------------- | -------------------- | --------------------------------------------------- |
| GET             | `/api/services`      | Devuelve todos los servicios (soporta query params) |
| GET             | `/api/services/:sid` | Devuelve un servicio específico por ID              |
| POST            | `/api/services`      | Crea un nuevo servicio (valida todos los campos)    |
| PUT             | `/api/services/:sid` | Actualiza un servicio (el ID no se puede modificar) |
| DELETE          | `/api/services/:sid` | Elimina un servicio por ID                          |

#### Filtros disponibles

El endpoint `GET /api/services` permite filtrar los servicios mediante query params:

- Por categoría: `?category=barba`
- Por disponibilidad: `?available=true`
- Combinando ambos filtros: `?category=barba&available=true`

#### Ejemplo de creación de un servicio (`POST /api/services`)

```json
{
   "name": "Corte de cabello",
   "description": "Corte clásico",
   "duration": 30,
   "price": 5000,
   "category": "barba",
   "available": true
}
```

---

### 2. Reservas (`/api/bookings`)

Cada reserva contiene:

- `id` (generado automáticamente)
- `clientName`
- `clientEmail`
- `date`
- `time`
- `status`
- `services` (array de objetos con la estructura: `{ "service": "idDelServicio", "quantity": 1 }`. Si se agrega un servicio ya existente en la reserva, se incrementa su `quantity`).

Los datos se almacenan en `src/data/bookings.json`.

#### Endpoints disponibles

| **Método HTTP** | **Ruta**                           | **Descripción**                                                                |
| --------------- | ---------------------------------- | ------------------------------------------------------------------------------ |
| GET             | `/api/bookings/`                   | Devuelve todas las reservas                                                    |
| POST            | `/api/bookings`                    | Crea una nueva reserva (puede iniciarse con `services` vacío)                  |
| GET             | `/api/bookings/:bid`               | Devuelve una reserva específica por ID                                         |
| POST            | `/api/bookings/:bid/services/:sid` | Agrega un servicio a una reserva existente (valida que ambos recursos existan) |

#### Ejemplo de creación de una reserva (`POST /api/bookings`)

```json
{
   "clientName": "Juan Pérez",
   "clientEmail": "juan.perez@email.com",
   "date": "2026-11-20",
   "time": "15:30",
   "status": "pending",
   "services": []
}
```

---

## Arquitectura y Organización

El proyecto utiliza una arquitectura en capas que separa las responsabilidades de la aplicación y establece un flujo unidireccional de comunicación:

```text
Router → Controller → Service → Repository → DAO → Archivo JSON
```

Cada capa cumple una función específica:

- **Routers (`services.router.js`, `bookings.router.js`):** definen los endpoints de la API y los conectan con sus respectivos Controllers. No contienen lógica de negocio ni acceden directamente a los datos.

- **Controllers (`services.controller.js`, `bookings.controller.js`):** gestionan las solicitudes HTTP. Reciben los datos de `req.params`, `req.query` y `req.body`, invocan los métodos correspondientes de los Services y construyen las respuestas mediante `res.status().json()`.

- **Services (`services.service.js`, `bookings.service.js`):** contienen la lógica de negocio de la aplicación. Se encargan de las validaciones, generación de identificadores, filtros y operaciones propias de cada recurso. En el caso de las reservas, también gestionan la asociación de servicios y el incremento de `quantity` cuando se agrega un servicio que ya existe en la reserva. No conocen los objetos `req` ni `res` y delegan el acceso a los datos en los Repositories.

- **Repositories (`services.repository.js`, `bookings.repository.js`):** proporcionan una interfaz de acceso a los datos y delegan las operaciones de persistencia a los DAO correspondientes. No contienen reglas de negocio ni acceden directamente a los archivos JSON.

- **DAO (`services.dao.js`, `bookings.dao.js`):** encapsulan el acceso directo a los archivos JSON mediante `node:fs/promises`. Implementan las operaciones de lectura, búsqueda, creación, actualización y eliminación de registros, según las necesidades de cada recurso, sin incorporar lógica de negocio.

- **Persistencia (`src/data/`):** contiene los archivos `services.json` y `bookings.json`, utilizados como fuente de almacenamiento de los datos de la aplicación.

- **Configuración y arranque (`env.config.js`, `app.js`, `server.js`):** gestionan las variables de entorno, configuran la aplicación Express, montan las rutas y ponen en funcionamiento el servidor.

Esta separación permite modificar la implementación de persistencia sin afectar directamente a las capas superiores, facilitando la futura migración desde archivos JSON hacia MongoDB Atlas con Mongoose.

---

**Proyecto desarrollado como parte del módulo Backend I de Coderhouse.**
