export default function notFound(_req, _res, next) {
    const e = new Error("Route not found");
    e.status = 404;
    next(e);
}
