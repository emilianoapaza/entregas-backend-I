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