const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
const MAX_FILES = 10; // tuỳ bạn

export default function validateUploadImage(req, _res, next) {
    const files = req.files || (req.file ? [req.file] : []);
    if (!files.length) return next();
    if (files.length > MAX_FILES) { const e = new Error("Too many files"); e.status = 400; return next(e); }
    for (const f of files) {
        if (!ALLOWED.includes(f.mimetype)) { const e = new Error("Unsupported file type"); e.status = 400; return next(e); }
    }
    next();
}


