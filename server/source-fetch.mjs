const googleHosts = new Set([
  "drive.google.com",
  "docs.google.com",
  "sheets.google.com",
  "slides.google.com",
]);
const maxSourceBytes = 10 * 1024 * 1024;

export function googleDriveExportUrl(input) {
  let url;
  try {
    url = new URL(input);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || !googleHosts.has(url.hostname.toLowerCase()))
    return null;

  const pathMatch = url.pathname.match(
    /\/(?:document|spreadsheets|presentation|file)\/d\/([^/]+)/,
  );
  const id = pathMatch?.[1] || url.searchParams.get("id");
  if (!id) return null;

  if (
    url.hostname === "docs.google.com" &&
    url.pathname.includes("/document/")
  ) {
    return `https://docs.google.com/document/d/${encodeURIComponent(id)}/export?format=txt`;
  }
  if (
    url.hostname === "sheets.google.com" ||
    url.pathname.includes("/spreadsheets/")
  ) {
    return `https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/export?format=csv`;
  }
  if (url.pathname.includes("/presentation/")) {
    return `https://docs.google.com/presentation/d/${encodeURIComponent(id)}/export?format=txt`;
  }
  return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
}

function htmlToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|li|tr|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

export async function fetchGoogleSource(input) {
  const exportUrl = googleDriveExportUrl(input);
  if (!exportUrl)
    throw new Error(
      "This is not a supported public Google Docs or Google Drive link.",
    );

  const response = await fetch(exportUrl, {
    redirect: "follow",
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    throw new Error(
      "Google Drive could not open this file. Make sure it is shared as public or anyone-with-the-link.",
    );
  }

  const contentType = response.headers.get("content-type")?.toLower() ?? "";
  if (contentType.includes("text/html") && exportUrl.includes("/uc?")) {
    const html = await response.text();
    throw new Error(
      html.includes("drive.google.com")
        ? "Google Drive returned a sign-in or permission page. Use a public sharing link."
        : "Google Drive did not return readable file text.",
    );
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length > maxSourceBytes)
    throw new Error("The Google Drive file is larger than 10 MB.");

  if (
    contentType.includes("text/plain") ||
    contentType.includes("text/csv") ||
    contentType.includes("application/csv")
  ) {
    return buffer.toString("utf8").trim();
  }

  if (contentType.includes("text/html")) {
    const text = htmlToText(buffer.toString("utf8"));
    if (!text)
      throw new Error("No readable text was found in this Google Drive file.");
    return text;
  }

  if (
    contentType.includes(
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ) ||
    exportUrl.toLower().endsWith(".docx")
  ) {
    const { default: mammoth } = await import("mammoth");
    const arrayBuffer = buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.length,
    );
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value.trim();
  }

  throw new Error(
    "This Google Drive file type is not supported. Use a Google Doc, text, CSV, PDF, or DOCX file.",
  );
}
