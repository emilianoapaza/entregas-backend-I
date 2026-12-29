import express from "express"
import routingDetector from "./middlewares/routing.js"

import servicesRouter from "./routes/services.router.js"
import bookingsRouter from "./routes/bookings.router.js"
import viewsRouter from "./routes/views.router.js"

import { engine } from "express-handlebars"

const app = express()

app.engine("handlebars", engine())
app.set("view engine", "handlebars")
app.set("views", "./src/views")

// Middlewares
app.use(express.json())
app.use(express.static("./src/public"))
app.use(routingDetector)

// Routes
app.use("/api/services", servicesRouter)
app.use("/api/bookings", bookingsRouter)
app.use("/views", viewsRouter)

export default app