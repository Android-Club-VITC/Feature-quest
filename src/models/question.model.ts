import mongoose, { Schema, Document } from "mongoose";

export interface Question extends Document {
  title: string;
  description: string;
  points: number;
  category: string;
  flag: string; // The correct answer
  solvedBy: mongoose.Types.ObjectId[]; // Teams that solved it
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema: Schema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  points: { type: Number, required: true },
  category: { type: String, required: true },
  flag: { type: String, required: true },
  solvedBy: { type: [Schema.Types.ObjectId], default: [], ref: "Team" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const QuestionModel =
  mongoose.models.Question ||
  mongoose.model<Question>("Question", QuestionSchema);
export default QuestionModel;
