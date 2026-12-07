"use client";

import { useSyncExternalStore } from "react";
import { isSoundOn, subscribeSound } from "@/lib/sound";

/** Whether the visitor has turned the sound layer on (always false on the server). */
export function useSoundOn() {
  return useSyncExternalStore(subscribeSound, isSoundOn, () => false);
}
