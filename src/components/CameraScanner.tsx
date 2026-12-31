"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { Alert, Modal } from "./ui";

type Detector = { detect: (src: HTMLVideoElement) => Promise<{ rawValue: string }[]> };

/**
 * Camera barcode scanner. Uses the browser's BarcodeDetector where available (Chrome on Android),
 * otherwise loads @zxing/browser on demand.
 */
export function CameraScanner({ open, onClose, onCode }: { open: boolean; onClose: () => void; onCode: (code: string) => void }) {
  const t = useT();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    let stopped = false;
    let stream: MediaStream | null = null;
    let zxingControls: { stop: () => void } | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    setError("");

    const done = (code: string) => {
      if (stopped) return;
      stopped = true;
      onCode(code);
      onClose();
    };

    (async () => {
      try {
        const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
        if (BD) {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
          const video = videoRef.current!;
          video.srcObject = stream;
          await video.play();
          const detector = new BD({ formats: ["ean_13", "ean_8", "code_128", "code_39", "upc_a", "upc_e", "qr_code", "itf"] });
          const tick = async () => {
            if (stopped) return;
            try {
              const codes = await detector.detect(video);
              if (codes[0]?.rawValue) return done(codes[0].rawValue);
            } catch {
              /* frame not ready */
            }
            timer = setTimeout(tick, 200);
          };
          tick();
        } else {
          const { BrowserMultiFormatReader } = await import("@zxing/browser");
          const reader = new BrowserMultiFormatReader();
          zxingControls = await reader.decodeFromConstraints({ video: { facingMode: "environment" } }, videoRef.current!, (result) => {
            if (result) done(result.getText());
          });
        }
      } catch (e) {
        setError(e instanceof Error && e.name === "NotAllowedError" ? t("Camera permission was denied") : t("Camera is not available on this device"));
      }
    })();

    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
      zxingControls?.stop();
      stream?.getTracks().forEach((tr) => tr.stop());
    };
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} title={t("Scan barcode")}>
      {error ? <Alert>{error}</Alert> : <p className="mb-2 text-sm text-slate-600">{t("Point the camera at a barcode")}</p>}
      <video ref={videoRef} className="aspect-video w-full rounded-lg bg-slate-900 object-cover" muted playsInline />
    </Modal>
  );
}
