/* Talks to the json-server backend. */
const Api = (() => {
  async function request(path, options) {
    const config = Object.assign(
      {
        headers: { "Content-Type": "application/json" },
      },
      options
    );
    const response = await fetch(CONFIG.API_BASE + path, config);
    if (!response.ok) {
      throw new Error(
        "Request to " + path + " failed with HTTP " + response.status
      );
    }
    if (response.status === 204) return null;
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  async function fetchStages() {
    const stages = await request("/stages");
    return stages.slice().sort((a, b) => a.stage - b.stage);
  }

  async function fetchProfiles() {
    const profiles = await request("/profiles");
    return profiles
      .slice()
      .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  }

  function createProfile(profile) {
    return request("/profiles", {
      method: "POST",
      body: JSON.stringify(profile),
    });
  }

  function updateProfile(id, patch) {
    return request("/profiles/" + encodeURIComponent(id), {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  }

  function deleteProfile(id) {
    return request("/profiles/" + encodeURIComponent(id), {
      method: "DELETE",
    });
  }

  return {
    fetchStages,
    fetchProfiles,
    createProfile,
    updateProfile,
    deleteProfile,
  };
})();
