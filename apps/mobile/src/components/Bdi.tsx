import type { ReactNode } from "react";
import { Text, type StyleProp, type TextStyle } from "react-native";

/**
 * React Native has no `<bdi>`/`dir="auto"`. `writingDirection: "ltr"` keeps
 * mixed content (plates, job numbers, phone numbers, English car names)
 * readable inside RTL Arabic text, matching the web app's `<Bdi>` helper.
 */
export function Bdi({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[{ writingDirection: "ltr" }, style]}>{children}</Text>;
}
