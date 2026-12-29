import { z } from "zod";

const isValidCalendarDate = value => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(year, month - 1, day)

    return date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() == day;
}

export const bookingSchema = z.object({
    clientName: z.string().trim().min(1, "El nombre del cliente es obligatorio"),
    clientEmail: z.string().trim().email("Debe ingresar un correo electronico valido"),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener el formato YYYY-MM-DD").refine(isValidCalendarDate, "La fecha ingresada no existe"),
    time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "La hora debe tener el formato HH:mm")
})