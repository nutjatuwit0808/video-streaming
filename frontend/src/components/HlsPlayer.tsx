"use client";

import Hls from "hls.js";
import { useEffect, useId, useRef, useState } from "react";

type Props = {
  manifestUrl: string;
  title: string;
};

export function HlsPlayer({ manifestUrl, title }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const labelId = useId();
  const [phase, setPhase] = useState<"idle" | "loading" | "ready" | "error">(
    "idle",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !manifestUrl) {
      return;
    }

    setPhase("loading");
    setErrorMessage(null);

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = manifestUrl;
      const onLoaded = () => setPhase("ready");
      const onError = () => {
        setPhase("error");
        setErrorMessage("The browser could not play this stream.");
      };
      video.addEventListener("loadedmetadata", onLoaded);
      video.addEventListener("error", onError);
      return () => {
        video.removeEventListener("loadedmetadata", onLoaded);
        video.removeEventListener("error", onError);
        video.removeAttribute("src");
        video.load();
      };
    }

    if (!Hls.isSupported()) {
      setPhase("error");
      setErrorMessage("HLS is not supported in this browser.");
      return;
    }

    const hls = new Hls({
      enableWorker: true,
      lowLatencyMode: false,
    });

    hls.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) {
        setPhase("error");
        setErrorMessage(
          typeof data.details === "string"
            ? data.details
            : (data.type ?? "Playback error"),
        );
      }
    });

    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      setPhase("ready");
    });

    hls.loadSource(manifestUrl);
    hls.attachMedia(video);

    return () => {
      hls.destroy();
    };
  }, [manifestUrl]);

  return (
    <div className="space-y-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black shadow-[0_20px_60px_-30px_rgba(0,0,0,0.85)]">
        <video
          ref={videoRef}
          id={labelId}
          className={`h-full w-full bg-black object-contain ${
            phase === "error" ? "invisible" : ""
          }`}
          controls
          playsInline
          preload="metadata"
          aria-label={title}
        />

        {phase === "loading" ? (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center bg-zinc-950 text-sm text-zinc-400"
            role="status"
            aria-live="polite"
          >
            <span className="inline-flex items-center gap-2">
              <span
                className="size-4 animate-spin rounded-full border-2 border-zinc-600 border-t-zinc-200"
                aria-hidden
              />
              Preparing stream…
            </span>
          </div>
        ) : null}

        {phase === "error" ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-zinc-950/95 px-6 text-center backdrop-blur-sm">
            <p className="text-sm font-medium text-zinc-100">
              Playback is not available yet
            </p>
            <p className="max-w-md text-sm text-zinc-400">
              {errorMessage ??
                "Generate demo segments with the script in the repository README, then refresh this page."}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
