import mongoose from "mongoose";

const itemSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    phoneno: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    image: {
      type: String,
    },
    itemType: {
      type: String,
      enum: ["lost", "found"],
      default: "found",
      required: true,
    },
    category: {
      type: String,
      default: "Other",
      required: true,
    },
    location: {
      type: String,
      default: "Unknown",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      // Optional for backward compatibility with pre-existing posts
    },
  },
  {
    timestamps: true,
  }
);

// Compound text index for optimized database text searches
itemSchema.index({
  title: "text",
  description: "text",
  location: "text",
  category: "text",
});

// Single indexes for fast filtering
itemSchema.index({ itemType: 1 });
itemSchema.index({ category: 1 });
itemSchema.index({ location: 1 });

export const Item = mongoose.model("itemSchema", itemSchema);
