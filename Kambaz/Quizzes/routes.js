import QuizzesDao from "./dao.js";
import QuestionsDao from "../Questions/dao.js";

export default function QuizzesRoutes(app, db) {
  const dao = QuizzesDao(db);

  const findQuizzesForCourse = async (req, res) => {
    try {
      const { cid } = req.params;
      const quizzes = await dao.findQuizzesForCourse(cid);
      // enrich each quiz with questionsCount and total points computed from questions
      const qdao = QuestionsDao(db);
      const enriched = await Promise.all(
        quizzes.map(async (quiz) => {
          const qs = await qdao.findQuestionsForQuiz(quiz._id);
          const questionsCount = qs ? qs.length : 0;
          const points = (qs || []).reduce((s, q) => s + (q.points || 0), 0);
          return {
            ...(quiz.toObject ? quiz.toObject() : quiz),
            questionsCount,
            points,
          };
        })
      );
      res.json(enriched);
    } catch (err) {
      console.error(err);
      res.sendStatus(500);
    }
  };

  const createQuizForCourse = async (req, res) => {
    try {
      const { cid } = req.params;
      const currentUser = req.session?.currentUser;
      if (!currentUser) return res.sendStatus(401);
      // only faculty may create quizzes
      if (currentUser.role !== "FACULTY") return res.sendStatus(403);
      const quiz = { ...req.body, course: cid, createdBy: currentUser._id };
      const newQuiz = await dao.createQuiz(quiz);
      res.status(201).json(newQuiz);
    } catch (err) {
      console.error(err);
      res.sendStatus(500);
    }
  };

  const getQuiz = async (req, res) => {
    try {
      const { qid } = req.params;
      const quiz = await dao.findQuizById(qid);
      res.json(quiz);
    } catch (err) {
      console.error(err);
      res.sendStatus(500);
    }
  };

  const updateQuiz = async (req, res) => {
    try {
      const { qid } = req.params;
      const currentUser = req.session?.currentUser;
      if (!currentUser) return res.sendStatus(401);
      // only faculty may update
      if (currentUser.role !== "FACULTY") return res.sendStatus(403);
      const updates = req.body;
      const updated = await dao.updateQuiz(qid, updates);
      res.json(updated);
    } catch (err) {
      console.error(err);
      res.sendStatus(500);
    }
  };

  const deleteQuiz = async (req, res) => {
    try {
      const { qid } = req.params;
      const currentUser = req.session?.currentUser;
      if (!currentUser) return res.sendStatus(401);
      if (currentUser.role !== "FACULTY") return res.sendStatus(403);
      const status = await dao.deleteQuiz(qid);
      res.json(status);
    } catch (err) {
      console.error(err);
      res.sendStatus(500);
    }
  };

  const publishQuiz = async (req, res) => {
    try {
      const { qid } = req.params;
      const { publish } = req.body;
      const currentUser = req.session?.currentUser;
      if (!currentUser) return res.sendStatus(401);
      if (currentUser.role !== "FACULTY") return res.sendStatus(403);
      const status = await dao.togglePublish(qid, Boolean(publish));
      res.json(status);
    } catch (err) {
      console.error(err);
      res.sendStatus(500);
    }
  };

  app.get("/api/courses/:cid/quizzes", findQuizzesForCourse);
  app.post("/api/courses/:cid/quizzes", createQuizForCourse);
  app.get("/api/quizzes/:qid", getQuiz);
  app.put("/api/quizzes/:qid", updateQuiz);
  app.delete("/api/quizzes/:qid", deleteQuiz);
  app.put("/api/quizzes/:qid/publish", publishQuiz);
}
