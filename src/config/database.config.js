import mongoose from 'mongoose';
import { envConfig } from './env.config.js';

export const connectDB = async () => {
    if (!envConfig.mongoUri) {
        throw new Error('Falta configurar MONGO_URI en el archivo .env');
    }

    try {
        await mongoose.connect(envConfig.mongoUri);
        console.log('Conexion con MongoDB exitosa');
    } catch (error) {
        console.log('Error al conectar con MongoDB:' + error.message)
        process.exit(1)
    }
}

// mongoose.connect() - Esta funcion establece la conexion entre la app node.js y mongoDB