import BookingsService from "../services/bookings.service.js"

const bookingServices = new BookingsService();

export const getBookings = async (req, res) => {
    try {
        const bookings = await bookingServices.getBookings()
        res.status(200).json({
            status: "success",
            payload: bookings
        })
    } catch (error) {
        res.status(error.statusCode ?? 500).json({
            status: "error",
            message: error.message || "Error interno del servidor"
        })
    }
}

export const createBooking = async (req, res) => {
    try {
        const newBooking = await bookingServices.createBooking(req.body)

        const io = req.app.get("io");

        io.to("admins").emit("nuevaReserva", newBooking);

        res.status(201).json({
            status: "success",
            payload: newBooking
        })
    } catch (error) {
        res.status(error.statusCode ?? 500).json({
            status: "error",
            message: error.message || "Error interno del servidor"
        })
    }

}

export const getBookingById = async (req, res) => {
    try {
        const { bid } = req.params
        const booking = await bookingServices.getBookingsDetails(bid)

        if (!booking) {
            return res.status(404).json({
                status: "error",
                message: "El booking no existe"
            })
        }

        res.status(200).json({
            status: "success",
            payload: booking
        })
    } catch (error) {
        res.status(error.statusCode ?? 500).json({
            status: "error",
            message: error.message || "Error interno del servidor"
        })
    }
}

export const addServiceToBooking = async (req, res) => {
    const { bid, sid } = req.params;
    try {
        const result = await bookingServices.addServiceToBooking(bid, sid)
        res.status(200).json({
            status: "success",
            payload: result
        })

    } catch (error) {
        res.status(error.statusCode ?? 500).json({
            status: "error",
            message: error.message || "Error interno del servidor"
        })
    }
}