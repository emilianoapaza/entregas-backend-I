import ServicesService from "../services/services.service.js"

const servicesService = new ServicesService();

export const getServicesView = async (req, res) => {
    try {
        const result = await servicesService.getServices({});

        const servicesData = result.payload.map(service => service.toObject())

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
        const result = await servicesService.getServices({ available: "true" });

        const servicesData = result.payload.map(service => service.toObject())

        res.render("availability", {
            title: "Servicios disponilbes",
            services: servicesData
        })
    } catch (error) {
        res.status(500).send(error.message)
    }
}