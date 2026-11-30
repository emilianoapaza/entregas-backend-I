import BookingsRepository from "../repositories/bookings.repository.js";
import ServicesRepository from "../repositories/services.repository.js";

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
        ];

        const isValid = requiredFields.every(field =>
            bookingData[field] !== undefined &&
            bookingData[field] !== null &&
            bookingData[field] !== ""
        );

        if (!isValid) {
            throw new Error("Faltan campos obligatorios")
        }

        const bookings = await this.repository.getAll();

        const id = bookings.length > 0 ? Math.max(...bookings.map(booking => booking.id)) + 1 : 1

        const newBooking = {
            ...bookingData,
            id
        }
        return this.repository.create(newBooking)
    }

    async getBookingById(id) {
        return this.repository.getById(Number(id))
    }

    async addServiceToBooking(bid, sid) {
        const booking = await this.repository.getById(Number(bid))

        if (!booking) {
            throw new Error("Reserva no encontrada");
        }

        const service = await this.servicesRepository.getById(sid);

        if (!service) {
            throw new Error("Servicio no encontrado");
        }

        const bookingServices = booking.services;

        const existingService = bookingServices.some(
            item => item.service === sid
        );

        if (existingService) {
            bookingServices.forEach(item => {
                if (item.service === sid) {
                    item.quantity += 1;
                }
            });
        } else {
            bookingServices.push({
                service: Number(sid),
                quantity: 1
            });
        }

        await this.repository.update(booking.id, {
            services: bookingServices
        });

        return booking;
    }
}