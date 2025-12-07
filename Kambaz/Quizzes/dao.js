import { v4 as uuidv4 } from "uuid";
import model from "./model.js";

export default function QuizzesDao(db) {
  async function findQuizzesForCourse(courseId) {
    return model.find({ course: courseId });
  }

  async function findQuizById(qid) {
    return model.findOne({ _id: qid });
  }

  async function createQuiz(quiz) {
    const newQuiz = { ...quiz, _id: uuidv4() };
    return model.create(newQuiz);
  }

  async function updateQuiz(qid, updates) {
    return model.findOneAndUpdate({ _id: qid }, updates, { new: true });
  }

  async function deleteQuiz(qid) {
    return model.deleteOne({ _id: qid });
  }

  async function togglePublish(qid, published) {
    return model.updateOne({ _id: qid }, { $set: { published } });
  }

  return {
    findQuizzesForCourse,
    findQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    togglePublish,
  };
}
