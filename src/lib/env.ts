// Next.js inlines NEXT_PUBLIC_ variables only when they're written out in full.
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

if (!apiUrl) {
  throw new Error(
    "NEXT_PUBLIC_API_URL is missing. Set it in .env.local (see .env.example).",
  );
}

export const env = { apiUrl };
