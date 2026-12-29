import { Router } from "express"
import { getBookings, createBooking, addServiceToBooking, getBookingById } from "../controllers/bookings.controller.js"

import { validate } from "../middlewares/validate.js";
import { bookingSchema } from "../validations/booking.schema.js"
import {
    bookingParamsSchema,
    bookingServiceParamsSchema
} from "../validations/booking-params.schema.js"

const router = Router()

router.get("/", getBookings)
router.post("/", validate(bookingSchema), createBooking)
router.get("/:bid", validate(bookingParamsSchema, "params"), getBookingById)
router.post("/:bid/services/:sid", validate(bookingServiceParamsSchema, "params"), addServiceToBooking)

export default router