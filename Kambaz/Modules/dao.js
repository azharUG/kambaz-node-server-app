import { v4 as uuidv4 } from "uuid";

export default function ModulesDao(db) {
  function updateModule(moduleId, moduleUpdates) {
    const { modules } = db;
    const module = modules.find((module) => module._id === moduleId);
    Object.assign(module, moduleUpdates);
    return module;
  }

  function deleteModule(moduleId) {
    const { modules } = db;
    const remainingModules = modules.filter(
      (module) => module._id !== moduleId
    );
    db.modules.splice(0, db.modules.length, ...remainingModules);
  }

  function createModule(module) {
    const newModule = { ...module, _id: uuidv4() };
    db.modules.push(newModule);
    return newModule;
  }

  function findModulesForCourse(courseId) {
    const { modules } = db;
    return modules.filter((module) => module.course === courseId);
  }

  return {
    findModulesForCourse,
    createModule,
    deleteModule,
    updateModule,
  };
}
