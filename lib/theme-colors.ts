import { useColorScheme } from "react-native";

const lightColors = {
  background: "231 234 246",
  foreground: "26 32 53",

  card: "255 255 255",

  primary: "0 0 0",
  primaryForeground: "255 255 255",

  secondary: "238 240 250",
  secondaryForeground: "51 65 85",

  popover: "255 255 255",
  popoverForeground: "26 32 53",

  muted: "241 240 250",
  mutedForeground: "107 114 128",

  accent: "237 28 36",
  accentForeground: "255 255 255",

  destructive: "237 28 36",

  border: "226 228 240",

  input: "226 228 240",

  ring: "26 32 53",
} as const;

const darkColors = {
  background: "24 24 27",
  foreground: "248 250 252",

  card: "50 50 50",

  primary: "255 255 255",
  primaryForeground: "24 24 27",

  secondary: "63 63 70",
  secondaryForeground: "241 245 249",

  popover: "50 50 50",
  popoverForeground: "248 250 252",

  muted: "63 63 70",
  mutedForeground: "161 161 170",

  accent: "239 68 68",
  accentForeground: "255 255 255",

  destructive: "248 113 113",

  border: "82 82 91",
  input: "82 82 91",

  ring: "255 255 255",
};

type ColorToken = keyof typeof lightColors;

function rgbStringToHex(rgb: string): string {
  const [r, g, b] = rgb.trim().split(/\s+/).map(Number);

  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}

export function useThemeColor(token: ColorToken) {
  const scheme = useColorScheme();

  const colors = scheme === "dark" ? darkColors : lightColors;

  return rgbStringToHex(colors[token]);
}

export function getThemeColor(
  token: ColorToken,
  scheme: "light" | "dark" = "light",
) {
  const colors = scheme === "dark" ? darkColors : lightColors;

  return rgbStringToHex(colors[token]);
}
