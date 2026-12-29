import app from "./app.js";
import { envConfig } from "./config/env.config.js";
import { connectDB } from "./config/database.config.js";
import { createServer } from "node:http"
import { Server } from "socket.io";

const { port } = envConfig

const startServer = async () => {
    await connectDB();

    const httpServer = createServer(app);

    const io = new Server(httpServer);

    app.set("io", io)

    io.on("connection", (socket) => {
        console.log("Cliente conectado:", socket.id);

        socket.on("joinRoom", (room) => {
            socket.join(room);
            console.log(`Cliente ${socket.id} ingresó a ${room}`);
        })

        socket.on("mensajeRoom", (data) => {
            io.to(data.room).emit("nuevoMensajeRoom", data.mensaje)
        })

        socket.on("mensaje", (data) => {
            console.log("Mensaje recibido: ", data)

            socket.emit("respuesta", "Mensaje recibido");

            socket.broadcast.emit("nuevoMensaje", data)
        });

        socket.on("disconnect", () => {
            console.log("Cliente desconectado:", socket.id)
        });
    });

    httpServer.listen(port, () => {
        console.log(`Escuchando en el puerto http://localhost:${port}/`);
    })
}
startServer()