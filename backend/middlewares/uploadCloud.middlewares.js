import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";

const upload = multer(); // nhận buffer từ FE

export function uploadSingle(field = "file") {
    return [
        upload.single(field),
        async (req, _res, next) => {
            if (!req.file) return next();
            try {
                const result = await new Promise((resolve, reject) => {
                    const s = cloudinary.uploader.upload_stream({ resource_type: "image" }, (err, res) => {
                        if (err) reject(err); else resolve(res);
                    });
                    streamifier.createReadStream(req.file.buffer).pipe(s);
                });
                // Đưa thông tin file vào req.body để service xử lý
                req.body = {
                    ...req.body,
                    filename: req.file.originalname,
                    path: result.secure_url,
                    type: result.resource_type || "image",
                    public_id: result.public_id
                };
                next();
            } catch (e) { next(e); }
        }
    ];
}

export function uploadArray(field = "files", max = 10) {
    return [
        upload.array(field, max),
        async (req, _res, next) => {
            if (!req.files?.length) return next();
            try {
                const uploads = await Promise.all(req.files.map(f => new Promise((resolve, reject) => {
                    const s = cloudinary.uploader.upload_stream({ resource_type: "image" }, (err, res) => {
                        if (err) reject(err); else resolve({ filename: f.originalname, path: res.secure_url, type: res.resource_type || "image", public_id: res.public_id });
                    });
                    streamifier.createReadStream(f.buffer).pipe(s);
                })));
                req.body = { ...req.body, uploads };
                next();
            } catch (e) { next(e); }
        }
    ];
}
