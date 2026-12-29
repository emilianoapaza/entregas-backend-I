import { z } from "zod";

export const objectIdSchema = z.string().regex(
    /^[a-f\d]{24}$/i,
    "El identificador debe tener formato ObjectId (24 caracteres hexadecimales)"
);