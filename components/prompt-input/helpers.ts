import { Attachment } from "./types";

/**
 * Generates a unique ID for attachments
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

/**
 * Creates a preview URL for a file
 */
export function createPreviewUrl(file: File): string {
  return URL.createObjectURL(file);
}

/**
 * Revokes a preview URL to free memory
 */
export function revokePreviewUrl(url: string): void {
  if (url.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
}

/**
 * Validates a file based on accept string and custom validator
 */
export async function validateFile(
  file: File,
  accept: string = "image/*",
  customValidator?: (file: File) => boolean | string | Promise<boolean | string>
): Promise<{ valid: boolean; error?: string }> {
  // Basic accept check (simplified)
  if (accept === "image/*" && !file.type.startsWith("image/")) {
    return { valid: false, error: "Only image files are allowed" };
  }

  // TODO: More robust accept checking if needed

  if (customValidator) {
    const result = await customValidator(file);
    if (result === true) return { valid: true };
    return { valid: false, error: typeof result === "string" ? result : "Invalid file" };
  }

  return { valid: true };
}

/**
 * Processes a list of files into Attachment objects
 */
export async function processFiles(
  files: File[],
  accept: string = "image/*",
  validator?: (file: File) => boolean | string | Promise<boolean | string>
): Promise<Attachment[]> {
  const attachments: Attachment[] = [];

  for (const file of files) {
    const validation = await validateFile(file, accept, validator);
    if (validation.valid) {
      attachments.push({
        id: generateId(),
        file,
        previewUrl: createPreviewUrl(file),
        type: file.type.startsWith("image/") ? "image" : "file",
      });
    } else {
      console.warn(`File rejected: ${file.name} - ${validation.error}`);
      // Optionally handle errors via callback
    }
  }

  return attachments;
}

