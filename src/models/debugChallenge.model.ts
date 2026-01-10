import mongoose, { Schema, Document } from "mongoose";

export interface DebugChallenge extends Document {
  id: string;
  title: string;
  language: string;
  description: string;
  debugCode: string;
  sampleInput: string;
  sampleOutput: string;
  points: number;
  solvedBy: { team: mongoose.Types.ObjectId; score: number }[]; // Teams that solved it with their scores
  createdAt: Date;
  updatedAt: Date;
}

const DebugChallengeSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  language: { type: String, required: true },
  debugCode: { type: String, required: true },
  sampleInput: { type: String, required: true },
  sampleOutput: { type: String, required: true },
  points: { type: Number, required: true },
  solvedBy: {
    type: [
      {
        team: { type: Schema.Types.ObjectId, ref: "Team" },
        score: { type: Number, required: true },
      },
    ],
    default: [],
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const DebugChallengeModel =
  mongoose.models.DebugChallenge ||
  mongoose.model<DebugChallenge>("DebugChallenge", DebugChallengeSchema);
export default DebugChallengeModel;
