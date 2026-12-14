import { useEffect, useRef, useState } from "react";
import { useMotion } from "~/lib/motion";

// A recording scrubbed by scroll: the section is tall, the video is sticky, and scroll position sets
// the playback position. With motion reduced or paused it becomes an ordinary video with controls
// and no autoplay.

export function ScrubVideo({
  src,
  poster,
  label,
  caption,
  height = 3,
}: {
  src: string;
  poster: string;
  label: string;
  caption: string;
  /** Section height in viewport heights. */
  height?: number;
}) {
  const { allowed } = useMotion();
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = section.current;
    const v = video.current;
    if (!el || !v || !allowed) return;
    let raf = 0;
    let target = 0;
    let current = 0;
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      target = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    // One seek at a time; when it lands, catch up with wherever the scroll has got to since.
    const seek = () => {
      if (!v.duration || v.seeking) return;
      const t = current * (v.duration - 0.05);
      if (Math.abs(v.currentTime - t) > 0.01) v.currentTime = t;
    };
    const tick = () => {
      raf = 0;
      current += (target - current) * 0.2;
      if (bar.current) bar.current.style.transform = `scaleX(${current.toFixed(4)})`;
      seek();
      if (Math.abs(target - current) > 0.0005) raf = requestAnimationFrame(tick);
    };
    // Load only when the section comes near, then keep the decoder warm.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting && v.preload !== "auto") {
          v.preload = "auto";
          v.load();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    const onMeta = () => {
      setReady(true);
      onScroll();
    };
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("seeked", seek);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("seeked", seek);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [allowed]);

  if (!allowed) {
    return (
      <figure className="scrubvid scrubvid--static wrap">
        <video
          src={src}
          poster={poster}
          controls
          muted
          playsInline
          preload="none"
          aria-label={label}
        />
        <figcaption className="t-value">{caption}</figcaption>
      </figure>
    );
  }

  return (
    <section
      ref={section}
      className="scrubvid"
      style={{ height: `${height * 100}svh` }}
      aria-label={label}
    >
      <div className="scrubvid__sticky">
        <video
          ref={video}
          className="scrubvid__video"
          src={src}
          poster={poster}
          muted
          playsInline
          preload="metadata"
          data-ready={ready}
          aria-hidden="true"
        />
        <div className="scrubvid__ui wrap">
          <p className="t-value">{caption}</p>
          <span className="scrubvid__track" aria-hidden="true">
            <span ref={bar} />
          </span>
        </div>
      </div>
    </section>
  );
}
