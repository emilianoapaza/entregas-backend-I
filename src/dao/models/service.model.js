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