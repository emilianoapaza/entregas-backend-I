# Backend - Sistema de Turnos y Reservas

## Descripción

Septimo entregable: Incorporación de vistas dinámicas y comunicación en tiempo real al Sistema Backend de Turnos y Reservas, desarrollado con Node.js y Express.

En esta entrega se incorporó **Express Handlebars** como motor de plantillas, permitiendo generar vistas HTML a partir de los datos de servicios almacenados en MongoDB. Se implementaron dos vistas principales: una para consultar todos los servicios y otra para visualizar únicamente aquellos que se encuentran disponibles.

Además, se integró **Socket.io** para establecer comunicación en tiempo real entre el servidor y los clientes conectados. De esta manera, cuando se crea, modifica o elimina un servicio, los clientes reciben una notificación y actualizan automáticamente la información mostrada en la vista, sin necesidad de recargar la página.

Se mantuvo la API REST y la arquitectura en capas desarrolladas en las entregas anteriores, reutilizando los Services existentes para obtener los datos y evitando duplicar la lógica de negocio.

## Tecnologías

- Node.js
- Express
- JavaScript (ES Modules)
- MongoDB Atlas
- Mongoose
- dotenv
- Express Handlebars
- Socket.io
- HTML
- CSS

## Instalación

Clonar el repositorio e instalar las dependencias:

```bash
npm install
```

## Ejecución

Modo desarrollo:

```bash
npm run dev
```

Modo normal:

```bash
npm start
```

El servidor estará disponible en:

```text
http://localhost:8080
```

El puerto puede variar según la configuración de las variables de entorno.

La aplicación establece primero la conexión con MongoDB Atlas y, una vez confirmada, inicia el servidor HTTP junto con Socket.io.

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
│   ├── services.controller.js
│   └── views.controller.js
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
│   ├── services.router.js
│   └── views.router.js
├── views/
│   ├── layouts/
│   │   └── main.handlebars
│   ├── services.handlebars
│   └── availability.handlebars
├── public/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       └── socket.js
├── app.js
└── server.js

package.json
package-lock.json
.env.example
.gitignore
README.md
```

---

## Vistas con Handlebars

Se incorporó **Express Handlebars** como motor de plantillas para generar vistas HTML dinámicas utilizando los datos obtenidos desde MongoDB.

Las vistas implementadas son:

- `main.handlebars`: layout principal que contiene la estructura HTML común de la aplicación, los estilos y la carga de los scripts del cliente.
- `services.handlebars`: muestra todos los servicios registrados.
- `availability.handlebars`: muestra únicamente los servicios que se encuentran disponibles.

### Rutas disponibles

| **Método HTTP** | **Ruta**              | **Descripción**                                   |
| --------------- | --------------------- | ------------------------------------------------- |
| GET             | `/views/services`     | Renderiza la vista con todos los servicios.       |
| GET             | `/views/availability` | Renderiza la vista con los servicios disponibles. |

El `views.controller.js` se encarga de solicitar los datos mediante `ServicesService` y enviarlos a las vistas utilizando `res.render()`.

Para evitar duplicar la lógica de negocio, las consultas reutilizan los métodos existentes de la capa Service.

Los archivos estáticos, como las hojas de estilo CSS y los scripts JavaScript, se sirven mediante el middleware `express.static()` desde `src/public/`.

---

## Comunicación en tiempo real con Socket.io

Se integró **Socket.io** para establecer comunicación bidireccional entre el servidor y los clientes conectados.

La configuración se realiza en `server.js`, donde se crea un servidor HTTP a partir de la aplicación Express y se inicializa una instancia de Socket.io.

La instancia se comparte con la aplicación mediante `app.set("io", io)`, permitiendo que los Controllers puedan emitir eventos cuando se producen determinadas operaciones.

### Actualización de servicios

Se implementó el evento `servicesUpdated`, que se emite cuando se crea, modifica o elimina correctamente un servicio.

El flujo de actualización funciona de la siguiente manera:

1. Se realiza una operación sobre los servicios mediante la API REST.
2. El Controller ejecuta la operación correspondiente a través de `ServicesService`.
3. Si la operación se completa correctamente, el Controller obtiene la instancia de Socket.io y emite el evento `servicesUpdated`.
4. Los clientes conectados reciben la notificación.
5. El script `socket.js` identifica qué vista está consultando cada cliente.
6. El navegador realiza una nueva solicitud a la API REST para obtener los datos actualizados y vuelve a renderizar el contenido de la vista.

El evento funciona como una notificación de cambios. Los datos no se envían directamente mediante Socket.io, sino que se vuelven a consultar desde la API REST, manteniendo a MongoDB como fuente de información.

Según la vista activa, se ejecutan las siguientes consultas:

- `/views/services`: realiza una solicitud a `GET /api/services` para obtener todos los servicios.
- `/views/availability`: realiza una solicitud a `GET /api/services?available=true` para obtener únicamente los servicios disponibles.

De esta manera, las vistas reflejan los cambios realizados sin necesidad de recargar la página y cada cliente actualiza únicamente la vista que está visualizando.

## Arquitectura y Organización

El proyecto conserva la arquitectura en capas implementada en las entregas anteriores, manteniendo la separación de responsabilidades:

```text
Router → Controller → Service → Repository → DAO → Mongoose Model → MongoDB Atlas
```

Para incorporar las nuevas funcionalidades se añadieron los siguientes componentes:

- **Views Controller (`views.controller.js`):** se encarga de obtener los datos necesarios mediante los Services y enviarlos a las plantillas Handlebars utilizando `res.render()`.

- **Views Router (`views.router.js`):** define las rutas correspondientes a las vistas HTML y las conecta con sus respectivos Controllers.

- **Vistas (`src/views/`):** contienen las plantillas Handlebars utilizadas para generar las páginas HTML. Se utiliza un layout principal para mantener una estructura común entre las distintas vistas.

- **Archivos estáticos (`src/public/`):** contienen los recursos utilizados por el cliente, como los estilos CSS y el script `socket.js`, encargado de establecer la conexión con Socket.io, escuchar eventos y actualizar las vistas.

- **Socket.io (`server.js`):** configura la comunicación en tiempo real sobre el servidor HTTP. Permite gestionar las conexiones de los clientes, las salas y la emisión de eventos.

- **Controllers de servicios:** incorporan la emisión del evento `servicesUpdated` después de completar correctamente las operaciones de creación, modificación y eliminación de servicios. Para ello, utilizan la instancia de Socket.io compartida mediante `app.set("io", io)`.

- **Inicialización (`app.js` y `server.js`):** `app.js` configura Express, registra los middlewares, establece Handlebars como motor de plantillas y monta las rutas de la API y de las vistas. `server.js` establece la conexión con MongoDB Atlas e inicia el servidor HTTP junto con Socket.io.

La incorporación de estas funcionalidades permite ampliar el backend existente con generación de vistas HTML y comunicación en tiempo real, reutilizando las capas y funcionalidades desarrolladas anteriormente sin modificar la lógica de negocio ni los endpoints de la API REST.

---

**Proyecto desarrollado como parte del módulo Backend de Coderhouse.**
