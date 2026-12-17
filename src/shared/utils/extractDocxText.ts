export type DocxWorkerResult =
  { text: string; warnings: string[] } | { error: string };

export async function extractDocxText(file: File) {
  if (file.size > 10 * 1024 * 1024)
    throw new Error("Choose a document under 10 MB.");
  const { default: mammoth } = await import("mammoth");
  const result = await mammoth.extractRawText({
    arrayBuffer: await file.arrayBuffer(),
  });
  const errors = result.messages.filter((message) => message.type === "error");
  if (errors.length) {
    throw new Error(errors.map((message) => message.message).join(" "));
  }

  return {
    text: result.value,
    warnings: result.messages
      .filter((message) => message.type === "warning")
      .map((message) => message.message),
  };
}
