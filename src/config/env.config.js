import dotenv from "dotenv"

dotenv.config()

const requiredVariables = ["PORT", "NODE_ENV"]

for (const envVar of requiredVariables) {
    if (!process.env[envVar]) {
        throw new Error(`[Config Error] Falta configurar la variable de entorno obligatoria: "${envVar}". Revisa tu archivo .env.`);
    }
}

export const envConfig = {
    port: Number(process.env.PORT) || 8080,
    nodeEnv: process.env.NODE_ENV || "development",
    appName: process.env.APP_NAME || "Sistema Backend",
    mongoUri: process.env.MONGO_URI
}