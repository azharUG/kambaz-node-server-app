import { v4 as uuidv4 } from "uuid";
import model from "./model.js";

export default function QuestionsDao(db) {
  async function findQuestionsForQuiz(quizId) {
    return model.find({ quiz: quizId });
  }

  async function createQuestion(question) {
    const newQuestion = { ...question, _id: uuidv4() };
    return model.create(newQuestion);
  }

  async function updateQuestion(qid, updates) {
    return model.findOneAndUpdate({ _id: qid }, updates, { new: true });
  }

  async function deleteQuestion(qid) {
    return model.deleteOne({ _id: qid });
  }

  return {
    findQuestionsForQuiz,
    createQuestion,
    updateQuestion,
    deleteQuestion,
  };
}
