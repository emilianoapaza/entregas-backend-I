import ServicesService from "../services/services.service.js"

const servicesService = new ServicesService();

export const getServicesView = async (req, res) => {
    try {
        const services = await servicesService.getServices({});

        const servicesData = services.map(service => service.toObject())

        res.render("services", {
            title: "Nuestros servicios",
            services: servicesData
        })
    } catch (error) {
        res.status(500).send(error.message)
    }
}

export const getAvailabilityView = async (req, res) => {
    try {
        const servcies = await servicesService.getServices({ available: "true" })

        const servicesData = servcies.map(service => service.toObject())

        res.render("availability", {
            title: "Servicios disponilbes",
            services: servicesData
        })
    } catch (error) {
        res.status(500).send(error.message)
    }
}