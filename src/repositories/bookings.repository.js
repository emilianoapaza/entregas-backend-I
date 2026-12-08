import BookingsDAO from "../dao/bookings.dao.js";

export default class BookingsRepository {
    constructor(dao = new BookingsDAO()) {
        this.dao = dao;
    }

    getAll() {
        return this.dao.getAll();
    }

    getById(id) {
        return this.dao.getById(id);
    }

    getByIdPopulate(id) {
        return this.dao.getByIdPopulate(id)
    }

    create(bookingsData) {
        return this.dao.create(bookingsData);
    }

    update(id, updateData) {
        return this.dao.update(id, updateData);
    }
}