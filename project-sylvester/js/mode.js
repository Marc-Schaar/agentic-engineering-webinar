/* Remembers the difficulty mode per profile on this device. */
const Mode = (() => {
  const STANDARD = "standard";
  const EXPERT = "expert";
  const KEY_PREFIX = "sylvester.mode.v1.";

  function storageKey(profileId) {
    return KEY_PREFIX + profileId;
  }

  function get(profileId) {
    try {
      return localStorage.getItem(storageKey(profileId)) === EXPERT
        ? EXPERT
        : STANDARD;
    } catch (error) {
      return STANDARD;
    }
  }

  function set(profileId, mode) {
    try {
      localStorage.setItem(
        storageKey(profileId),
        mode === EXPERT ? EXPERT : STANDARD
      );
    } catch (error) {
      /* Storage may be blocked; the choice still holds for this visit. */
    }
  }

  function label(mode) {
    return mode === EXPERT ? "Experte" : "Standard";
  }

  return { STANDARD, EXPERT, get, set, label };
})();
