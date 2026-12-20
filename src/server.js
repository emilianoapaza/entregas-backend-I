import app from "./app.js";
import { envConfig } from "./config/env.config.js";
import { connectDB } from "./config/database.config.js";
import express from "express"
import { createServer } from "node:http"
import { Server } from "socket.io";

const { port } = envConfig

const startServer = async () => {
    await connectDB();

    const httpServer = createServer(app); // Creamos explicitamente un servidor http

    const io = new Server(httpServer); // Asociamos socket.io. Ahora socket.io puede gestionar conexiones en tiempo real sobre ese servidor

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

// io: representa el servidor Socket.io
// connection es un evento que se dispara cuando un cliente se conecta.
// socket representa la conexion individual de ese cliente
// socket.id identifica esa conexion.


// io: Servidor socket.io, permite gestionar todas las conexiones.
// socket: Una conexion individual con un cliente.

// const { port } = envConfig

// const startServer = async () => {
//     try {

//         app.listen(port, () => {
//             console.log(`Escuchando en el puerto http://localhost:${port}/`);
//         });
//     } catch (error) {
//         console.error("Error al iniciar la aplicación:", error);
//         process.exit(1);
//     }
// }

// startServer()

