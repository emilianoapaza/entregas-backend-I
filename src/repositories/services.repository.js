import ServicesDAO from "../dao/services.dao.js";

export default class ServicesRepository {
    constructor(dao = new ServicesDAO()) {
        this.dao = dao;
    }

    getAll(filters = {}, options = {}) {
        return this.dao.getAll(filters, options);
    }

    countDocuments(filters = {}) {
        return this.dao.countDocuments(filters)
    }

    getById(id) {
        return this.dao.getById(id);
    }

    create(serviceData) {
        return this.dao.create(serviceData);
    }

    update(id, updateData) {
        return this.dao.update(id, updateData);
    }

    delete(id) {
        return this.dao.delete(id);
    }
}