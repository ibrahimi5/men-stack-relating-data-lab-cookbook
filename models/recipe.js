import mongoose from "mongoose";
import User from "./user.js";

const recipeSchema = mongoose.Schema({
    name: {type: String, required: true},
    instructions: {type: String },
    owner: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true}
})

const Recipe = mongoose.model("Recipe", recipeSchema);

export default Recipe;