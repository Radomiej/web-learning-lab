import { useEffect } from 'react';
import { studyDay, useStudyDay } from './useStudyDay.js';
import { useMemo, useRef, useState } from "react";
import { normalizeProject } from "../services/projectFiles.js";
import {
  clearCourseStorage,
  loadProjects,
  saveProjects,
  PROJECT_STORAGE_KEY,
} from "../services/projectStorage.js";
import { trackNumberBases } from "../data/lessonNumbers.js";
import { useLocalStorage } from "./useLocalStorage.js";

export const PROGRESS_STORAGE_KEY = "web-learning-lab.progress.v1";
// The file bundle shape and lesson starters changed after the first course
// release. A new key prevents stale, partially empty bundles from replacing
// the current starter and producing a blank preview.
export const FILES_STORAGE_KEY = PROJECT_STORAGE_KEY;

function findLesson(lessons, lessonId) {
  return lessons.find((lesson) => lesson.id === lessonId) || null;
}

function findTask(lessons, taskId) {
  for (const lesson of lessons) {
    const task = lesson.tasks.find((candidate) => candidate.id === taskId);
    if (task) return task;
  }
  return null;
}

function legacyLessonOrder(track, sequence) {
  if (track === "html") return sequence;
  if (track === "css") return sequence <= 5 ? sequence + 9 : 23;
  if (track === "layout") return sequence + 14;
  if (track === "js") return sequence + 23;
  if (track === "react") return sequence + 31;
  return null;
}

function createTaskAliases(lessons) {
  return new Map(
    lessons.flatMap((lesson) => {
      const base = trackNumberBases[lesson.track];
      const sequence = base ? lesson.order - base : null;
      const legacyOrder = sequence && legacyLessonOrder(lesson.track, sequence);
      if (!legacyOrder) return [];
      return lesson.tasks.map((task) => {
        const suffix = task.id.replace(/^[^-]+-\d+-/, "");
        const legacyId = `${lesson.track}-${String(legacyOrder).padStart(2, "0")}-${suffix}`;
        return legacyId === task.id ? null : [legacyId, task.id];
      }).filter(Boolean);
    }),
  );
}

// Undated legacy progress is retained for the first day after upgrade.
function forToday(value, day) {
  if (value?.day === day) return value;
  return { ...value, day, completedTasks: value?.day ? [] : value?.completedTasks ?? [] };
}

