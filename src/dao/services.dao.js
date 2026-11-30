import { readFile, writeFile } from "node:fs/promises";

export default class ServicesDAO {
    constructor() {
        this.path = new URL("../data/services.json", import.meta.url);
    }

    async getAll() {
        try {
            const content = await readFile(this.path, "utf-8");
            if (!content.trim()) {
                return [];
            }
            return JSON.parse(content);
        } catch (error) {
            if (error.code === "ENOENT" || error instanceof SyntaxError) {
                return [];
            }
            throw error;
        }
    }

    async saveAll(services) {
        await writeFile(
            this.path,
            JSON.stringify(services, null, 2)
        );
    }

    async getById(id) {
        const services = await this.getAll();

        return services.find(service => service.id === id) ?? null;
    }

    async create(serviceData) {
        const services = await this.getAll();

        services.push(serviceData);

        await this.saveAll(services)

        return serviceData;
    }

    async update(id, updateData) {
        const services = await this.getAll();

        const index = services.findIndex(service => service.id === id);

        if (index === -1) {
            return null;
        }

        services[index] = {
            ...services[index],
            ...updateData,
            id
        };

        await this.saveAll(services)

        return services[index];
    }

    async delete(id) {
        const services = await this.getAll();

        const index = services.findIndex(service => service.id === id);

        if (index === -1) {
            return null;
        }

        const [deletedService] = services.splice(index, 1);

        await this.saveAll(services)

        return deletedService;
    }
}