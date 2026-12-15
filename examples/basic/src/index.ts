import {
  defineConfig,
  validate,
  validateConfig,
  GUARDKIT_VERSION,
  HttpError,
  successResponse,
} from "guardkit";

const config = defineConfig({
  rateLimit: {
    maxRequests: 100,
    windowMs: 60_000,
  },
});

validateConfig(config);

const userSchema = {
  firstName: {
    type: "firstName",
    required: true,
    min: 2,
    max: 30,
    trim: true,
  },
  email: {
    type: "email",
    required: true,
    trim: true,
  },
} as const;

const result = validate(userSchema, {
  firstName: "Amin",
  email: "amin@example.com",
});

if (result.success) {
  console.log("Validated user:", result.data);
} else {
  console.error("Validation issues:", result.issues);
}

const response = successResponse(
  { id: "user-1", name: "Amin" },
  "User loaded successfully.",
);

console.log("API response:", response);

const notFound = new HttpError("User not found.", 404, "USER_NOT_FOUND");
console.log("HTTP error:", notFound.statusCode, notFound.code);

console.log(`Using GuardKit ${GUARDKIT_VERSION}`);
