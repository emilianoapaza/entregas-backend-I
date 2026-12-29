import { z } from "zod";

export const serviceQuerySchema = z.object({
    category: z.string().min(1).optional(),

    available: z.enum(["true", "false"]).optional(),

    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(10),

    sortBy: z.enum(["price", "duration"]).optional(),

    order: z.enum(["asc", "desc"]).optional()
}).strict().refine(
    data => data.order === undefined || data.sortBy !== undefined,
    {
        message: "Debe especificar un campo para ordenar",
        path: ["sort"]
    }

)