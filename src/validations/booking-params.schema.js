import { z } from "zod";
import { objectIdSchema } from "./object-id.schema.js";

export const bookingParamsSchema = z.object({
    bid: objectIdSchema
}).strict()

export const bookingServiceParamsSchema = z.object({
    bid: objectIdSchema,
    sid: objectIdSchema
})