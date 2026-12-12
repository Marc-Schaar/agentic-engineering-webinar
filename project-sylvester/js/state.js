/* Holds the game state; progress lives per profile and per mode in the backend. */
const GameState = (() => {
  const STANDARD = "standard";
  const EXPERT = "expert";

  let stages = [];
  let profile = null;
  let mode = STANDARD;
  let solved = new Set();
  // One variant per stage and mode, stable for this page load.
  let picks = { standard: new Map(), expert: new Map() };

  function normalizeVariants(stage) {
    if (Array.isArray(stage.variants) && stage.variants.length > 0) {
      return stage.variants.map((variant) =>
        Object.assign({ difficulty: STANDARD }, variant)
      );
    }
    // Legacy stages carry their task fields directly; treat them as one
    // standard variant so old data keeps working.
    const fallback = {};
    [
      "question",
      "options",
      "correctIndex",
      "answers",
      "placeholder",
      "sequence",
      "timeLimitMs",
      "pairs",
      "instruction",
      "fuseDurationMs",
      "targetAtMs",
      "windowMs",
      "reward",
    ].forEach((key) => {
      if (stage[key] !== undefined) fallback[key] = stage[key];
    });
    fallback.difficulty = STANDARD;
    return [fallback];
  }

  function setStages(nextStages) {
    stages = nextStages.map((stage) =>
      Object.assign({}, stage, { variants: normalizeVariants(stage) })
    );
    picks = { standard: new Map(), expert: new Map() };
  }

  function getStages() {
    return stages;
  }

  function normalizeProgress(raw) {
    const legacy = Array.isArray(raw.solvedStages) ? raw.solvedStages.slice() : [];
    const progress = raw.progress || {};
    return {
      standard: Array.isArray(progress.standard)
        ? progress.standard.slice()
        : legacy,
      expert: Array.isArray(progress.expert) ? progress.expert.slice() : [],
    };
  }

  function setMode(nextMode) {
    mode = nextMode === EXPERT ? EXPERT : STANDARD;
    solved = profile ? new Set(profile.progress[mode] || []) : new Set();
  }

  function getMode() {
    return mode;
  }

  function setProfile(nextProfile) {
    profile = nextProfile;
    profile.progress = normalizeProgress(nextProfile);
    solved = new Set(profile.progress[mode] || []);
  }

  function getProfile() {
    return profile;
  }

  // Profile cards show both modes, so this works without an active profile.
  function progressCounts(target) {
    const progress = target.progress
      ? target.progress
      : normalizeProgress(target);
    return {
      standard: Array.isArray(progress.standard) ? progress.standard.length : 0,
      expert: Array.isArray(progress.expert) ? progress.expert.length : 0,
    };
  }

  function pickVariant(stage) {
    const map = picks[mode];
    if (map.has(stage.stage)) return map.get(stage.stage);

    const matching = stage.variants.filter(
      (variant) => variant.difficulty === mode
    );
    const pool = matching.length > 0 ? matching : stage.variants;
    const variant = pool[Math.floor(Math.random() * pool.length)];
    map.set(stage.stage, variant);
    return variant;
  }

  // The stage with the variant chosen for the current mode merged in.
  function getStage(stageNumber) {
    const stage = stages.find((entry) => entry.stage === stageNumber);
    if (!stage) return null;
    return Object.assign({}, stage, pickVariant(stage), {
      stage: stage.stage,
      type: stage.type,
      fuseLabel: stage.fuseLabel,
    });
  }

  function solvedList(solvedSet) {
    return Array.from(solvedSet).sort((a, b) => a - b);
  }

  // Writes progress for a captured profile and mode. The active profile or
  // mode may change while the request is in flight, so never read the module
  // state after an await here.
  async function persistProgress(targetProfile, targetMode, solvedSet) {
    const progress = {
      standard: (targetProfile.progress.standard || []).slice(),
      expert: (targetProfile.progress.expert || []).slice(),
    };
    progress[targetMode] = solvedList(solvedSet);
    await Api.updateProfile(targetProfile.id, { progress: progress });
    targetProfile.progress[targetMode] = progress[targetMode];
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
    const targetMode = mode;
    const solvedSet = solved;
    if (!target) {
      throw new Error("Cannot save progress without an active profile");
    }
    if (solvedSet.has(stageNumber)) return;

    solvedSet.add(stageNumber);
    try {
      await persistProgress(target, targetMode, solvedSet);
    } catch (error) {
      solvedSet.delete(stageNumber);
      throw error;
    }
  }

  async function reset() {
    const target = profile;
    const targetMode = mode;
    const solvedSet = solved;
    if (!target) return;
    const previous = new Set(solvedSet);
    solvedSet.clear();
    try {
      await persistProgress(target, targetMode, solvedSet);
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
    STANDARD,
    EXPERT,
    setStages,
    getStages,
    setMode,
    getMode,
    setProfile,
    getProfile,
    progressCounts,
    getStage,
    isSolved,
    isUnlocked,
    isReady,
    markSolved,
    reset,
    solvedCount,
    isComplete,
  };
})();
