# Backend - Sistema de Turnos y Reservas

## Descripción

Sistema backend de turnos y reservas desarrollado con Node.js, Express y MongoDB Atlas. La aplicación expone una API REST para administrar servicios y reservas, mantiene una arquitectura en capas e incorpora vistas dinámicas con Handlebars y actualizaciones en tiempo real mediante Socket.io.

Octavo entregable: Se incorporan consultas avanzadas de servicios (filtros, paginación y ordenamiento), validaciones de entrada reutilizables con Zod y recuperación de servicios relacionados a una reserva mediante `populate()` de Mongoose.

## Tecnologías

- Node.js
- Express
- JavaScript (ES Modules)
- MongoDB Atlas
- Mongoose
- Zod
- dotenv
- Express Handlebars
- Socket.io
- HTML y CSS

## Instalación y ejecución

1. Clonar el repositorio e ingresar a la carpeta del proyecto.
2. Instalar las dependencias:

   ```bash
   npm install
   ```

3. Crear un archivo `.env` a partir de `.env.example` y completar la URI de conexión a MongoDB Atlas.
4. Iniciar el servidor en modo desarrollo:

   ```bash
   npm run dev
   ```

   Para iniciar en modo normal:

   ```bash
   npm start
   ```

La aplicación se inicia en el puerto configurado en `PORT` (8080 por defecto en el archivo de ejemplo). Primero establece la conexión con MongoDB Atlas y luego inicia el servidor HTTP con Socket.io.

## Variables de entorno

| Variable    | Descripción                          |
| ----------- | ------------------------------------ |
| `PORT`      | Puerto donde se ejecuta el servidor. |
| `NODE_ENV`  | Entorno de ejecución.                |
| `APP_NAME`  | Nombre de la aplicación.             |
| `MONGO_URI` | URI de conexión a MongoDB Atlas.     |

No se deben publicar credenciales reales ni el archivo `.env`. El repositorio incluye `.env.example` con valores ilustrativos.

## Arquitectura

El proyecto conserva la separación de responsabilidades desarrollada durante las entregas anteriores:

```text
Routes → Middlewares → Controllers → Services → Repositories → DAO → Models → MongoDB
```

- **Routes:** definen los endpoints y encadenan los middlewares correspondientes.
- **Middlewares:** validan los datos de entrada mediante esquemas de Zod antes de ejecutar los controladores.
- **Controllers:** reciben las peticiones y construyen las respuestas HTTP.
- **Services:** aplican reglas de negocio y construyen los filtros, opciones de paginación y ordenamiento.
- **Repositories:** conectan la capa de negocio con los DAO.
- **DAO:** ejecutan las consultas mediante Mongoose.
- **Models:** definen la estructura de los documentos y las referencias entre colecciones.

## API REST

Todas las rutas de la API utilizan el prefijo `/api`.

### Servicios

| Método | Endpoint             | Descripción                                             |
| ------ | -------------------- | ------------------------------------------------------- |
| GET    | `/api/services`      | Lista servicios con filtros, paginación y ordenamiento. |
| GET    | `/api/services/:sid` | Obtiene un servicio por su identificador.               |
| POST   | `/api/services`      | Crea un servicio.                                       |
| PUT    | `/api/services/:sid` | Actualiza parcialmente un servicio.                     |
| DELETE | `/api/services/:sid` | Elimina un servicio.                                    |

#### Consultas, filtros y paginación

`GET /api/services` admite los siguientes query params:

| Parámetro   | Descripción                               | Valores                   |
| ----------- | ----------------------------------------- | ------------------------- |
| `category`  | Filtra por categoría.                     | Texto.                    |
| `available` | Filtra por disponibilidad.                | `true` o `false`.         |
| `page`      | Número de página.                         | Entero mayor o igual a 1. |
| `limit`     | Cantidad máxima de resultados por página. | Entero entre 1 y 100.     |
| `sortBy`    | Campo de ordenamiento.                    | `price` o `duration`.     |
| `order`     | Dirección del ordenamiento.               | `asc` o `desc`.           |

Valores predeterminados: `page=1`, `limit=10`, `sortBy=price` y `order=asc`. Los parámetros pueden combinarse en una misma consulta.

Ejemplos:

```http
GET /api/services
GET /api/services?category=peluqueria
GET /api/services?available=true
GET /api/services?page=2&limit=5
GET /api/services?sortBy=duration&order=desc
GET /api/services?category=peluqueria&available=true&page=1&limit=10&sortBy=price&order=asc
```

La respuesta exitosa contiene el array de servicios en `payload` y los metadatos de paginación al mismo nivel:

```json
{
   "status": "success",
   "payload": [],
   "total": 25,
   "page": 1,
   "limit": 10,
   "totalPages": 3,
   "hasPrevPage": false,
   "hasNextPage": true
}
```

`total` cuenta todos los documentos que coinciden con los filtros, independientemente de la página solicitada. Cuando no hay coincidencias, `payload` es un array vacío y `total` y `totalPages` valen `0`.

Los valores no admitidos, los parámetros desconocidos y los límites fuera del rango permitido producen una respuesta HTTP `400` con información de validación. Por ejemplo, `GET /api/services?limit=150` es inválida porque supera el máximo de 100 resultados.

#### Crear un servicio

`POST /api/services` recibe todos los campos del servicio:

```json
{
   "name": "Corte clásico",
   "description": "Corte de cabello tradicional",
   "duration": 30,
   "price": 6000,
   "category": "peluqueria",
   "available": true
}
```

