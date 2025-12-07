import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    question: String,
    choiceId: String,
    answerText: String,
    isCorrect: Boolean,
    awardedPoints: Number,
  },
  { _id: false }
);

const attemptSchema = new mongoose.Schema(
  {
    _id: String,
    quiz: { type: String, ref: "QuizModel" },
    user: { type: String, ref: "UserModel" },
    attemptNumber: Number,
    answers: [answerSchema],
    score: Number,
    submittedAt: Date,
  },
  { collection: "quizAttempts" }
);

export default attemptSchema;
