export const isObjectId = (s) => /^[0-9a-fA-F]{24}$/.test(String(s));

export function normalizePaginate(query) {
    const page = Math.max(1, parseInt(query.page || 1));
    const limit = Math.max(1, Math.min(100, parseInt(query.limit || 10)));
    return { page, limit };
}

export function ensureObjectId(id, field = "id") {
    if (!isObjectId(id)) {
        const e = new Error(`Invalid ${field}`);
        e.status = 400; throw e;
    }
}

export function ensureInEnum(value, enums, field) {
    if (value == null) return;
    if (!enums.includes(value)) {
        const e = new Error(`Invalid ${field}`);
        e.status = 400; throw e;
    }
}
