// import { Colors } from "@/components/theme/theme";
// import { useColorScheme } from "@/hooks/use-color-scheme";

// export function useTheme() {
//   const scheme = useColorScheme();
//   const theme = scheme === "unspecified" ? "light" : scheme;

//   return Colors[theme];
// }

import { Colors } from "@/components/theme/theme";

export function useTheme() {
  return Colors.light;
}
