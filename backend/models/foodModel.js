import mongoose from "mongoose";

const foodSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: [0.01, "Price must be greater than 0"] },
    image: { type: String, required: true },
    category: { type: String, required: true, trim: true }
});

const foodModel = mongoose.models.food || mongoose.model("food", foodSchema);
export default foodModel;
