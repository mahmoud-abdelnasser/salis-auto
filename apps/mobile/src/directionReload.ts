import AsyncStorage from "@react-native-async-storage/async-storage";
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
const RTL_RELOAD_ATTEMPTED_FOR_LANG_KEY = "salis-auto-mobile-rtl-reload-lang";

export async function applyDirectionAndReloadIfNeeded(lang: Lang): Promise<void> {
  const shouldBeRtl = lang === "ar";
  if (I18nManager.isRTL === shouldBeRtl) return;

  // In Expo Go, reloadAppAsync() re-runs the JS bundle inside the same
  // native process rather than truly restarting it, so I18nManager.isRTL
  // can still read the pre-reload value right after we've already reloaded
  // once for this exact language. Without this guard, the check above would
  // never become true and we'd reload forever. One attempt per language
  // value is all Expo Go allows from JS; if the direction still looks wrong
  // afterwards, fully closing and reopening Expo Go (a true native relaunch)
  // is the only way to see it corrected — a real Expo Go limitation, not a
  // bug in this guard.
  const alreadyAttempted = (await AsyncStorage.getItem(RTL_RELOAD_ATTEMPTED_FOR_LANG_KEY)) === lang;
  if (alreadyAttempted) return;
  await AsyncStorage.setItem(RTL_RELOAD_ATTEMPTED_FOR_LANG_KEY, lang);

  I18nManager.allowRTL(true);
  I18nManager.forceRTL(shouldBeRtl);

  if (__DEV__) {
    await reloadAppAsync();
    return;
  }

  const Updates = await import("expo-updates");
  await Updates.reloadAsync();
}
