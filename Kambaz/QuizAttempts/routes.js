import QuizAttemptsDao from "./dao.js";
import QuestionsDao from "../Questions/dao.js";
import QuizzesDao from "../Quizzes/dao.js";

export default function QuizAttemptsRoutes(app, db) {
  const dao = QuizAttemptsDao(db);
  const qdao = QuestionsDao(db);

  // submit an attempt for current user
  const submitAttempt = async (req, res) => {
    try {
      const currentUser = req.session?.currentUser;
      if (!currentUser) return res.sendStatus(401);
      const { qid } = req.params;
      const { answers } = req.body; // [{ question, choiceId, answerText }]

      // ensure quiz is published before allowing students to submit
      const quizzesDao = QuizzesDao(db);
      const quiz = await quizzesDao.findQuizById(qid);
      if (!quiz) return res.sendStatus(404);
      if (!quiz.published && currentUser.role !== "FACULTY")
        return res.sendStatus(403);

      // load questions to grade
      const questions = await qdao.findQuestionsForQuiz(qid);
      // simple grading logic
      let totalScore = 0;
      const gradedAnswers = (answers || []).map((a) => {
        const question = questions.find((q) => q._id === a.question);
        let isCorrect = false;
        let awarded = 0;
        if (question) {
          if (question.type === "MULTIPLE_CHOICE") {
            isCorrect = question.choices?.some(
              (c) => c._id === a.choiceId && c.isCorrect
            );
            awarded = isCorrect ? question.points || 0 : 0;
          } else if (question.type === "TRUE_FALSE") {
            isCorrect =
              Boolean(a.answerText) === Boolean(question.correctBoolean);
            awarded = isCorrect ? question.points || 0 : 0;
          } else if (question.type === "FILL_IN_THE_BLANK") {
            const given = (a.answerText || "").toLowerCase().trim();
            isCorrect = (question.correctAnswers || []).some(
              (ans) => ans.toLowerCase().trim() === given
            );
            awarded = isCorrect ? question.points || 0 : 0;
          }
        }
        totalScore += awarded;
        return { ...a, isCorrect, awardedPoints: awarded };
      });

      // compute attempt number
      const prev = await dao.findAttemptsForUserAndQuiz(currentUser._id, qid);
      const attemptNumber = (prev && prev.length ? prev.length : 0) + 1;

      const attempt = {
        quiz: qid,
        user: currentUser._id,
        attemptNumber,
        answers: gradedAnswers,
        score: totalScore,
      };

      const saved = await dao.createAttempt(attempt);
      res.status(201).json(saved);
    } catch (err) {
      console.error(err);
      res.sendStatus(500);
    }
  };

  const getLastAttempt = async (req, res) => {
    try {
      const currentUser = req.session?.currentUser;
      if (!currentUser) return res.sendStatus(401);
      const { qid } = req.params;
      const last = await dao.findLastAttemptForUserAndQuiz(
        currentUser._id,
        qid
      );
      res.json(last);
    } catch (err) {
      console.error(err);
      res.sendStatus(500);
    }
  };

  app.post("/api/quizzes/:qid/attempts", submitAttempt);
  app.get("/api/quizzes/:qid/attempts/last", getLastAttempt);
}
