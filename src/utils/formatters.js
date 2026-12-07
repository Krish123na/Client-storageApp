export function formatFileSize(bytes) {
  if (bytes === null || bytes === undefined || Number.isNaN(Number(bytes))) {
    return "";
  }
  const num = Number(bytes);
  if (num === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(num) / Math.log(1024));
  const value = num / Math.pow(1024, i);
  return `${value >= 10 || i === 0 ? value.toFixed(0) : value.toFixed(2)} ${units[i]}`;
}

export function formatTimestamp(dateInput) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function getPreviewCategory(filename = "") {
  const ext = filename.includes(".")
    ? filename.split(".").pop().toLowerCase()
    : "";

  if (["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp", "ico", "avif"].includes(ext)) {
    return "image";
  }
  if (["mp4", "webm", "mov", "ogg"].includes(ext)) {
    return "video";
  }
  if (["mp3", "wav", "m4a", "aac"].includes(ext)) {
    return "audio";
  }
  if (ext === "pdf") {
    return "pdf";
  }
  if (
    [
      "txt",
      "md",
      "json",
      "js",
      "jsx",
      "ts",
      "tsx",
      "html",
      "css",
      "py",
      "java",
      "c",
      "cpp",
      "csv",
      "xml",
      "yml",
      "yaml",
      "sh",
    ].includes(ext)
  ) {
    return "text";
  }
  return "other";
}
