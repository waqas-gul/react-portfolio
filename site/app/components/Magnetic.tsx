import { useRef, type PointerEvent, type ReactNode } from "react";
import { Link } from "react-router";
import { useMotion } from "~/lib/motion";

// M-12: buttons lean a few pixels toward a fine pointer and spring back. A CSS transition with a
// slight overshoot does the spring, so this costs no animation library in the first bundle.

interface Props {
  to?: string;
  href?: string;
  download?: boolean;
  className?: string;
  children: ReactNode;
  viewTransition?: boolean;
  strength?: number;
  "data-dir"?: string;
  "data-reveal"?: boolean;
}

export function MagneticLink({
  strength = 0.22,
  className = "",
  children,
  to,
  href,
  download,
  viewTransition,
  ...rest
}: Props) {
  const { allowed } = useMotion();
  const ref = useRef<HTMLAnchorElement>(null);

  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    if (!allowed || e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty(
      "--mx",
      `${((e.clientX - (r.left + r.width / 2)) * strength).toFixed(1)}px`,
    );
    el.style.setProperty(
      "--my",
      `${((e.clientY - (r.top + r.height / 2)) * strength).toFixed(1)}px`,
    );
  };
  const leave = (e: PointerEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.removeProperty("--mx");
    e.currentTarget.style.removeProperty("--my");
  };
  const props = {
    ...rest,
    ref,
    className: `${className} magnetic`,
    onPointerMove: move,
    onPointerLeave: leave,
  };

  if (to)
    return (
      <Link to={to} viewTransition={viewTransition} {...props}>
        {children}
      </Link>
    );
  return (
    <a href={href} download={download} {...props}>
      {children}
    </a>
  );
}
