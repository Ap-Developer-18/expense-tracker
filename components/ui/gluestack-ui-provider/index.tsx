import { OverlayProvider } from "@gluestack-ui/core/overlay/creator";
import { ToastProvider } from "@gluestack-ui/core/toast/creator";
import React, { useEffect } from "react";
import { Appearance, ColorSchemeName, View, ViewProps } from "react-native";

export type ModeType = "light" | "dark" | "system";

export function GluestackUIProvider({
  mode = "system",
  ...props
}: {
  mode?: ModeType;
  children?: React.ReactNode;
  style?: ViewProps["style"];
}) {
  useEffect(() => {
    // On Android, the native AppearanceModule.setColorScheme requires a
    // non-null string param — calling it with `null` throws:
    // "Parameter specified as non-null is null: ... parameter style".
    // So for "system" mode we simply don't call setColorScheme at all;
    // RN already follows the OS scheme by default, and useColorScheme()
    // will pick that up on its own.
    if (mode !== "system") {
      Appearance.setColorScheme(mode as ColorSchemeName);
    }
  }, [mode]);

  return (
    <View style={[{ flex: 1, height: "100%", width: "100%" }, props.style]}>
      <OverlayProvider>
        <ToastProvider>{props.children}</ToastProvider>
      </OverlayProvider>
    </View>
  );
}
