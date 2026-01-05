import mongoose, { Schema, Document } from "mongoose";

export interface Feature extends Document {
  feature: string;
  owningTeam?: mongoose.Types.ObjectId; // Reference to Team
  pointsRequired: number;
  status: "bidding" | "owned" | "not_released";
  createdAt: Date;
  updatedAt: Date;
}

const FeatureSchema: Schema = new Schema({
  feature: { type: String, required: true },
  owningTeam: { type: Schema.Types.ObjectId, ref: "Team" },
  pointsRequired: { type: Number, required: true },
  status: {
    type: String,
    enum: ["bidding", "owned", "not_released"],
    required: true,
    default: "not_released",
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const FeatureModel =
  mongoose.models.Feature || mongoose.model<Feature>("Feature", FeatureSchema);
export default FeatureModel;
