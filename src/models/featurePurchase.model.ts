import mongoose, { Schema, Document } from "mongoose";

export interface FeaturePurchase extends Document {
  feature: mongoose.Types.ObjectId; // Reference to Feature
  team: mongoose.Types.ObjectId; // Reference to Team
  purchasePrice: number; // Price paid for the purchase
  purchasedAt: Date;
}

const FeaturePurchaseSchema: Schema = new Schema({
  feature: { type: Schema.Types.ObjectId, ref: "Feature", required: true },
  team: { type: Schema.Types.ObjectId, ref: "Team", required: true },
  purchasePrice: { type: Number, required: true },
  purchasedAt: { type: Date, default: Date.now },
});

// Compound index to prevent duplicate purchases of the same feature by the same team
FeaturePurchaseSchema.index({ feature: 1, team: 1 }, { unique: true });

const FeaturePurchaseModel =
  mongoose.models.FeaturePurchase ||
  mongoose.model<FeaturePurchase>("FeaturePurchase", FeaturePurchaseSchema);
export default FeaturePurchaseModel;
