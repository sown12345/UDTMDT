export const authorize = (requiredPerms = []) => {
    return (req, res, next) => {
        const user = req.user || {};

        // BYPASS: nếu roleName === "admin" thì bỏ qua kiểm tra quyền chi tiết
        if (user.roleName === "admin") return next();

        // kiểm tra quyền thường
        const userPerms = new Set(user.permissions || []);
        const ok = requiredPerms.every((p) => userPerms.has(p));
        if (!ok) {
            return res.status(403).json({ message: "Forbidden: insufficient permissions" });
        }
        next();
    };

};

export default authorize;