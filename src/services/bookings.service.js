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

    async createBooking(bookingData) {
        if (!bookingData) {
            throw new Error("No hay datos para crear un booking");
        }

        const requiredFields = [
            "clientName",
            "clientEmail",
            "date",
            "time",
            "status",
            "services"
            //comprobar que bookingData.services tenga la estructura esperada.
        ];

        const isValid = requiredFields.every(field =>
            bookingData[field] !== undefined &&
            bookingData[field] !== null &&
            bookingData[field] !== ""
        );

        if (!isValid) {
            throw new Error("Faltan campos obligatorios")
        }

        return this.repository.create(bookingData)
    }

    async getBookingById(id) {
        if (!mongoose.isObjectIdOrHexString(id)) {
            throw new Error("El id del reserva no tiene un formato valido")
        }
        return this.repository.getById(id)
    }

    async addServiceToBooking(bid, sid) {

        if (!mongoose.isObjectIdOrHexString(sid)) {
            throw new Error("El id del servicio no tiene un formato valido")
        }

        if (!mongoose.isObjectIdOrHexString(bid)) {
            throw new Error("El id de la reserva no tiene un formato valido")
        }

        const booking = await this.repository.getById(bid)

        if (!booking) {
            throw new Error("Reserva no encontrada");
        }

        const service = await this.servicesRepository.getById(sid);

        if (!service) {
            throw new Error("Servicio no encontrado");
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