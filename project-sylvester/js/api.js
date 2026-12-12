/* Talks to the json-server backend. */
const Api = (() => {
  async function fetchStages() {
    const response = await fetch(CONFIG.API_BASE + "/stages");
    if (!response.ok) {
      throw new Error("Stages request failed with HTTP " + response.status);
    }

    const stages = await response.json();
    return stages.slice().sort((a, b) => a.stage - b.stage);
  }

  return { fetchStages };
})();