export function useCourseProgress(lessons = []) {
  const firstLesson = lessons[0] || null;
  const initialLesson =
    lessons.find((lesson) => lesson.id === "html-document") || firstLesson;
  const day = useStudyDay();
  const defaultProgress = {
    day,
    selectedTrack: initialLesson?.track || "html",
    selectedLessonId: initialLesson?.id || "",
    completedTasks: [],
  };
  const [storedProgress, saveProgress, resetStoredProgress] =
    useLocalStorage(PROGRESS_STORAGE_KEY, defaultProgress);
  useEffect(() => {
    if (storedProgress && storedProgress.day !== day && storedProgress.completedTasks?.length) {
      saveProgress(current => forToday(current, studyDay()));
    }
  }, [storedProgress, day, saveProgress]);
  function setStoredProgress(update) {
    saveProgress(current => update(forToday(current, studyDay())));
  }
  const [initialProjects] = useState(() => {
    try {
      return loadProjects(window.localStorage, lessons);
    } catch {
      return loadProjects(null, lessons);
    }
  });
  const [storedFiles, setStoredFiles] = useState(initialProjects.projects);
  const filesRef = useRef(storedFiles);
  const [storageWarning, setStorageWarning] = useState(initialProjects.warning);
  function storeProjects(projects) {
    filesRef.current = projects;
    setStoredFiles(projects);
    if (initialProjects.readOnly) return;
    try {
      setStorageWarning(saveProjects(window.localStorage, projects).warning);
    } catch {
      setStorageWarning(
        "Nie udało się zapisać pracy. Zachowaj kopię kodu przed zamknięciem.",
      );
    }
  }

  const progress =
    storedProgress && typeof storedProgress === "object"
      ? forToday(storedProgress, day)
      : defaultProgress;
  const filesByTask =
    storedFiles &&
    typeof storedFiles === "object" &&
    !Array.isArray(storedFiles)
      ? storedFiles
      : {};
  const selectedLesson =
    findLesson(lessons, progress.selectedLessonId) || firstLesson;
  const selectedTrack =
    selectedLesson?.track ||
    progress.selectedTrack ||
    firstLesson?.track ||
    "html";

  const taskIndex = useMemo(
    () =>
      new Map(
        lessons.flatMap((lesson) =>
          lesson.tasks.map((task) => [task.id, task]),
        ),
      ),
    [lessons],
  );
  const taskAliases = useMemo(() => createTaskAliases(lessons), [lessons]);
  const completedTasks = Array.isArray(progress.completedTasks)
    ? Array.from(
        new Set(
          progress.completedTasks
            .map((taskId) => taskAliases.get(taskId) || taskId)
            .filter((taskId) => taskIndex.has(taskId)),
        ),
      )
    : [];

  const selectLesson = (lessonId) => {
    const lesson = findLesson(lessons, lessonId);
    if (!lesson) return;
    setStoredProgress((current) => ({
      ...defaultProgress,
      ...(current && typeof current === "object" ? current : {}),
      selectedTrack: lesson.track,
      selectedLessonId: lesson.id,
    }));
  };

  const selectTrack = (trackId) => {
    const lesson = lessons.find((candidate) => candidate.track === trackId);
    if (!lesson) return;
    selectLesson(lesson.id);
  };

  const updateFiles = (taskId, changes = {}) => {
    const task = taskIndex.get(taskId) || findTask(lessons, taskId);
    if (!task) return;
    const current = filesRef.current;
    const track = lessons.find((lesson) =>
      lesson.tasks.some((candidate) => candidate.id === taskId),
    )?.track;
    const previous =
      current[task.id] || normalizeProject(task.starter, { track });
    const next = changes.files
      ? normalizeProject(changes)
      : normalizeProject({
          ...previous,
          files: { ...previous.files, ...changes },
        });
    storeProjects({ ...current, [task.id]: next });
  };

  const resetTask = (taskId) => {
    const task = taskIndex.get(taskId) || findTask(lessons, taskId);
    if (!task) return;
    const track = lessons.find((lesson) =>
      lesson.tasks.some((candidate) => candidate.id === taskId),
    )?.track;
    storeProjects({
      ...filesRef.current,
      [task.id]: normalizeProject(task.starter, { track }),
    });
  };

  const markTaskComplete = (taskId, complete = true) => {
    if (!taskIndex.has(taskId) || completedTasks.includes(taskId) === complete)
      return;
    setStoredProgress((current) => ({
      ...defaultProgress,
      ...(current && typeof current === "object" ? current : {}),
      completedTasks: complete
        ? [
            ...new Set([
              ...(Array.isArray(current?.completedTasks)
                ? current.completedTasks
                : []),
              taskId,
            ]),
          ]
        : (Array.isArray(current?.completedTasks)
            ? current.completedTasks
            : []
          ).filter((id) => id !== taskId),
    }));
  };

  const hardReset = () => {
    try {
      clearCourseStorage(window.localStorage);
    } catch {}
    filesRef.current = {};
    setStoredFiles({});
    setStorageWarning("");
    resetStoredProgress();
  };

  return {
    day,
    storageWarning,
    selectedTrack,
    selectedLessonId: selectedLesson?.id || "",
    filesByTask,
    completedTasks,
    selectTrack,
    selectLesson,
    updateFiles,
    resetTask,
    markTaskComplete,
    resetScore: () => setStoredProgress(current => ({ ...current, completedTasks: [] })),
    hardReset,
  };
}
