export async function extractDocxText(file: File) {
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
