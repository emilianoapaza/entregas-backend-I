import { Router } from "express";

import {
    getServices,
    getServiceById,
    createService,
    updateService,
    deleteService
} from "../controllers/services.controller.js";

import { validate } from "../middlewares/validate.js";
import { serviceParamsSchema, serviceSchema, updateServiceSchema } from "../validations/service.schema.js";
import { serviceQuerySchema } from "../validations/service-query.schema.js"

const router = Router()

router.get("/", validate(serviceQuerySchema, "query"), getServices)
router.get("/:sid", getServiceById)
router.post("/", validate(serviceSchema), createService)
router.put("/:sid", validate(serviceParamsSchema, "params"), validate(updateServiceSchema), updateService)
router.delete("/:sid", deleteService)

export default router