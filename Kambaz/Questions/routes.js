import QuestionsDao from "./dao.js";

export default function QuestionsRoutes(app, db) {
  const dao = QuestionsDao(db);

  const findQuestionsForQuiz = async (req, res) => {
    try {
      const { qid } = req.params;
      const questions = await dao.findQuestionsForQuiz(qid);
      res.json(questions);
    } catch (err) {
      console.error(err);
      res.sendStatus(500);
    }
  };

  const createQuestionForQuiz = async (req, res) => {
    try {
      const currentUser = req.session?.currentUser;
      if (!currentUser) return res.sendStatus(401);
      if (currentUser.role !== "FACULTY") return res.sendStatus(403);
      const { qid } = req.params; // qid here is quiz id
      const question = { ...req.body, quiz: qid };
      const newQuestion = await dao.createQuestion(question);
      res.status(201).json(newQuestion);
    } catch (err) {
      console.error(err);
      res.sendStatus(500);
    }
  };

  const updateQuestion = async (req, res) => {
    try {
      const currentUser = req.session?.currentUser;
      if (!currentUser) return res.sendStatus(401);
      if (currentUser.role !== "FACULTY") return res.sendStatus(403);
      const { questionId } = req.params;
      const updates = req.body;
      const updated = await dao.updateQuestion(questionId, updates);
      res.json(updated);
    } catch (err) {
      console.error(err);
      res.sendStatus(500);
    }
  };

  const deleteQuestion = async (req, res) => {
    try {
      const currentUser = req.session?.currentUser;
      if (!currentUser) return res.sendStatus(401);
      if (currentUser.role !== "FACULTY") return res.sendStatus(403);
      const { questionId } = req.params;
      const status = await dao.deleteQuestion(questionId);
      res.json(status);
    } catch (err) {
      console.error(err);
      res.sendStatus(500);
    }
  };

  app.get("/api/quizzes/:qid/questions", findQuestionsForQuiz);
  app.post("/api/quizzes/:qid/questions", createQuestionForQuiz);
  app.put("/api/questions/:questionId", updateQuestion);
  app.delete("/api/questions/:questionId", deleteQuestion);
}
