import type { RequestHandler } from "express";
import { errorResponse } from "../../http/response.js";
import { isPlainObject } from "../../utils/object/isPlainObject.js";
import { validate } from "../../validation/validate.js";
import type { ObjectSchema } from "../../validation/types.js";

/**
 * Validates an Express request body with a GuardKit object schema.
 * On success, replaces req.body with the validated data.
 */
export function validateBody(schema: ObjectSchema): RequestHandler {
  return (req, res, next) => {
    if (!isPlainObject(req.body)) {
      res
        .status(400)
        .json(
          errorResponse("VALIDATION_ERROR", "Request body must be an object."),
        );
      return;
    }

    const result = validate(schema, req.body);

    if (!result.success) {
      res
        .status(400)
        .json(
          errorResponse(
            "VALIDATION_ERROR",
            "Request validation failed.",
            result.issues,
          ),
        );
      return;
    }

    req.body = result.data;
    next();
  };
}
