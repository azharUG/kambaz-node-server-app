import EnrollmentsDao from "./dao.js";

export default function EnrollmentsRoutes(app, db) {
  const dao = EnrollmentsDao(db);

  const findEnrollmentsForCurrentUser = async (req, res) => {
    try {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      const enrollments = await dao.findCoursesForUser(currentUser._id);
      res.json(enrollments);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Unable to fetch enrollments" });
    }
  };

  const enrollCurrentUser = async (req, res) => {
    try {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      const { course } = req.body;
      await dao.enrollUserInCourse(currentUser._id, course);
      res.sendStatus(200);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Unable to enroll" });
    }
  };

  const unenrollCurrentUser = async (req, res) => {
    try {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      const { courseId } = req.params;
      await dao.unenrollUserFromCourse(currentUser._id, courseId);
      res.sendStatus(200);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Unable to unenroll" });
    }
  };

  app.get("/api/users/current/enrollments", findEnrollmentsForCurrentUser);
  app.post("/api/users/current/enrollments", enrollCurrentUser);
  app.delete("/api/users/current/enrollments/:courseId", unenrollCurrentUser);
}
