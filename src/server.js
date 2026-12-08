import app from "./app.js";
import { envConfig } from "./config/env.config.js";
import { connectDB } from "./config/database.config.js";

const { port } = envConfig

const startServer = async () => {
    try {
        await connectDB();

        app.listen(port, () => {
            console.log(`Escuchando en el puerto http://localhost:${port}/`);
        });
    } catch (error) {
        console.error("Error al iniciar la aplicación:", error);
        process.exit(1);
    }
}

startServer()