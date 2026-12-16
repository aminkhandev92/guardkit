# Validation Reference

GuardKit provides a small object schema format and a runtime validator. Import the framework-independent `validate()` function from `@aminkhan92/guardkit`, or use `validateBody()` from `@aminkhan92/guardkit/express` to validate an Express request body.

## Define a schema

Each schema property describes one field. `type` is required; other rules are optional.

```typescript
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
  age: {
    type: "number",
    min: 18,
  },
} as const;
```

## Supported field types

| Type        | Runtime behavior                                                     |
| ----------- | -------------------------------------------------------------------- |
| `string`    | Requires a string value.                                             |
| `number`    | Requires a number value; numeric strings are not converted.          |
| `boolean`   | Requires a boolean value.                                            |
| `email`     | Requires a string that matches GuardKit's basic email pattern.       |
| `firstName` | Requires a string; no extra name-specific rule is currently applied. |
| `lastName`  | Requires a string; no extra name-specific rule is currently applied. |

## Field options

| Option     | Type    | Behavior                                                                         |
| ---------- | ------- | -------------------------------------------------------------------------------- |
| `required` | boolean | When `true`, rejects missing or `null` values.                                   |
| `min`      | number  | Minimum string length for string-like fields.                                    |
| `max`      | number  | Maximum string length for string-like fields.                                    |
| `trim`     | boolean | Trims leading and trailing whitespace from string-like values before validation. |

Minimum and maximum currently apply to string lengths, not numeric values. Empty strings are strings; use `min` to require a non-empty string.

## Validate data

```typescript
import { validate } from "@aminkhan92/guardkit";

const result = validate(userSchema, {
  firstName: " Amin ",
  email: "amin@example.com",
  age: 18,
});

if (result.success) {
  console.log(result.data);
} else {
  console.error(result.issues);
}
```

When validation succeeds, `data` contains a copy of the input with configured string trimming applied. Input fields not listed in the schema are retained. Validation returns structured issues with a field `path`, stable `code`, and readable `message`.

## Express request body validation

```typescript
import { validateBody } from "@aminkhan92/guardkit/express";

app.post("/users", validateBody(userSchema), (req, res) => {
  res.status(201).json({ user: req.body });
});
```

The middleware accepts an object request body. Invalid bodies receive a 400 JSON error response. On success, `req.body` is replaced with the validated copy before the route handler runs.

## Current limitations

- Schemas currently validate flat object fields; nested objects and arrays are not implemented.
- Custom validation rules and schema-derived output types are not implemented yet.
- TypeScript infers the schema description, but `validate()` currently types successful data from the input object rather than deriving a new result type from the schema.
- The email check is a basic format check, not proof that an address exists.
- The validator does not sanitize HTML or protect against every application-specific injection risk.
