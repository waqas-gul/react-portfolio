import { useEffect, useRef, useState } from "react";
import { useMotion } from "~/lib/motion";

// A real screen recording inside the CSS phone frame.
// Plays by itself only on wide screens, with motion allowed, no data saver, and while in view.
// Everywhere else it waits for a tap. A visible control pauses or plays it at any time.

interface Props {
  src: string;
  poster: string;
  label: string;
  className?: string;
}

export function PhoneVideo({ src, poster, label, className = "" }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const { allowed } = useMotion();

  useEffect(() => {
    const v = video.current;
    if (!v || !allowed) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData;
    if (saveData || !matchMedia("(min-width: 1100px)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        if (e.isIntersecting && !userPaused.current) {
          v.preload = "auto";
          v.play().catch(() => {});
        } else if (!e.isIntersecting) v.pause();
      },
      { threshold: 0.5 },
    );
    io.observe(v);
    return () => {
      io.disconnect();
      v.pause();
    };
  }, [allowed]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    // Follow the label the user just read, not the element's in-flight state.
    if (!playing) {
      userPaused.current = false;
      v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  return (
    <div className={`device phone phone-video ${className}`} data-playing={playing}>
      <div className="phone__body">
        <div className="phone__screen">
          <video
            ref={video}
            src={src}
            poster={poster}
            muted
            loop
            playsInline
            preload="none"
            aria-label={label}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
        </div>
        <span className="phone__island" aria-hidden="true" />
      </div>
      <button type="button" className="phone-video__toggle t-value" onClick={toggle}>
        <span
          aria-hidden="true"
          className="phone-video__icon"
          data-state={playing ? "pause" : "play"}
        />
        {playing ? "Pause recording" : "Play recording"}
      </button>
    </div>
  );
}
