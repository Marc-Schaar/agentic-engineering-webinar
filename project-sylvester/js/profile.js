/* Profile picker: cards, creation dialog and deletion. */
const Profile = (() => {
  const screen = document.getElementById("profile-screen");
  const list = document.getElementById("profile-list");
  const newButton = document.getElementById("new-profile-button");
  const status = document.getElementById("profile-status");
  const dialog = document.getElementById("profile-dialog");
  const form = document.getElementById("profile-form");
  const nameInput = document.getElementById("profile-name");
  const avatarPicker = document.getElementById("avatar-options");
  const error = document.getElementById("profile-error");
  const closeButton = document.getElementById("close-profile-dialog");
  const submitButton = document.getElementById("profile-submit");

  let profiles = [];
  let activeId = null;
  let handlers = {};

  function setStatus(message, kind) {
    status.textContent = message;
    status.className = "profiles__status";
    if (kind) status.classList.add("profiles__status--" + kind);
  }

  function setError(message) {
    error.textContent = message;
  }

  function clearError() {
    error.textContent = "";
    nameInput.removeAttribute("aria-invalid");
  }

  function buildAvatarPicker() {
    avatarPicker.innerHTML = "";
    CONFIG.AVATARS.forEach((avatar, index) => {
      const label = document.createElement("label");
      label.className = "avatar-option";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = "avatar";
      input.value = avatar;
      input.className = "avatar-option__input";
      input.checked = index === 0;

      const visual = document.createElement("span");
      visual.className = "avatar-option__visual";
      visual.textContent = avatar;
      visual.setAttribute("aria-hidden", "true");

      label.append(input, visual);
      avatarPicker.appendChild(label);
    });
  }

  function selectedAvatar() {
    const checked = form.querySelector('input[name="avatar"]:checked');
    return checked ? checked.value : CONFIG.AVATARS[0];
  }

  function renderCard(profile) {
    const item = document.createElement("li");
    item.className = "profile-card";
    if (profile.id === activeId) item.classList.add("profile-card--active");

    const select = document.createElement("button");
    select.type = "button";
    select.className = "profile-card__select";
    const counts = GameState.progressCounts(profile);
    select.setAttribute(
      "aria-label",
      profile.name +
        ", Standard " +
        counts.standard +
        " von 12 Stufen, Experte " +
        counts.expert +
        " von 12 Stufen"
    );
    if (profile.id === activeId) select.setAttribute("aria-current", "true");

    const avatar = document.createElement("span");
    avatar.className = "profile-card__avatar";
    avatar.textContent = profile.avatar || "🎆";
    avatar.setAttribute("aria-hidden", "true");

    const nameRow = document.createElement("span");
    nameRow.className = "profile-card__name-row";

    const name = document.createElement("span");
    name.className = "profile-card__name";
    name.textContent = profile.name;
    nameRow.appendChild(name);

    if (profile.id === activeId) {
      const badge = document.createElement("span");
      badge.className = "profile-card__active";
      badge.textContent = "Aktiv";
      nameRow.appendChild(badge);
    }

    const progress = document.createElement("span");
    progress.className = "profile-card__progress";
    progress.textContent =
      "Standard " +
      counts.standard +
      "/12 · Experte " +
      counts.expert +
      "/12";

    select.append(avatar, nameRow, progress);
    select.addEventListener("click", () => handlers.onEnter(profile));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "icon-button profile-card__delete";
    remove.textContent = "×";
    remove.title = "Profil löschen";
    remove.setAttribute("aria-label", "Profil " + profile.name + " löschen");
    remove.addEventListener("click", () => handleDelete(profile));

    item.append(select, remove);
    return item;
  }

  function render() {
    list.innerHTML = "";

    if (profiles.length === 0) {
      const empty = document.createElement("li");
      empty.className = "profile-empty";
      empty.textContent =
        "Noch keine Profile — legt das erste an und zündet die Batterie gemeinsam.";
      list.appendChild(empty);
    } else {
      profiles.forEach((profile) => list.appendChild(renderCard(profile)));
    }
  }

  async function handleDelete(profile) {
    const confirmed = window.confirm(
      'Profil „' +
        profile.name +
        '" wirklich löschen? Sein Fortschritt geht verloren.'
    );
    if (!confirmed) return;

    try {
      await Api.deleteProfile(profile.id);
      profiles = profiles.filter((entry) => entry.id !== profile.id);
      if (profile.id === activeId) activeId = null;
      render();
      setStatus("Profil gelöscht.", "success");
      handlers.onDeleted(profile);
    } catch (requestError) {
      setStatus(
        "Profil konnte nicht gelöscht werden — läuft der Datenserver?",
        "error"
      );
    }
  }

  async function handleCreate(event) {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (name.length < 2 || name.length > 12) {
      nameInput.setAttribute("aria-invalid", "true");
      setError("Der Name muss 2 bis 12 Zeichen lang sein.");
      nameInput.focus();
      return;
    }

    clearError();
    submitButton.disabled = true;

    try {
      const created = await Api.createProfile({
        name,
        avatar: selectedAvatar(),
        progress: { standard: [], expert: [] },
        createdAt: new Date().toISOString(),
      });
      profiles.push(created);
      form.reset();
      buildAvatarPicker();
      dialog.close();
      render();
      handlers.onEnter(created);
    } catch (requestError) {
      setError(
        "Profil konnte nicht gespeichert werden — läuft der Datenserver?"
      );
    } finally {
      submitButton.disabled = false;
    }
  }

  function openDialog() {
    clearError();
    buildAvatarPicker();
    dialog.showModal();
    nameInput.focus();
  }

  function init(callbacks) {
    handlers = callbacks || {};
    buildAvatarPicker();
    render();

    newButton.addEventListener("click", openDialog);
    closeButton.addEventListener("click", () => dialog.close());
    form.addEventListener("submit", handleCreate);
    nameInput.addEventListener("input", clearError);
    dialog.addEventListener("close", clearError);
  }

  function setProfiles(nextProfiles) {
    profiles = nextProfiles.slice();
    render();
  }

  function setActive(id) {
    activeId = id;
    render();
  }

  function show() {
    screen.hidden = false;
    setStatus("");
  }

  function hide() {
    screen.hidden = true;
  }

  return { init, show, hide, setProfiles, setActive };
})();
