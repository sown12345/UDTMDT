import BaseService from "../base.service.js";
import Customer from "../../models/customers.model.js";

class AdminCustomersService extends BaseService {
    constructor() {
        super(Customer, { softDelete: true });
    }

    async list({ q, page = 1, limit = 20, sort = "-createdAt" } = {}) {
        const filter = {};
        if (q) {
            filter.$or = [
                { fullname: { $regex: q, $options: "i" } },
                { email: { $regex: q, $options: "i" } },
                { phone: { $regex: q, $options: "i" } },
            ];
        }
        return super.list({ filter, page, limit, sort, lean: true });
    }

    async updateCustomer(id, payload) {
        if ("password" in payload) delete payload.password; // không đổi mật khẩu ở đây
        return super.update(id, payload);
    }
}

export default new AdminCustomersService();
