# Backend - Sistema de Turnos y Reservas

## Descripción

Migración del Sistema Backend de Turnos y Reservas desde persistencia mediante File System hacia **MongoDB Atlas utilizando Mongoose**.

Sexto entregable: API REST desarrollada con Node.js y Express, y gestiona principalmente dos recursos: **servicios** y **reservas**. En esta entrega se reemplazó el almacenamiento de datos en archivos JSON por una base de datos NoSQL, manteniendo los endpoints y el comportamiento general de la API desarrollada anteriormente.

Para realizar la migración se incorporó **Mongoose** como ODM (Object Data Modeling), permitiendo definir esquemas, modelos y operaciones de persistencia sobre las colecciones de MongoDB.

Se implementaron modelos independientes para `services`, `bookings` y `messages`. Además, se modificó la capa DAO para reemplazar las operaciones sobre archivos JSON por consultas y operaciones de Mongoose.

En el modelo de reservas se implementó una relación mediante referencias `ObjectId` hacia los servicios, evitando almacenar los objetos completos dentro de cada reserva. También se incorporó la posibilidad de resolver estas referencias mediante `populate()`.

La conexión con MongoDB Atlas se configura mediante variables de entorno, utilizando `MONGO_URI` para mantener las credenciales fuera del código fuente.

La migración conserva la arquitectura en capas compuesta por **Routers, Controllers, Services, Repositories y DAO**, permitiendo reemplazar la implementación de persistencia sin modificar la lógica general de las capas superiores.

## Tecnologías

- Node.js
- Express
- JavaScript (ES Modules)
- MongoDB Atlas
- Mongoose
- dotenv

## Instalación

Clonar el repositorio e instalar las dependencias:

```bash
npm install
```

Crear un archivo `.env` en la raíz del proyecto siguiendo el formato de `.env.example`, configurando la URI de conexión a MongoDB Atlas.

No subir el archivo `.env` ni la carpeta `node_modules` al repositorio.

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

La aplicación establece primero la conexión con MongoDB Atlas y, una vez confirmada, inicia el servidor Express.

## Variables de entorno

| **Variable** | **Descripción**                 |
| ------------ | ------------------------------- |
| PORT         | Puerto de ejecución             |
| NODE_ENV     | Entorno de ejecución            |
| APP_NAME     | Nombre del proyecto             |
| MONGO_URI    | URI de conexión a MongoDB Atlas |

## Estructura del proyecto

