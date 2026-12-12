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

  function solvedList(solvedSet) {
    return Array.from(solvedSet).sort((a, b) => a - b);
  }

  // Writes progress for a captured profile. The active profile may change
  // while the request is in flight, so never read the module state after an
  // await here.
  async function persistSolved(targetProfile, solvedSet) {
    const solvedStages = solvedList(solvedSet);
    await Api.updateProfile(targetProfile.id, { solvedStages });
    targetProfile.solvedStages = solvedStages;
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
    const target = profile;
    const solvedSet = solved;
    if (!target) {
      throw new Error("Cannot save progress without an active profile");
    }
    if (solvedSet.has(stageNumber)) return;

    solvedSet.add(stageNumber);
    try {
      await persistSolved(target, solvedSet);
    } catch (error) {
      solvedSet.delete(stageNumber);
      throw error;
    }
  }

  async function reset() {
    const target = profile;
    const solvedSet = solved;
    if (!target) return;
    const previous = new Set(solvedSet);
    solvedSet.clear();
    try {
      await persistSolved(target, solvedSet);
    } catch (error) {
      previous.forEach((stageNumber) => solvedSet.add(stageNumber));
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
