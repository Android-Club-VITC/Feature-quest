import mongoose, { Schema, Document } from "mongoose";

export interface Riddle extends Document {
  name: string;
  description: string;
  points: string[];
  resources: string;
  answer: string;
  solvedBy: mongoose.Types.ObjectId[]; // Teams that solved it
  createdAt: Date;
  updatedAt: Date;
}

const RiddleSchema: Schema = new Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  points: { type: [String], required: true },
  resources: { type: String, required: true },
  answer: { type: String, required: true },
  solvedBy: { type: [Schema.Types.ObjectId], default: [], ref: "Team" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const RiddleModel =
  mongoose.models.Riddle || mongoose.model<Riddle>("Riddle", RiddleSchema);
export default RiddleModel;
