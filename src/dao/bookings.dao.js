import { BookingModel } from "./models/booking.model.js"

import "./models/service.model.js"

export default class BookingsDAO {

    getAll() {
        return BookingModel.find()
    }

    getById(id) {
        return BookingModel.findById(id).lean();
    }

    getByIdPopulate(id) {
        return BookingModel.findById(id).populate("services.service").lean();
    }

    create(bookingData) {
        return BookingModel.create(bookingData)
    }

    update(id, updateData) {
        return BookingModel.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true
        })
    }
}

// findByIdAndUpadate: Busca un documento por id y lo actualiza
// id: identifica el documento
// updateData: informacion que queres modificar
// {} : configura el comportamiento de la actualizacion

// new: true - Hace que mongoose devuelva el documento actualizado y no el documento antes de actualizarlo (false)
// runValidator: true - Hace que se ejecuten las validacionde schema durante la actualizacion, por defecto al actualizar datos no vuelve a validar.

// populate: normalmente al consultar una reserva obtenesmos los identificadores de los servicion pero cuanto utiliamos populate(services.sevice) mongoose busca los documentos referenciados y remplaza esos identificadores por sus datos.