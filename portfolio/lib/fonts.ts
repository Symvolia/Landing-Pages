import { IBM_Plex_Sans_Condensed, Inter, JetBrains_Mono } from "next/font/google";

// Display: condensed, technical headline face (shared DNA with Black Moth Audio).
export const plexCondensed = IBM_Plex_Sans_Condensed({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-plex-condensed",
  display: "swap",
});

// Body: highly legible sans for long reading.
export const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

// Labels, indices, metadata: the "instrument" layer.
export const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});
