import test from "node:test";
import assert from "node:assert/strict";
import { validateClientRequest } from "../src/features/workspace/utils/clientWorkspace.ts";

test("client requests accept vague ideas without requiring budget or a deadline", () => {
  const draft = {
    title: "",
    description: "Maybe a shop?",
    budget: "",
    deadline: "",
    references: "",
  };
  assert.equal(validateClientRequest(draft), "");
  assert.match(validateClientRequest({ ...draft, description: "   " }), /idea/);
  assert.match(
    validateClientRequest({ ...draft, description: "x".repeat(50001) }),
    /50,000/,
  );
});

test("client references reject unsafe schemes and preserve the original draft", () => {
  const draft = {
    title: "",
    description: "A shop",
    budget: "",
    deadline: "",
    references: " https://example.com\nhttp://example.org/a ",
  };
  assert.equal(validateClientRequest(draft), "");
  assert.match(
    validateClientRequest({ ...draft, references: "javascript:alert(1)" }),
    /http/,
  );
  assert.match(
    validateClientRequest({ ...draft, references: "example.com" }),
    /http/,
  );
  assert.equal(draft.references, " https://example.com\nhttp://example.org/a ");
});
