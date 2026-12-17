import test from "node:test";
import assert from "node:assert/strict";
import { googleDriveExportUrl } from "../server/source-fetch.mjs";

test("Google Drive links are converted to public export URLs", () => {
  assert.equal(
    googleDriveExportUrl("https://docs.google.com/document/d/abc123/edit"),
    "https://docs.google.com/document/d/abc123/export?format=txt",
  );
  assert.equal(
    googleDriveExportUrl("https://docs.google.com/spreadsheets/d/xyz789/edit"),
    "https://docs.google.com/spreadsheets/d/xyz789/export?format=csv",
  );
  assert.equal(
    googleDriveExportUrl("https://drive.google.com/file/d/file123/view"),
    "https://drive.google.com/uc?export=download&id=file123",
  );
  assert.equal(
    googleDriveExportUrl("https://drive.google.com/open?id=open456"),
    "https://drive.google.com/uc?export=download&id=open456",
  );
  assert.equal(googleDriveExportUrl("https://example.com/file"), null);
});
