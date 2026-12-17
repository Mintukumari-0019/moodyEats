import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { addFood, listFood, updateFood, removeFood, predictFood } from '../controllers/foodController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const foodRouter = express.Router();

// Image Storage Engine
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        fs.mkdirSync(uploadsDir, { recursive: true });
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
        cb(null, `${Date.now()}-${safeName}`);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        const err = new Error('Only image files are allowed (PNG, JPG, WEBP, GIF)');
        err.statusCode = 400;
        cb(err, false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
});

const handleImageUpload = (req, res, next) => {
    upload.single('image')(req, res, (err) => {
        if (!err) return next();

        if (err instanceof multer.MulterError) {
            const message = err.code === 'LIMIT_FILE_SIZE'
                ? 'Image file is too large. Maximum allowed size is 5MB.'
                : err.message;
            return res.status(400).json({ success: false, message });
        }

        return res.status(err.statusCode || 400).json({
            success: false,
            message: err.message || 'Image upload failed'
        });
    });
};

foodRouter.get("/list", listFood);
foodRouter.get("/predict", predictFood);
foodRouter.post("/add", handleImageUpload, addFood);
foodRouter.post("/update", handleImageUpload, updateFood);
foodRouter.post("/remove", removeFood);

export default foodRouter;
