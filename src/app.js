import express from "express" // framework principal para crear el servidor HTTP y definir rutas
import routingDetector from "./middlewares/routing.js" // midleware propio

import servicesRouter from "./routes/services.router.js"
import bookingsRouter from "./routes/bookings.router.js"

// Settings
const app = express()

// Middlewares
app.use(express.json()) // lee el cuerpo de las peticiones y los convierte en un objeto js disponible en req.body
app.use(routingDetector)

// Routes
app.use("/api/services", servicesRouter)
app.use("/api/bookings", bookingsRouter)

export default app


// El proyecto utiliza: Node.js como entorno de ejecucion, express para crear el servidor y las rutas, mongodb atlas como base de datos, mongoose como herramienta para comunicarse con mongodb, un arquitectura separada en controllers, services, repositories, dao y models

// Antes almacenabamos la informacion de servicios y reservas en archivos.js, eso esta bien para empezar y entender lo demas pero en la practica real vamos a utilizar bases de datos.
// por ejemplo al obtener servicios, teniamos que leer el archivo, convertirlo a objeto, y trabajar ese objeto para devolver lo que queremos. Ahora con una base de datos como mongodb que es una db no relacional las operaciones de almacenamiento las realiza mongodb. Nosotros utilizamos mongoose desde node.js para interactuar con mongodb

// moongose: es una biblioteca de Node.js que permite trabajar con MongoDB de una manera estructurada. MongoDB almacena informacion en documentos BSON, una representacion binaria de documentos similares a JSON.
// Mongoose agrega una capa de abstraccion que permite definir estructuras para los documentos, validar informacion, crear, consultar, actualizar y eliminar documentos, establecer relaciones entre documentos, trabajar con los resultados mediante objetos de Mongoose
