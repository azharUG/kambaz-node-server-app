import { v4 as uuidv4 } from "uuid";

export default function EnrollmentsDao(db) {
  function enrollUserInCourse(userId, courseId) {
    const { enrollments } = db;
    enrollments.push({ _id: uuidv4(), user: userId, course: courseId });
  }
  function unenrollUserFromCourse(userId, courseId) {
    const { enrollments } = db;
    const remaining = enrollments.filter(
      (e) => !(e.user === userId && e.course === courseId)
    );
    db.enrollments.splice(0, db.enrollments.length, ...remaining);
  }

  function findEnrollmentsForUser(userId) {
    const { enrollments } = db;
    return enrollments.filter((e) => e.user === userId);
  }
  return { enrollUserInCourse, unenrollUserFromCourse, findEnrollmentsForUser };
}