```text
src/
├── config/
│   ├── database.config.js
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
│   ├── models/
│   │   ├── booking.model.js
│   │   ├── message.model.js
│   │   └── service.model.js
│   ├── bookings.dao.js
│   └── services.dao.js
├── middlewares/
│   └── routing.js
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

Los archivos JSON que permanecen en `src/data/` corresponden a la implementación anterior con File System y ya no intervienen en la persistencia actual.

---

## Recursos de la API

### 1. Servicios (`/api/services`)

Cada servicio contiene:

- `_id` (identificador generado automáticamente por MongoDB mediante ObjectId).
- `name`
- `description`
- `duration`
- `price`
- `category`
- `available`
- `createdAt` y `updatedAt` (generados automáticamente mediante timestamps de Mongoose).

Los datos se almacenan en la colección `services` de MongoDB Atlas.

#### Endpoints disponibles

| **Método HTTP** | **Ruta**             | **Descripción**                                                |
| --------------- | -------------------- | -------------------------------------------------------------- |
| GET             | `/api/services`      | Devuelve todos los servicios (soporta query params)            |
| GET             | `/api/services/:sid` | Devuelve un servicio específico por ID                         |
| POST            | `/api/services`      | Crea un nuevo servicio (valida los campos mediante el esquema) |
| PUT             | `/api/services/:sid` | Actualiza un servicio (el ID no se puede modificar)            |
| DELETE          | `/api/services/:sid` | Elimina un servicio por ID                                     |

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

- `_id` (identificador generado automáticamente por MongoDB mediante ObjectId).
- `clientName`
- `clientEmail`
- `date`
- `time`
- `status`
- `services` (array de subdocumentos que contienen una referencia al servicio mediante ObjectId y su correspondiente `quantity`).
- `createdAt` y `updatedAt` (generados automáticamente mediante timestamps de Mongoose).

Los datos se almacenan en la colección `bookings` de MongoDB Atlas.

#### Relación entre reservas y servicios

En lugar de almacenar los objetos completos de los servicios dentro de una reserva, se utilizan referencias mediante `ObjectId`.

La estructura definida en el esquema de Mongoose es:

```javascript
services: [
   {
      service: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "services",
      },
      quantity: {
         type: Number,
         default: 1,
      },
   },
];
```

De esta manera, cada reserva almacena únicamente el identificador del servicio asociado y su cantidad.

Cuando se agrega un servicio que ya existe en la reserva, se incrementa su `quantity` en lugar de generar una nueva entrada.

Además, se implementó un método auxiliar `getByIdPopulate()` en el DAO y su correspondiente delegación en el Repository, utilizando `populate("services.service")` para resolver las referencias y obtener los documentos completos de los servicios relacionados.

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

Cuando se agregan servicios, cada elemento del array tiene la siguiente estructura:

```json
{
   "service": "675a12345678901234567890",
   "quantity": 1
}
```

El valor de `service` corresponde al ObjectId de un documento existente en la colección `services`.

---

### 3. Mensajes (`messages`)

Se incorporó el modelo `message.model.js` de Mongoose para definir la estructura de los documentos correspondientes al recurso `messages`.

Cada mensaje contiene:

- `_id` (identificador generado automáticamente por MongoDB).
- `user`
- `message`
- `createdAt` y `updatedAt` (generados automáticamente mediante timestamps de Mongoose).

El modelo define el esquema y permite establecer la estructura de los documentos que se almacenan en la colección `messages`.

En esta entrega se encuentra definido el modelo de datos, pero no se implementaron endpoints ni las restantes capas de acceso para este recurso.

---

## Arquitectura y Organización

El proyecto mantiene una arquitectura en capas que separa las responsabilidades de la aplicación y establece un flujo unidireccional de comunicación:

```text
Router → Controller → Service → Repository → DAO → Mongoose Model → MongoDB Atlas
```

Cada capa cumple una función específica:

- **Routers (`services.router.js`, `bookings.router.js`):** definen los endpoints de la API y los conectan con sus respectivos Controllers. No contienen lógica de negocio ni acceden directamente a los datos.

- **Controllers (`services.controller.js`, `bookings.controller.js`):** gestionan las solicitudes HTTP. Reciben los datos de `req.params`, `req.query` y `req.body`, invocan los métodos correspondientes de los Services y construyen las respuestas mediante `res.status().json()`.

- **Services (`services.service.js`, `bookings.service.js`):** contienen la lógica de negocio de la aplicación. Se encargan de las validaciones, filtros y operaciones propias de cada recurso. En el caso de las reservas, también gestionan la asociación de servicios mediante sus identificadores y el incremento de `quantity` cuando se agrega un servicio que ya existe en la reserva. No conocen los objetos `req` ni `res` y delegan el acceso a los datos en los Repositories.

- **Repositories (`services.repository.js`, `bookings.repository.js`):** proporcionan una interfaz de acceso a los datos y delegan las operaciones de persistencia a los DAO correspondientes. No contienen reglas de negocio ni implementan directamente las consultas a MongoDB. También permiten desacoplar las capas superiores de la tecnología de persistencia utilizada.

- **DAO (`services.dao.js`, `bookings.dao.js`):** encapsulan el acceso directo a la base de datos mediante Mongoose. Implementan las operaciones de lectura, búsqueda, creación, actualización y eliminación de documentos según las necesidades de cada recurso. También contienen métodos auxiliares, como `getByIdPopulate()`, que permite resolver las referencias entre reservas y servicios mediante Mongoose.

- **Modelos (`src/dao/models/`):** definen los esquemas y modelos de Mongoose que representan la estructura de los documentos almacenados en MongoDB. Se implementaron tres modelos independientes:
   - `service.model.js`: define la estructura de los servicios.
   - `booking.model.js`: define la estructura de las reservas y las referencias ObjectId hacia los servicios.
   - `message.model.js`: define la estructura de los mensajes.

- **Persistencia (MongoDB Atlas):** reemplaza los archivos JSON utilizados anteriormente por colecciones en una base de datos NoSQL. Las colecciones `services`, `bookings` y `messages` almacenan los documentos correspondientes a cada modelo. Los archivos JSON anteriores permanecen en el proyecto como archivos de la implementación inicial, pero ya no participan en las operaciones de persistencia.

- **Configuración (`env.config.js`, `database.config.js`):** gestionan las variables de entorno mediante `dotenv` y establecen la conexión con MongoDB Atlas utilizando la variable `MONGO_URI`. La configuración verifica que exista una URI de conexión antes de intentar establecerla.

- **Inicialización (`app.js`, `server.js`):** `app.js` configura Express, registra los middlewares y monta las rutas de la API. `server.js` se encarga de iniciar la conexión con MongoDB Atlas y, una vez establecida correctamente, poner en funcionamiento el servidor.

Esta separación permite mantener la lógica de negocio y las rutas independientes de la implementación de persistencia. De esta manera, las operaciones que anteriormente se realizaban sobre archivos JSON ahora se ejecutan sobre documentos de MongoDB mediante Mongoose, conservando la organización general y el comportamiento externo de la API.

---

**Proyecto desarrollado como parte del módulo Backend de Coderhouse.**
