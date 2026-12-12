/* Decides whether the battery may be fired today (COUNTDOWN_ENABLED). */
const Schedule = (() => {
  function isSylvesterDay(date) {
    const month = date.getMonth();
    const day = date.getDate();
    return (month === 11 && day === 31) || (month === 0 && day === 1);
  }

  function isPlayable(date) {
    if (!CONFIG.COUNTDOWN_ENABLED) return true;
    return isSylvesterDay(date || new Date());
  }

  function lockMessage() {
    return (
      "Zu früh dran — das Sylvester-Feuerwerk startet erst am 31.12./1.1.!"
    );
  }

  return { isPlayable, isSylvesterDay, lockMessage };
})();
