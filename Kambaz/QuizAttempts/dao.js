import { v4 as uuidv4 } from "uuid";
import model from "./model.js";

export default function QuizAttemptsDao(db) {
  async function createAttempt(attempt) {
    const newAttempt = { ...attempt, _id: uuidv4(), submittedAt: new Date() };
    return model.create(newAttempt);
  }

  async function findAttemptsForUserAndQuiz(userId, quizId) {
    return model
      .find({ user: userId, quiz: quizId })
      .sort({ attemptNumber: -1 });
  }

  async function findLastAttemptForUserAndQuiz(userId, quizId) {
    return model
      .findOne({ user: userId, quiz: quizId })
      .sort({ attemptNumber: -1 });
  }

  return {
    createAttempt,
    findAttemptsForUserAndQuiz,
    findLastAttemptForUserAndQuiz,
  };
}
