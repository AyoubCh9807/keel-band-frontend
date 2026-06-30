import { useEffect, useRef, CSSProperties } from "react";

interface FadingVideoProps {
  id?: string;
  src: string;
  className?: string;
  style?: CSSProperties;
}

export default function FadingVideo({ id, src, className, style }: FadingVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const fadingOutRef = useRef<boolean>(false);

  const FADE_MS = 500;
  const FADE_OUT_LEAD = 0.55; // seconds

  const fadeTo = (targetOpacity: number, duration: number) => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    const video = videoRef.current;
    if (!video) return;

    const currentStyleOpacity = video.style.opacity;
    const currentOpacity = currentStyleOpacity !== "" ? parseFloat(currentStyleOpacity) : 0;
    const startOpacity = currentOpacity;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const newOpacity = startOpacity + (targetOpacity - startOpacity) * progress;
      video.style.opacity = newOpacity.toString();

      if (progress < 1) {
        rafIdRef.current = requestAnimationFrame(animate);
      } else {
        rafIdRef.current = null;
      }
    };
    rafIdRef.current = requestAnimationFrame(animate);
  };

  const handleLoadedData = () => {
    const video = videoRef.current;
    if (!video) return;
    video.style.opacity = "0";
    video.play().catch((err: unknown) => {
      console.warn("Autoplay failed or was interrupted:", err);
    });
    fadingOutRef.current = false;
    fadeTo(1, FADE_MS);
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const { duration, currentTime } = video;
    if (duration && !fadingOutRef.current) {
      const timeLeft = duration - currentTime;
      if (timeLeft <= FADE_OUT_LEAD && timeLeft > 0) {
        fadingOutRef.current = true;
        fadeTo(0, FADE_MS);
      }
    }
  };

  const handleEnded = () => {
    const video = videoRef.current;
    if (!video) return;
    video.style.opacity = "0";
    setTimeout(() => {
      const v = videoRef.current;
      if (!v) return;
      v.currentTime = 0;
      v.play()
        .then(() => {
          fadingOutRef.current = false;
          fadeTo(1, FADE_MS);
        })
        .catch((err: unknown) => {
          console.warn("Play on ended failed:", err);
        });
    }, 100);
  };

  useEffect(() => {
    // Suppress unmounted component fade updates by making sure we cancel rAF
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  return (
    <video
      id={id}
      ref={videoRef}
      src={src}
      className={className}
      style={{
        ...style,
        opacity: 0, // starts at opacity 0
      }}
      muted
      playsInline
      preload="auto"
      onLoadedData={handleLoadedData}
      onTimeUpdate={handleTimeUpdate}
      onEnded={handleEnded}
    />
  );
}
