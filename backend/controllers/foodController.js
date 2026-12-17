import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import foodModel from "../models/foodModel.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '..', 'uploads');

/**
 * Remove a newly uploaded Multer file when a request fails validation or DB write.
 */
const cleanupUploadedFile = (file) => {
    if (!file || !file.path) return;
    try {
        if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }
    } catch (err) {
        console.warn("Could not clean up uploaded file:", err.message);
    }
};

/**
 * Remove a stored food image filename from the uploads folder.
 */
const deleteImageFile = (filename) => {
    if (!filename || typeof filename !== 'string') return;
    const safeBasename = path.basename(filename);
    const filePath = path.join(uploadsDir, safeBasename);
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    } catch (err) {
        console.warn("Could not delete image file:", err.message);
    }
};

// all food list
const listFood = async (req, res) => {
    try {
        const foods = await foodModel.find({});
        res.status(200).json({ success: true, data: foods });
    } catch (error) {
        console.error("List food error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch food items" });
    }
};

// add food
const addFood = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "Please upload an image" });
        }

        const name = (req.body.name || "").trim();
        const description = (req.body.description || "").trim();
        const category = (req.body.category || "").trim();
        const parsedPrice = Number(req.body.price);

        if (!name || !description || !category) {
            cleanupUploadedFile(req.file);
            return res.status(400).json({
                success: false,
                message: "Name, description, and category are required"
            });
        }

        if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
            cleanupUploadedFile(req.file);
            return res.status(400).json({
                success: false,
                message: "Price must be a valid number greater than 0"
            });
        }

        const food = new foodModel({
            name,
            description,
            price: parsedPrice,
            category,
            image: req.file.filename
        });

        await food.save();
        res.status(201).json({ success: true, message: "Food item added successfully!", data: food });
    } catch (error) {
        cleanupUploadedFile(req.file);
        console.error("Add food error:", error);
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ success: false, message: error.message });
        }
        res.status(500).json({ success: false, message: "Failed to add food item" });
    }
};

// update / edit food
const updateFood = async (req, res) => {
    try {
        const { id, name, description, price, category } = req.body;
        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            cleanupUploadedFile(req.file);
            return res.status(400).json({ success: false, message: "Valid food ID is required" });
        }

        const food = await foodModel.findById(id);
        if (!food) {
            cleanupUploadedFile(req.file);
            return res.status(404).json({ success: false, message: "Food item not found" });
        }

        const updateData = {
            name: name !== undefined ? name.trim() : food.name,
            description: description !== undefined ? description.trim() : food.description,
            price: price !== undefined && price !== "" ? Number(price) : food.price,
            category: category !== undefined ? category.trim() : food.category
        };

        if (!updateData.name || !updateData.description || !updateData.category) {
            cleanupUploadedFile(req.file);
            return res.status(400).json({
                success: false,
                message: "Name, description, and category cannot be empty"
            });
        }

        if (!Number.isFinite(updateData.price) || updateData.price <= 0) {
            cleanupUploadedFile(req.file);
            return res.status(400).json({
                success: false,
                message: "Price must be a valid number greater than 0"
            });
        }

        if (req.file) {
            updateData.image = req.file.filename;
        }

        const updatedFood = await foodModel.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true
        });

        // Remove old image only after DB update succeeds
        if (req.file && food.image && food.image !== req.file.filename) {
            deleteImageFile(food.image);
        }

        res.status(200).json({
            success: true,
            message: "Food item updated successfully!",
            data: updatedFood
        });
    } catch (error) {
        cleanupUploadedFile(req.file);
        console.error("Update food error:", error);
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ success: false, message: error.message });
        }
        res.status(500).json({ success: false, message: "Failed to update food item" });
    }
};

// delete food
const removeFood = async (req, res) => {
    try {
        const { id } = req.body;
        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Valid item ID is required" });
        }

        const deletedFood = await foodModel.findByIdAndDelete(id);
        if (!deletedFood) {
            return res.status(404).json({ success: false, message: "Food item not found" });
        }

        deleteImageFile(deletedFood.image);

        res.status(200).json({ success: true, message: "Food item removed successfully!" });
    } catch (error) {
        console.error("Remove food error:", error);
        if (error.name === "CastError") {
            return res.status(400).json({ success: false, message: "Invalid item ID format" });
        }
        res.status(500).json({ success: false, message: "Failed to remove food item" });
    }
};

// Predict / Recommend food
const predictFood = async (req, res) => {
    try {
        const { mood = 'happy', mealTime = 'dinner', craving = 'all', dietary = 'all' } = req.query;
        const foods = await foodModel.find({});

        let eligible = foods;
        if (dietary === 'veg') {
            eligible = foods.filter(f =>
                !(f.name || '').toLowerCase().includes('chicken') &&
                (f.category || '').toLowerCase() !== 'meat'
            );
        } else if (dietary === 'nonveg') {
            eligible = foods.filter(f => (f.name || '').toLowerCase().includes('chicken'));
        }
        if (eligible.length === 0) eligible = foods;

        res.status(200).json({
            success: true,
            data: eligible.slice(0, 5),
            meta: { mood, mealTime, craving, dietary }
        });
    } catch (error) {
        console.error("Predict food error:", error);
        res.status(500).json({ success: false, message: "Failed to predict food" });
    }
};

export { listFood, addFood, updateFood, removeFood, predictFood };
