import { I18nManager } from "react-native";
import { reloadAppAsync } from "expo";
import type { Lang } from "./store/mobileStore";

/**
 * React Native requires a full reload to apply a direction change
 * (I18nManager.forceRTL takes effect only after restart). We persist the
 * language first (see mobileStore), then reload: on next launch, `App.tsx`
 * reads the persisted language and calls this again as a no-op if the
 * direction already matches. This is a real limitation, not hidden from the
 * user — see the README and the recording notes.
 *
 * Uses `reloadAppAsync` (from `expo`), not `DevSettings.reload()`: the
 * latter triggers a confirmed Expo Go SDK 58 iOS bug where the reload
 * reuses the previous native AppContext and crashes with "Cannot find
 * native module 'ExpoAsset'" (expo/expo#52146, fixed upstream in Expo Go
 * via expo/expo#52012, which is exactly this same swap).
 */
export async function applyDirectionAndReloadIfNeeded(lang: Lang): Promise<void> {
  const shouldBeRtl = lang === "ar";
  if (I18nManager.isRTL === shouldBeRtl) return;

  I18nManager.allowRTL(true);
  I18nManager.forceRTL(shouldBeRtl);

  if (__DEV__) {
    await reloadAppAsync();
    return;
  }

  const Updates = await import("expo-updates");
  await Updates.reloadAsync();
}
