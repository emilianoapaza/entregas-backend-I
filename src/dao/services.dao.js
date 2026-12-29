import { ServiceModel } from "./models/service.model.js";

export default class ServicesDAO {
    getAll(filters = {}, options = {}) {
        const { skip = 0, limit = 10, sort = { _id: 1 } } = options
        return ServiceModel.find(filters).sort(sort).skip(skip).limit(limit)
    }

    countDocuments(filters = {}) {
        return ServiceModel.countDocuments(filters)
    }

    getById(id) {
        return ServiceModel.findById(id)
    }

    create(serviceData) {
        return ServiceModel.create(serviceData)
    }

    update(id, updateData) {
        return ServiceModel.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true
        })
    }

    delete(id) {
        return ServiceModel.findByIdAndDelete(id)
    }
}