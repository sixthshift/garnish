// Saving a file to the device from a script: a same-origin URL or a Blob, through a throwaway link
// with `download`, which is what the browser saves rather than opens.

/** Save `source` (a same-origin URL, or a Blob already fetched) as `fileName`. No-op without a document. */
export function saveFile(source: string | Blob, fileName: string): void {
  if (typeof document === "undefined") return;
  const href = typeof source === "string" ? source : URL.createObjectURL(source);
  const link = document.createElement("a");
  link.href = href;
  link.download = fileName;
  link.rel = "noopener";
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    // Late enough for the browser to have started the save.
    if (typeof source !== "string") setTimeout(() => URL.revokeObjectURL(href), 60_000);
  }
}
