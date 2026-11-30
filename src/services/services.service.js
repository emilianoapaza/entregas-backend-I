import ServicesRepository from "../repositories/services.repository.js"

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
        return this.repository.getById(id)
    }

    async createService(serviceData) {
        if (!serviceData) {
            throw new Error("No hay datos para crear un servicio")
        }

        this.validateServiceData(serviceData)

        const services = await this.repository.getAll();

        const id = services.length > 0 ? Math.max(...services.map(service => service.id)) + 1 : 1

        const newService = {
            ...serviceData,
            id,
        }

        return this.repository.create(newService)
    }

    async updateService(id, updateData) {
        const existingService = await this.repository.getById(id);

        if (!existingService) {
            return null
        }

        this.validateServiceData(updateData)

        const data = { ...updateData };
        delete data.id;

        return this.repository.update(id, data)
    }

    async deleteService(id) {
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