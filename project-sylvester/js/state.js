/* Holds the game state and persists solved stages in localStorage (Epic 1). */
const GameState = (() => {
  let stages = [];
  let solved = new Set();

  function setStages(nextStages) {
    stages = nextStages;
  }

  function getStages() {
    return stages;
  }

  function loadProgress() {
    solved = new Set();
    try {
      const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      parsed
        .filter((value) => Number.isInteger(value))
        .filter((value) => stages.some((stage) => stage.stage === value))
        .forEach((value) => solved.add(value));
    } catch (error) {
      solved = new Set();
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        CONFIG.STORAGE_KEY,
        JSON.stringify(Array.from(solved).sort((a, b) => a - b))
      );
    } catch (error) {
      /* Storage can be unavailable (private mode); the game still runs. */
    }
  }

  function isSolved(stageNumber) {
    return solved.has(stageNumber);
  }

  function isUnlocked(stageNumber) {
    if (isSolved(stageNumber)) return true;
    return stages
      .filter((stage) => stage.stage < stageNumber)
      .every((stage) => isSolved(stage.stage));
  }

  function isReady(stageNumber) {
    return !isSolved(stageNumber) && isUnlocked(stageNumber);
  }

  function markSolved(stageNumber) {
    solved.add(stageNumber);
    saveProgress();
  }

  function reset() {
    solved = new Set();
    saveProgress();
  }

  function solvedCount() {
    return solved.size;
  }

  function isComplete() {
    return stages.length > 0 && stages.every((stage) => isSolved(stage.stage));
  }

  return {
    setStages,
    getStages,
    loadProgress,
    saveProgress,
    isSolved,
    isUnlocked,
    isReady,
    markSolved,
    reset,
    solvedCount,
    isComplete,
  };
})();
