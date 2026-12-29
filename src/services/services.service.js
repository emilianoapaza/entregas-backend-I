import ServicesRepository from "../repositories/services.repository.js"
import mongoose from "mongoose"

export default class ServicesService {
    constructor(repository = new ServicesRepository()) {
        this.repository = repository
    }

    async getServices(query) {
        const {
            category,
            available,
            page = 1,
            limit = 10,
            sortBy = "price",
            order = "asc"
        } = query;

        const skip = (page - 1) * limit
        const filters = {}

        if (category) {
            filters.category = category
        }

        if (available !== undefined) {
            filters.available = available === "true";
        }

        let sortOptions = {
            [sortBy]: order === "desc" ? -1 : 1,
            _id: 1
        }

        const [services, total] = await Promise.all([
            this.repository.getAll(filters, { skip, limit, sort: sortOptions }),
            this.repository.countDocuments(filters)
        ])

        const totalPages = Math.ceil(total / limit)

        return {
            payload: services,
            total,
            page,
            limit,
            totalPages,
            hasPrevPage: page > 1 && page <= totalPages,
            hasNextPage: page < totalPages
        }
    }

    async getServiceByID(id) {
        if (!mongoose.isObjectIdOrHexString(id)) {
            throw new Error("El id del servicio no tiene un formato valido")
        }
        return this.repository.getById(id)
    }

    async createService(serviceData) {
        return this.repository.create(serviceData)
    }

    async updateService(id, updateData) {
        const existingService = await this.repository.getById(id);

        if (!existingService) {
            return null
        }

        return this.repository.update(id, updateData)
    }

    async deleteService(id) {
        if (!mongoose.isObjectIdOrHexString(id)) {
            throw new Error("El id del servicio no tiene un formato valido")
        }
        return await this.repository.delete(id)
    }

}