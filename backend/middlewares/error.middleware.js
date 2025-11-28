export default function errorHandler(err, req, res, _next) {
    const status = err.status || 500;
    const payload = {
        message: err.message || "Internal Server Error",
        code: err.code || undefined,
        details: err.details || undefined
    };
    if (process.env.NODE_ENV !== "production") payload.stack = err.stack;
    res.status(status).json(payload);
}