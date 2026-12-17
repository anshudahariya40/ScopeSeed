import mammoth from "mammoth";
import type { DocxWorkerResult } from "../../../shared/utils/extractDocxText";

self.addEventListener("message", async ({ data: file }: MessageEvent<File>) => {
  let reply: DocxWorkerResult;
  try {
    const result = await mammoth.extractRawText({
      arrayBuffer: await file.arrayBuffer(),
    });
    const errors = result.messages.filter(({ type }) => type === "error");
    if (errors.length)
      throw new Error(errors.map(({ message }) => message).join(" "));

    reply = {
      text: result.value,
      warnings: result.messages
        .filter(({ type }) => type === "warning")
        .map(({ message }) => message),
    };
  } catch (error) {
    reply = {
      error:
        error instanceof Error ? error.message : "Unknown file parsing error.",
    };
  }
  self.postMessage(reply);
});
