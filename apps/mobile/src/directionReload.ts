import { DevSettings, I18nManager } from "react-native";
import type { Lang } from "./store/mobileStore";

/**
 * React Native requires a full reload to apply a direction change
 * (I18nManager.forceRTL takes effect only after restart). We persist the
 * language first (see mobileStore), then reload: on next launch, `App.tsx`
 * reads the persisted language and calls this again as a no-op if the
 * direction already matches. This is a real limitation, not hidden from the
 * user — see the README and the recording notes.
 */
export async function applyDirectionAndReloadIfNeeded(lang: Lang): Promise<void> {
  const shouldBeRtl = lang === "ar";
  if (I18nManager.isRTL === shouldBeRtl) return;

  I18nManager.allowRTL(true);
  I18nManager.forceRTL(shouldBeRtl);

  if (__DEV__) {
    DevSettings.reload();
    return;
  }

  const Updates = await import("expo-updates");
  await Updates.reloadAsync();
}
