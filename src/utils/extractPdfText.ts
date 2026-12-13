export async function extractPdfText(file: File): Promise<string> {
  const [{ GlobalWorkerOptions, getDocument }, workerModule] =
    await Promise.all([
      import("pdfjs-dist"),
      import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
    ]);

  GlobalWorkerOptions.workerSrc = workerModule.default;
  const loadingTask = getDocument({ data: await file.arrayBuffer() });

  try {
    const pdf = await loadingTask.promise;
    const pages: string[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .filter(Boolean)
        .join(" ");

      if (pageText.trim()) pages.push(pageText.trim());
    }

    return pages.join("\n\n");
  } finally {
    await loadingTask.destroy();
  }
}