La duración debe ser un entero positivo, el precio no puede ser negativo y `available` debe ser un booleano. Por ejemplo, un body con `"price": -500` o `"available": "true"` será rechazado con HTTP `400`.

#### Actualizar un servicio

`PUT /api/services/:sid` acepta una actualización parcial. Solo deben enviarse los campos que se desean modificar:

```json
{
   "price": 7500,
   "available": false
}
```

No se aceptan cuerpos vacíos, campos ajenos al esquema ni modificaciones de `id` o `_id`. El parámetro `sid` debe tener formato ObjectId.

### Reservas

| Método | Endpoint                           | Descripción                                                                                   |
| ------ | ---------------------------------- | --------------------------------------------------------------------------------------------- |
| GET    | `/api/bookings`                    | Lista las reservas.                                                                           |
| POST   | `/api/bookings`                    | Crea una reserva.                                                                             |
| GET    | `/api/bookings/:bid`               | Obtiene una reserva con los datos completos de sus servicios asociados mediante `populate()`. |
| POST   | `/api/bookings/:bid/services/:sid` | Asocia un servicio a una reserva.                                                             |

#### Crear una reserva

`POST /api/bookings` recibe los datos del cliente, la fecha y la hora:

```json
{
   "clientName": "Juan Pérez",
   "clientEmail": "juan@gmail.com",
   "date": "2027-01-15",
   "time": "15:30"
}
```

La fecha debe respetar el formato `YYYY-MM-DD` y corresponder a una fecha válida. La hora debe utilizar el formato de 24 horas `HH:mm`. El servidor establece el estado inicial `pending` y crea la reserva con `services: []`; esos campos no se reciben desde el cliente. Un email inválido o una fecha inexistente, por ejemplo `2027-02-30`, produce HTTP `400`.

#### Asociar un servicio a una reserva

Para asociar un servicio se envían los identificadores ObjectId en la URL:

```http
POST /api/bookings/65a123456789abcdef123456/services/65b123456789abcdef123456
```

La aplicación valida el formato de ambos identificadores y comprueba que la reserva y el servicio existan. Si el servicio todavía no está asociado, se agrega con cantidad `1`. Si ya existe en la reserva, se incrementa su cantidad.

#### Consultar una reserva con populate

`GET /api/bookings/:bid` recupera la reserva y reemplaza la referencia de cada servicio por el documento relacionado mediante `populate("services.service")`.

La información relacionada se devuelve conservando la cantidad asociada, por ejemplo:

```json
{
   "status": "success",
   "payload": {
      "_id": "65a123456789abcdef123456",
      "clientName": "Juan Pérez",
      "clientEmail": "juan@gmail.com",
      "date": "2027-01-15",
      "time": "15:30",
      "status": "pending",
      "services": [
         {
            "service": {
               "_id": "65b123456789abcdef123456",
               "name": "Corte clásico",
               "description": "Corte de cabello tradicional",
               "duration": 30,
               "price": 6000,
               "category": "peluqueria",
               "available": true
            },
            "quantity": 2
         }
      ]
   }
}
```

`populate()` permite consultar los datos relacionados, pero no almacena una copia del servicio dentro de la reserva. En MongoDB se conserva la referencia ObjectId y su cantidad.

## Validaciones y manejo de errores

Los esquemas de Zod se encuentran en `src/validations/` y se aplican mediante el middleware reutilizable `validate`.

- **Servicios:** se validan los campos y tipos requeridos al crear. Al actualizar, los campos son opcionales, pero debe enviarse al menos uno. También se valida el formato de `sid`.
- **Reservas:** se valida el nombre, el formato del correo, la fecha y la hora. El estado inicial y el array de servicios se establecen en la capa Service.
- **Asociaciones:** se valida el formato de `bid` y `sid`; la capa Service comprueba la existencia de ambos documentos antes de asociarlos.

Códigos de respuesta relevantes:

| Código | Uso                                                     |
| ------ | ------------------------------------------------------- |
| `200`  | Consulta o actualización exitosa.                       |
| `201`  | Recurso creado correctamente.                           |
| `400`  | Body, query param o identificador con formato inválido. |
| `404`  | El identificador es válido, pero el recurso no existe.  |

Los errores de validación incluyen el detalle de los campos que no cumplen el esquema. Los datos inválidos no llegan a las operaciones de persistencia.

## Vistas con Handlebars y actualización en tiempo real

Se mantienen las vistas:

| Método | Ruta                  | Descripción                                                          |
| ------ | --------------------- | -------------------------------------------------------------------- |
| GET    | `/views/services`     | Muestra la primera página de servicios (10 por defecto).             |
| GET    | `/views/availability` | Muestra la primera página de servicios disponibles (10 por defecto). |

Socket.io emite el evento `servicesUpdated` después de crear, modificar o eliminar un servicio. Los clientes reciben la notificación y vuelven a consultar `GET /api/services` o `GET /api/services?available=true`, según la vista que estén visualizando.

La API devuelve los servicios directamente como array en `payload`, por lo que el script del cliente puede renderizar los resultados sin depender del objeto de metadatos de paginación.

## Estructura principal del proyecto

```text
src/
├── config/
├── controllers/
├── dao/
│   └── models/
├── middlewares/
├── repositories/
├── routes/
├── services/
├── validations/
├── views/
│   └── layouts/
├── public/
│   ├── css/
│   └── js/
├── app.js
└── server.js

.env.example
.gitignore
package.json
README.md
```

---

Proyecto desarrollado como parte del módulo Backend de Coderhouse.
