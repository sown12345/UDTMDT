export function ok(result, extra = {}) {
    return { ok: true, result, ...extra };
}

export function notFound(entity = "Resource") {
    const e = new Error(`${entity} not found`);
    e.status = 404;
    throw e;
}

export function calcLinePrice(product, variant, quantity) {
    const base = Number(product?.price || 0);
    const extra = Number(variant?.priceDiff ?? variant?.price ?? 0);
    const unit = base + extra;
    return { unit, amount: unit * Number(quantity || 0) };
}
