const socket = io(); // io() establece una conexion entre el navegador y el servidor Socket.io

socket.on("servicesUpdated", () => {
    console.log("Los servicios fueron actualizados");
    if (window.location.pathname === "/views/services") {
        updateServices()
    } else if (window.location.pathname === "/views/availability") {
        updateAvailability()
    }
})

const updateServices = async () => {
    try {
        const response = await fetch("/api/services")
        const data = await response.json()
        renderServices(data.payload)
    } catch (error) {
        console.error("Error al actualizar los servicios: ", error)
    }
}

const updateAvailability = async () => {
    try {
        const response = await fetch("/api/services?available=true")
        const data = await response.json()

        renderAvailability(data.payload)
    } catch (error) {
        console.error("Error al actualizar la disponibilidad: ", error)
    }
}

const renderServices = (services) => {
    const container = document.getElementById("services-container");

    container.innerHTML = "";

    services.forEach(service => {
        const article = document.createElement("article");

        article.classList.add("service-card");
        article.dataset.id = service._id;

        const title = document.createElement("h3");
        title.textContent = service.name;

        const description = document.createElement("p");
        description.textContent = service.description;

        const duration = document.createElement("p");
        duration.textContent = `Duración: ${service.duration} minutos`;

        const price = document.createElement("p");
        price.textContent = `Precio: $${service.price}`;

        const category = document.createElement("p");
        category.textContent = `Categoría: ${service.category}`;

        const availability = document.createElement("p");
        availability.textContent = service.available ? "Disponible" : "No disponible";

        article.appendChild(title);
        article.appendChild(description);
        article.appendChild(duration);
        article.appendChild(price);
        article.appendChild(category);
        article.appendChild(availability);

        container.appendChild(article);
    });
};

const renderAvailability = (services) => {
    const container = document.getElementById("availability-container")

    container.innerHTML = "";

    services.forEach(service => {
        const article = document.createElement("article")

        article.classList.add("service-card")
        article.dataset.id = service._id

        const title = document.createElement("h3");
        title.textContent = service.name;

        const description = document.createElement("p");
        description.textContent = service.description;

        const duration = document.createElement("p");
        duration.textContent = `Duración: ${service.duration} minutos`;

        const price = document.createElement("p");
        price.textContent = `Precio: $${service.price}`;

        const category = document.createElement("p");
        category.textContent = `Categoría: ${service.category}`;

        const estado = document.createElement("p");
        estado.textContent = "Estado: Disponible"

        article.appendChild(title);
        article.appendChild(description);
        article.appendChild(duration);
        article.appendChild(price);
        article.appendChild(category);
        article.appendChild(estado);

        container.appendChild(article);
    })
}