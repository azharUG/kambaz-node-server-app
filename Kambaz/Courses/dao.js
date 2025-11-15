import { v4 as uuidv4 } from "uuid";

export default function CoursesDao(db) {
  function findAllCourses() {
    return db.courses;
  }

  function findCoursesForEnrolledUser(userId) {
    const { courses, enrollments } = db;
    const enrolledCourses = courses.filter((course) =>
      enrollments.some(
        (enrollment) =>
          enrollment.user === userId && enrollment.course === course._id
      )
    );
    return enrolledCourses;
  }

  function createCourse(course) {
    const newCourse = { ...course, _id: uuidv4() };
    db.courses.push(newCourse);
    return newCourse;
  }

  function deleteCourse(courseId) {
    const { courses, enrollments } = db;
    const remainingCourses = courses.filter(
      (course) => course._id !== courseId
    );
    db.courses.splice(0, db.courses.length, ...remainingCourses);

    const remainingEnrollments = enrollments.filter(
      (enrollment) => enrollment.course !== courseId
    );
    db.enrollments.splice(0, db.enrollments.length, ...remainingEnrollments);
  }

  function updateCourse(courseId, courseUpdates) {
    const { courses } = db;
    const course = courses.find((course) => course._id === courseId);
    Object.assign(course, courseUpdates);
    return course;
  }

  return {
    findAllCourses,
    findCoursesForEnrolledUser,
    createCourse,
    deleteCourse,
    updateCourse,
  };
}
