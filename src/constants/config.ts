export const APP_CONFIG = {
  name: "PDF Studio",
  fullName: "All-Rounder Browser PDF Studio",
  tagline: "Fast, privacy-first PDF tools that run directly in your browser.",
  privacyBadgeShort: "100% Local Processing",
  privacyBadgeFull: "100% Local Processing — Files Never Leave Your Device",
  dropzonePrivacyNote: "Your files are processed locally on this device.",
  acceptedMimeTypes: ["application/pdf", "application/x-pdf"] as const,
  acceptedExtensions: [".pdf"] as const,
  /** PDF spec (ISO 32000) allows the %PDF- header within the first 1024 bytes. */
  pdfSignatureScanBytes: 1024,
  pdfSignatureToken: "%PDF-",
} as const;

export const REACT_DROPZONE_ACCEPT = {
  "application/pdf": [".pdf"],
} as const;
