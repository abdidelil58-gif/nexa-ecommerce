
import mongoose from "mongoose";

const stockMovementSchema = new mongoose.Schema(
  {
    productId: {
      type: Number,
      required: true,
      index: true
    },
    productName: {
      type: String,
      required: true,
      trim: true
    },
    action: {
      type: String,
      enum: ["added", "removed"],
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    previousStock: {
      type: Number,
      required: true,
      min: 0
    },
    newStock: {
      type: Number,
      required: true,
      min: 0
    },
    adjustedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null
    },
    adminName: {
      type: String,
      default: "Administrator"
    }
  },
  {
    timestamps: true
  }
);

const StockMovement = mongoose.model(
  "StockMovement",
  stockMovementSchema
);

export default StockMovement;
