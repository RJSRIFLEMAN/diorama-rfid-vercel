"use client";

import { useEffect } from "react";
import { acquireMqtt } from "./mqtt-client";
import { actions } from "./store";

/**
 * Panggil SATU kali di komponen akar sisi klien. Memulihkan preferensi sensorik
 * dan membuka koneksi MQTT bersama; cleanup melepas koneksi saat komponen dilepas.
 */
export function useDioramaRuntime(): void {
  useEffect(() => {
    actions.hydratePreferences();
    const release = acquireMqtt();
    return release;
  }, []);
}
