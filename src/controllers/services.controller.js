import ServiceService from "../services/services.service.js";

const serviceService = new ServiceService();

export const getServices = async (req, res) => {
    try {
        const result = await serviceService.getServices(req.validatedQuery)

        res.status(200).json({
            status: "success",
            ...result
        })

    } catch (error) {
        res.status(error.statusCode ?? 500).json({
            status: "error",
            message: error.message || "Error interno del servidor"
        })
    }
}

export const getServiceById = async (req, res) => {
    const { sid } = req.params;
    try {

        const service = await serviceService.getServiceByID(sid)
        if (!service) {
            return res.status(404).json({
                status: "error",
                message: "El servicio no existe"
            })
        }
        res.status(200).json({
            status: "success",
            payload: service
        })
    } catch (error) {
        res.status(error.statusCode ?? 500).json({
            status: "error",
            message: error.message || "Error interno del servidor"
        })
    }
}

export const createService = async (req, res) => {
    const data = req.body
    try {
        const newService = await serviceService.createService(data)

        const io = req.app.get("io")
        io.emit("servicesUpdated")

        res.status(201).json({
            status: "success",
            payload: newService
        })
    } catch (error) {
        res.status(error.statusCode ?? 500).json({
            status: "error",
            message: error.message || "Error interno del servidor"
        })
    }
}

export const updateService = async (req, res) => {
    const { sid } = req.params
    const updateData = req.body

    try {
        const service = await serviceService.updateService(sid, updateData)

        if (!service) {
            return res.status(404).json({
                status: "error",
                message: "El servicio no existe"
            })
        }

        const io = req.app.get("io")
        io.emit("servicesUpdated")

        res.status(200).json({
            status: "success",
            message: "Servicio actualizado",
            payload: service
        })

    } catch (error) {
        res.status(error.statusCode ?? 500).json({
            status: "error",
            message: error.message || "Error interno del servidor"
        })
    }

}

export const deleteService = async (req, res) => {
    const { sid } = req.params;
    try {

        const services = await serviceService.deleteService(sid)

        if (!services) {
            return res.status(404).json({
                message: "El servicio no existe"
            })
        }

        const io = req.app.get("io")
        io.emit("servicesUpdated")

        res.status(200).json({
            status: "success",
            payload: services
        })

    } catch (error) {
        res.status(error.statusCode ?? 500).json({
            status: "error",
            message: error.message || "Error interno del servidor"
        })
    }
}
