import { hasAny } from "../constants/perms.js";
export default function requirePerm(...required) {
    return function (req, _res, next) {
        const userPerms = req.user?.permissions || [];
        if (hasAny(userPerms, required)) return next();
        const e = new Error("Forbidden");
        e.status = 403;
        next(e);
    };
}