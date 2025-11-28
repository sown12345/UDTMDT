// Bọc hàm async để khỏi phải try/catch lặp lại trong mỗi handler
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Trả JSON thống nhất
export const ok = (res, data = null, meta = null, status = 200) =>
    res.status(status).json(meta ? { data, meta } : data ?? { ok: true });
