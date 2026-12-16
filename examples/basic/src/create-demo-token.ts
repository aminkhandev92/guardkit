import { createToken } from "@aminkhan92/guardkit";

const secret = process.env.GUARDKIT_JWT_SECRET;

if (!secret) {
  throw new Error("Set GUARDKIT_JWT_SECRET before creating the demo token.");
}

// const token = await createToken({
//   subject: "postman-demo-user",
//   secret,
//   expiresInSeconds: 300,
// });

const token = await createToken({
  subject: "postman-demo-user",
  secret,
  expiresInSeconds: 300,
  roles: ["admin"],
});

console.log(token);
