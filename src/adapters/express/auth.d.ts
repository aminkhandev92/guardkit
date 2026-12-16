import type { AuthContext } from "../../auth/types.js";

declare module "express-serve-static-core" {
  interface Request {
    /** Set by GuardKit or an application authentication middleware. */
    auth?: AuthContext;
  }
}
