import { defineConfig, validateConfig, GUARDKIT_VERSION } from "guardkit";

const config = defineConfig({
  rateLimit: {
    maxRequests: 100,
    windowMs: 60_000,
  },
});

validateConfig(config);

console.log(`Using GuardKit ${GUARDKIT_VERSION}`);
console.log("Rate limit:", config.rateLimit);
