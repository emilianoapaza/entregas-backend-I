import ServiceService from "../services/services.service.js";

const serviceService = new ServiceService();

export const getServices = async (req, res) => {
    try {
        const services = await serviceService.getServices(req.query)

        res.status(200).json({
            status: "success",
            payload: services
        })

    } catch (error) {
        res.status(400).json({
            status: "error",
            message: error.message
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
    }
    catch (error) {
        res.status(400).json({
            status: "error",
            message: error.message
        });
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
        res.status(400).json({
            status: "error",
            message: error.message
        })
    }
}

export const updateService = async (req, res) => {
    const { sid } = req.params
    const updateData = req.body

    if (!updateData || Object.keys(updateData).length === 0) {
        return res.status(400).json({
            status: "error",
            message: "Debes ingresar datos para actualizar"
        })
    }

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
            status: "Servicio actualizado",
            payload: service
        })

    } catch (error) {
        res.status(400).json({
            status: "error",
            message: error.message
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
        res.status(400).json({
            status: "error",
            payload: error.message
        })
    }
}
