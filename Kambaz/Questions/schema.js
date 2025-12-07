import mongoose from "mongoose";

const choiceSchema = new mongoose.Schema(
  {
    _id: String,
    text: String,
    isCorrect: Boolean,
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    _id: String,
    quiz: { type: String, ref: "QuizModel" },
    type: {
      type: String,
      enum: ["MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_IN_THE_BLANK"],
      default: "MULTIPLE_CHOICE",
    },
    title: String,
    points: { type: Number, default: 1 },
    questionText: String,
    choices: [choiceSchema],
    correctBoolean: Boolean,
    correctAnswers: [String],
  },
  { collection: "questions" }
);

export default questionSchema;
