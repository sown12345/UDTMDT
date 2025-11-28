import multer from "multer";
export const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (!/^image\/(png|jpe?g|webp|gif|bmp|tiff?)$/i.test(file.mimetype))
            return cb(new Error("Chỉ hỗ trợ file ảnh"));
        cb(null, true);
    },
});
