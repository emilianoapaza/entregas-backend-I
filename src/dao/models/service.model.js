import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    duration: {
        type: Number,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    available: {
        type: Boolean,
        default: true
    }
},
    {
        timestamps: true
        //createdAt;
        // updatedAt.
    }
)

export const ServiceModel = mongoose.model('services', serviceSchema)

// type: define el tipo de dato
// required: indica si el campo es obligatorio
// default: define un valor predeterminado
// timestamps: agrega fechas de creacion y actualizacion


// Schema: Define la estructura que tendran los documentos de una colleccion.

// Model: es un contructor que se compila a partir de un schema y te da una interfaz directa para crear, leer, actualizar y eliminar documentos de una coleccion mongodb. Permite interactuar con los documentos de una collecion utilizando esa estructura.

// mongoose.model('services', serviceSchema)
// 'services': nombre del modelo
// serviceSchema: esquema que debe respetar
// mongoose.model(): crea y devuelve un modelo de mongoose. A partir de ese momento podemos utilizar operaciones como find, findById, create, findByIdAndUpdate, findByIdAndDelete.