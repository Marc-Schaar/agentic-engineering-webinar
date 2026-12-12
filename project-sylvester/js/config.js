/* Central configuration for the Sylvester battery game. */
const CONFIG = {
  API_BASE: "http://localhost:3000",
  STORAGE_KEY: "sylvester.progress.v1",
  SOUND_KEY: "sylvester.sound.v1",
  STAGE_COUNT: 12,
  /* false: playable at any time (workshop mode). true: only 31 Dec / 1 Jan. */
  COUNTDOWN_ENABLED: false,
  FINALE_DURATION_MS: 9000,
  SPEEDCLICK_DEFAULT_LIMIT_MS: 12000,
};
