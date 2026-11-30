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
        res.status(400).json({
            status: "error",
            message: `${error}`
        })
    }
}

export const createBooking = async (req, res) => {
    const data = req.body
    try {
        const newBooking = await bookingServices.createBooking(data)
        res.status(201).json({
            status: "success",
            payload: newBooking
        })
    } catch (error) {
        res.status(400).json({
            status: "error",
            message: `${error}`
        })
    }

}

export const getBookingById = async (req, res) => {
    const { bid } = req.params
    try {

        const booking = await bookingServices.getBookingById(bid)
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
        res.status(400).json({
            status: "error",
            message: `${error}`
        })
    }
}

export const addServiceToBooking = async (req, res) => {
    const { bid, sid } = req.params;
    try {
        const result = await bookingServices.addServiceToBooking(Number(bid), Number(sid))
        res.status(201).json({
            status: "success",
            payload: result
        })

    } catch (error) {
        res.status(404).json({
            status: "error",
            message: `${error}`
        })
    }
}