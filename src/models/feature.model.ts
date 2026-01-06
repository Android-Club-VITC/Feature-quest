import mongoose, { Schema, Document } from "mongoose";

export interface Feature extends Document {
  feature: string;
  type: "advanced" | "normal";
  owningTeam?: mongoose.Types.ObjectId; // Reference to Team
  initialPrice: number;
  biddedPrice?: number; // The price that was actually bid for the feature
  status: "bidding" | "owned" | "not_released" | "available" | "purchased";
  createdAt: Date;
  updatedAt: Date;
}

const FeatureSchema: Schema = new Schema({
  feature: { type: String, required: true },
  type: {
    type: String,
    enum: ["advanced", "normal"],
    required: true,
    default: "advanced",
  },
  owningTeam: { type: Schema.Types.ObjectId, ref: "Team" },
  initialPrice: { type: Number, required: true },
  biddedPrice: { type: Number }, // The price that was actually bid for the feature
  status: {
    type: String,
    enum: ["bidding", "owned", "not_released", "available", "purchased"],
    required: true,
    default: "not_released",
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const FeatureModel =
  mongoose.models.Feature || mongoose.model<Feature>("Feature", FeatureSchema);
export default FeatureModel;
