---
name: React inert attribute
description: How to toggle the HTML `inert` attribute in React/JSX without triggering a boolean-attribute console warning.
---

Pass a real boolean (`true` / `undefined`) to `inert`, not an empty string `""`.

**Why:** React treats `inert` as a boolean attribute. Passing `""` (common HTML-attribute convention) makes React log: "Received an empty string for a boolean attribute `inert`. This will treat the attribute as if it were false."

**How to apply:** `inert={condition ? true : undefined}` (may need `// @ts-ignore` if the TS/React version's JSX typings don't yet include `inert`).
