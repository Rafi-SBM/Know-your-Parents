const ISO_DATE = /^\d{4}-\d{2}-\d{2}T/;

export function displayStoryTitle(title: string, narrative = ""): string {
  const cleanTitle = title.replace(/\s+/g, " ").trim();
  if (!ISO_DATE.test(cleanTitle)) return cleanTitle;
  const candidate = narrative
    .split(/\n+/)
    .map((line) => line.trim())
    .find(
      (line) =>
        line.length > 8 && !ISO_DATE.test(line) && !line.endsWith("..."),
    );
  return candidate || "A family story";
}

export function displayStoryExcerpt(
  narrative: string,
  maxLength = 240,
): string {
  const cleaned = narrative
    .replace(/\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > maxLength
    ? `${cleaned.slice(0, maxLength).trimEnd()}…`
    : cleaned;
}
