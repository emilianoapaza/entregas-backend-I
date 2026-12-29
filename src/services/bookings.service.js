import BookingsRepository from "../repositories/bookings.repository.js";
import ServicesRepository from "../repositories/services.repository.js";
import mongoose from "mongoose";

export default class BookingsService {
    constructor(
        repository = new BookingsRepository(),
        servicesRepository = new ServicesRepository()
    ) {
        this.repository = repository;
        this.servicesRepository = servicesRepository;
    }

    async getBookings() {
        return this.repository.getAll()
    }

    async getBookingsDetails(id) {
        return this.repository.getByIdPopulate(id)
    }

    async createBooking(bookingData) {
        return this.repository.create({
            ...bookingData,
            status: "pending",
            services: []
        });
    }

    async getBookingById(id) {
        if (!mongoose.isObjectIdOrHexString(id)) {
            throw new Error("El id del reserva no tiene un formato valido")
        }
        return this.repository.getById(id)
    }

    async addServiceToBooking(bid, sid) {
        const booking = await this.repository.getById(bid)

        if (!booking) {
            const error = new Error("Reserva no encontrada");
            error.statusCode = 404
            throw error;
        }

        const service = await this.servicesRepository.getById(sid);

        if (!service) {
            const error = new Error("Servicio no encontrado");
            error.statusCode = 404;
            throw error;
        }

        const bookingServices = booking.services;

        const existingService = bookingServices.some(
            item => item.service.equals(sid)
        );

        if (existingService) {
            bookingServices.forEach(item => {
                if (item.service.equals(sid)) {
                    item.quantity += 1;
                }
            });
        } else {
            bookingServices.push({
                service: sid,
                quantity: 1
            });
        }

        const updateBooking = await this.repository.update(booking._id, {
            services: bookingServices
        });

        return updateBooking;
    }
}