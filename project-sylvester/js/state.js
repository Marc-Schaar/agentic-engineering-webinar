/* Holds the game state; progress lives per profile in the backend (Epic 3). */
const GameState = (() => {
  let stages = [];
  let profile = null;
  let solved = new Set();

  function setStages(nextStages) {
    stages = nextStages;
  }

  function getStages() {
    return stages;
  }

  function setProfile(nextProfile) {
    profile = nextProfile;
    solved = new Set(
      Array.isArray(nextProfile.solvedStages) ? nextProfile.solvedStages : []
    );
  }

  function getProfile() {
    return profile;
  }

  function solvedList() {
    return Array.from(solved).sort((a, b) => a - b);
  }

  async function persistSolved() {
    const solvedStages = solvedList();
    await Api.updateProfile(profile.id, { solvedStages });
    profile.solvedStages = solvedStages;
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

  async function markSolved(stageNumber) {
    if (!profile) {
      throw new Error("Cannot save progress without an active profile");
    }
    if (solved.has(stageNumber)) return;

    solved.add(stageNumber);
    try {
      await persistSolved();
    } catch (error) {
      solved.delete(stageNumber);
      throw error;
    }
  }

  async function reset() {
    if (!profile) return;
    const previous = new Set(solved);
    solved = new Set();
    try {
      await persistSolved();
    } catch (error) {
      solved = previous;
      throw error;
    }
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
    setProfile,
    getProfile,
    isSolved,
    isUnlocked,
    isReady,
    markSolved,
    reset,
    solvedCount,
    isComplete,
  };
})();
