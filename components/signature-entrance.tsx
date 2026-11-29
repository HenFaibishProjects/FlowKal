"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";

let playedInDocument = false;
const sessionKey = "flowkal-entrance-seen";
const reducedMotion = "(prefers-reduced-motion: reduce)";

export function SignatureEntrance({ children }: { children: ReactNode }) {
  const art = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = art.current;
    const preference = window.matchMedia(reducedMotion);
    if (!element || preference.matches) return;

    // Check inside the frame so an abandoned mount never consumes the reveal.
    const frame = requestAnimationFrame(() => {
      if (preference.matches || playedInDocument) return;
      try {
        if (sessionStorage.getItem(sessionKey)) return;
        sessionStorage.setItem(sessionKey, "1");
      } catch {
        // The static illustration still works when browser storage is unavailable.
      }
      playedInDocument = true;
      element.dataset.entrance = "playing";
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="entrance-art" ref={art}
      onAnimationEnd={(event) => {
        if (event.animationName === "entrance-resolve" && art.current) {
          delete art.current.dataset.entrance;
        }
      }}>
      {children}
      <div className="entrance-film" aria-hidden="true">
        <svg viewBox="0 0 740 650" fill="none" focusable="false">
          <defs>
            <linearGradient id="entrance-thread" x1="56" y1="468" x2="665" y2="185" gradientUnits="userSpaceOnUse">
              <stop stopColor="#da9d6b" /><stop offset=".33" stopColor="#8acdbc" />
              <stop offset=".64" stopColor="#458b89" /><stop offset="1" stopColor="#b687bf" />
            </linearGradient>
            <radialGradient id="entrance-light">
              <stop stopColor="#fff4cb" /><stop offset=".35" stopColor="#eed4a3" stopOpacity=".88" />
              <stop offset="1" stopColor="#d9a58a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle className="entrance-halo" cx="56" cy="468" r="53" fill="url(#entrance-light)" />
          <circle className="entrance-point" cx="56" cy="468" r="4.5" fill="#fff4dc" stroke="#b98559" strokeWidth="1.1" />
          <path className="entrance-thread" pathLength="100"
            d="M56 468C161 341 229 360 311 415C400 474 476 373 512 282C553 178 622 153 699 188"
            stroke="url(#entrance-thread)" strokeWidth="23" strokeLinecap="round" />
          <path className="entrance-echo" pathLength="100"
            d="M56 468C162 348 226 370 311 423C402 477 482 376 518 286C559 184 625 159 699 188"
            stroke="#f5e8d1" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <div className="entrance-wordmark" dir="ltr">
          <Image src="/brand/mark.svg" alt="" width={46} height={32} />
          <span>Flow<span>Kal</span></span>
        </div>
      </div>
    </div>
  );
}
