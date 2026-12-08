import ServicesRepository from "../repositories/services.repository.js"
import mongoose from "mongoose"

export default class ServicesService {
    constructor(repository = new ServicesRepository()) {
        this.repository = repository
    }

    async getServices(query) {
        const { category, available } = query

        const allowedFilters = ["category", "available"]
        const receivedFilters = Object.keys(query)

        const invalidFilter = receivedFilters.find(filter => !allowedFilters.includes(filter))

        if (invalidFilter) {
            throw new Error(`El filtro ${invalidFilter} no es valido`)
        }

        const availableBoolean = (available === "true")

        const services = await this.repository.getAll();

        if (!category && !available) {
            return services
        }

        let serviceFiltered = services;

        const categories = [...new Set(
            services.map(service => service.category)
        )]

        if (category && !categories.includes(category)) {
            throw new Error("La categoria especificada no es valida")
        }

        if (category) {
            serviceFiltered = services.filter(service => service.category === category)
        }

        if (available) {
            if (available !== "true" && available !== "false") {
                throw new Error("El available especificado no es valido")
            }

            serviceFiltered = serviceFiltered.filter(service => service.available === availableBoolean)
        }

        return serviceFiltered
    }

    async getServiceByID(id) {
        if (!mongoose.isObjectIdOrHexString(id)) {
            throw new Error("El id del servicio no tiene un formato valido")
        }
        return this.repository.getById(id)
    }

    // mongoose.isObjectIdOrHexString(id): Comprueba si el valor recibido es un ObjectId o un string hexadecimal valido que representa un ObjectId
    // anteriormenta utilizaba id como 1, 2, 3, pero ahora mongo genera identificadores _id de tipo ObjectId por lo que necesito validar el formato antes de intentar buscar un documento.

    async createService(serviceData) {
        if (!serviceData) {
            throw new Error("No hay datos para crear un servicio")
        }

        this.validateServiceData(serviceData)

        return this.repository.create(serviceData)
    }

    async updateService(id, updateData) {
        if (!mongoose.isObjectIdOrHexString(id)) {
            throw new Error("El id del servicio no tiene un formato valido")
        }

        const existingService = await this.repository.getById(id);

        if (!existingService) {
            return null
        }

        this.validateServiceData(updateData)

        const data = { ...updateData };
        delete data.id;
        delete data._id;

        return this.repository.update(id, data)
    }

    async deleteService(id) {
        if (!mongoose.isObjectIdOrHexString(id)) {
            throw new Error("El id del servicio no tiene un formato valido")
        }
        return await this.repository.delete(id)
    }

    validateServiceData(data) {
        if (!data || typeof data !== "object" || Array.isArray(data)) {
            throw new Error("Debes proporcionar los datos del servicio");
        }

        const requiredFields = [
            "name",
            "description",
            "duration",
            "price",
            "category",
            "available"
        ]

        const isValid = requiredFields.every(field =>
            data[field] !== undefined &&
            data[field] !== null &&
            data[field] !== "")

        if (!isValid) {
            throw new Error("Faltan campos obligatorios")
        }

        if (
            typeof data.name !== "string" ||
            typeof data.description !== "string" ||
            typeof data.category !== "string" ||
            typeof data.duration !== "number" ||
            typeof data.price !== "number" ||
            typeof data.available !== "boolean"
        ) {
            throw new Error("Los tipos de datos del servicio no son válidos");
        }

        if (data.duration <= 0 || data.price < 0) {
            throw new Error("La duración debe ser positiva y el precio no negativo");
        }
    }

}