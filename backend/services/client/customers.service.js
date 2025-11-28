import BaseService from "../base.service.js";
import Customer from "../../models/customers.model.js";
import argon2 from "argon2";

class ClientCustomersService extends BaseService {
    constructor() {
        super(Customer, { softDelete: true });
    }

    async update(id, payload) {
        // cho phép đổi mật khẩu nếu có oldPassword + newPassword
        if (payload.oldPassword && payload.newPassword) {
            const user = await Customer.findById(id);
            if (!user || user.deleted) throw new Error("Not found");
            const ok = await argon2.verify(user.password, payload.oldPassword);
            if (!ok) throw new Error("Mật khẩu cũ không đúng");
            user.password = await argon2.hash(payload.newPassword);
            if (payload.fullname) user.fullname = payload.fullname;
            if (payload.phone) user.phone = payload.phone;
            await user.save();
            const obj = user.toObject();
            delete obj.password;
            return obj;
        }
        // các trường public
        delete payload.password;
        delete payload.email; // không cho đổi email ở đây
        return super.update(id, payload);
    }
}

export default new ClientCustomersService();
