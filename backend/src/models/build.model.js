import mongoose from "mongoose";

const buildPartSchema = new mongoose.Schema(
  {
    slot: { type: String, required: true },
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, default: 1, min: 1 },
  },
  { _id: false }
);

const buildSchema = new mongoose.Schema(
  {
    shareCode: { type: String, required: true, unique: true, index: true },
    parts: [buildPartSchema],
    total: { type: Number, required: true, min: 0 },
    createdByIp: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Build = mongoose.model("Build", buildSchema);
