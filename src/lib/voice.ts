/** Parsing of spoken sale commands such as "দুইটা মিনিকেট চাল", "3 kg sugar", "চিনি ২ কেজি আর ডাল ১". */

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

const WORD_NUMBERS: Record<string, number> = {
  এক: 1, একটা: 1, একটি: 1, দুই: 2, দুইটা: 2, দুটো: 2, দুটি: 2, তিন: 3, তিনটা: 3, তিনটি: 3, চার: 4, চারটা: 4, চারটি: 4,
  পাঁচ: 5, পাঁচটা: 5, পাঁচটি: 5, ছয়: 6, ছয়টা: 6, সাত: 7, সাতটা: 7, আট: 8, আটটা: 8, নয়: 9, নয়টা: 9, দশ: 10, দশটা: 10,
  বারো: 12, ডজন: 12, আধা: 0.5, আধ: 0.5, দেড়: 1.5, আড়াই: 2.5,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, half: 0.5, dozen: 12
};

const UNIT_WORDS = new Set([
  "টা", "টি", "পিস", "কেজি", "কিলো", "গ্রাম", "লিটার", "প্যাকেট", "বস্তা", "বোতল", "হালি", "ডজন",
  "pcs", "piece", "pieces", "kg", "kilo", "gram", "grams", "g", "litre", "liter", "l", "packet", "pack", "bag", "bottle", "x"
]);

const SEPARATORS = /\s*(?:,|আর|এবং|and|\+|;)\s*/i;

export interface VoiceItem {
  query: string;
  quantity: number;
}

export function bnToEnDigits(s: string): string {
  return s.replace(/[০-৯]/g, (c) => String(BN_DIGITS.indexOf(c)));
}

function numberOf(token: string): number | null {
  const t = bnToEnDigits(token).replace(/(টা|টি|টো)$/, "");
  if (/^\d+(\.\d+)?$/.test(t)) return Number(t);
  return WORD_NUMBERS[token] ?? WORD_NUMBERS[t] ?? null;
}

/** Splits a transcript into product queries with quantities (default 1). */
export function parseVoiceSale(transcript: string): VoiceItem[] {
  const out: VoiceItem[] = [];
  for (const part of transcript.trim().split(SEPARATORS)) {
    if (!part.trim()) continue;
    // "২টা" -> "২ টা", "3kg" -> "3 kg"
    const tokens = bnToEnDigits(part)
      .replace(/(\d)(?=[^\d.\s])/g, "$1 ")
      .split(/\s+/)
      .filter(Boolean);
    let quantity: number | null = null;
    const words: string[] = [];
    for (const tok of tokens) {
      const n = numberOf(tok);
      if (n !== null && quantity === null) {
        quantity = n;
        continue;
      }
      if (UNIT_WORDS.has(tok.toLowerCase())) continue;
      words.push(tok);
    }
    const query = words.join(" ").trim();
    if (query) out.push({ query, quantity: quantity ?? 1 });
  }
  return out;
}

type SpeechCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function getSpeechRecognition(): SpeechCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
