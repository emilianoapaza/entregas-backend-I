import { z } from "zod";
import { objectIdSchema } from "./object-id.schema.js";

export const serviceParamsSchema = z.object({
    sid: objectIdSchema
}).strict();

export const serviceSchema = z.object({
    name: z.string().min(3).max(50),
    description: z.string().min(5).max(300),
    duration: z.number().int().positive(),
    price: z.number().nonnegative(),
    category: z.string().min(1),
    available: z.boolean()
}).strict()

export const updateServiceSchema = serviceSchema
    .partial()
    .strict()
    .refine(
        data => Object.keys(data).length > 0,
        { message: "Debe enviar al menos un campo para actualizar" }
    );