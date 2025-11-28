export function ok(result, extra = {}) {
    return { ok: true, result, ...extra };
}

export function notFound(entity = "Resource") {
    const e = new Error(`${entity} not found`);
    e.status = 404;
    throw e;
}
