const mongoose = require("mongoose");

const carSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String },
  seats: { type: Number, required: true },
  transmission: { type: String },
  fuel: { type: String },
  price: { type: String, required: true },   // ₱3500/day
  description: { type: String },
});

module.exports = mongoose.model("Car", carSchema);
