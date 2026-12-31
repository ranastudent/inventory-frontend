/** Reads a File as base64 (without the data: prefix). */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const s = String(r.result);
      resolve(s.slice(s.indexOf(",") + 1));
    };
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

/** Shrinks a photo so it uploads quickly (longest side maxSide px, JPEG). Falls back to the original. */
export async function shrinkImage(file: File, maxSide = 1600): Promise<{ base64: string; mediaType: string }> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/jpeg", 0.85);
    return { base64: url.slice(url.indexOf(",") + 1), mediaType: "image/jpeg" };
  } catch {
    return { base64: await fileToBase64(file), mediaType: file.type || "image/jpeg" };
  }
}

export const IMPORT_FIELDS = ["name", "sku", "barcode", "category", "unit", "costPrice", "salePrice", "stock", "reorderLevel"] as const;
export type ImportField = (typeof IMPORT_FIELDS)[number];

export interface ImportRow {
  row: number;
  name: string;
  sku: string | null;
  barcode: string | null;
  category: string | null;
  unit: string | null;
  costPrice: string | null;
  salePrice: string | null;
  stock: string | null;
  reorderLevel: string | null;
  status: "new" | "duplicate" | "error";
  errors: string[];
  duplicateOf?: { id: string; name: string; reason: string };
}

export interface ImportPreview {
  headers: string[];
  mapping: Partial<Record<ImportField, string>>;
  mappedBy: "heuristic" | "ai" | "manual";
  rows: ImportRow[];
  summary: { total: number; new: number; duplicates: number; errors: number };
}

/** Removes unmapped (empty) entries from a column mapping. */
export function cleanMapping(m: Partial<Record<ImportField, string>>): Partial<Record<ImportField, string>> {
  return Object.fromEntries(Object.entries(m).filter(([, v]) => !!v)) as Partial<Record<ImportField, string>>;
}
