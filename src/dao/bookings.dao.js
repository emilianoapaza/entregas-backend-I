import { readFile, writeFile } from "node:fs/promises"

export default class BookingsDAO {
    constructor() {
        this.path = new URL("../data/bookings.json", import.meta.url)
    }

    async getAll() {
        try {
            const content = await readFile(this.path, "utf-8")

            if (!content.trim()) {
                return []
            }

            return JSON.parse(content)
        } catch (error) {
            if (error.code === "ENOENT" || error instanceof SyntaxError) {
                return []
            }
            throw error
        }
    }

    async saveAll(bookings) {
        await writeFile(this.path, JSON.stringify(bookings, null, 2))
    }

    async getById(id) {
        const bookings = await this.getAll()

        return bookings.find(booking => booking.id === id) ?? null
    }

    async create(bookingData) {
        const bookings = await this.getAll()

        bookings.push(bookingData)

        await this.saveAll(bookings)

        return bookingData
    }

    async update(id, updateData) {
        const bookings = await this.getAll()

        const index = bookings.findIndex(booking => booking.id === Number(id))

        if (index === -1) {
            return null
        }

        bookings[index] = {
            ...bookings[index],
            ...updateData,
            id: Number(id)
        }

        await this.saveAll(bookings)

        return bookings[index]
    }
}