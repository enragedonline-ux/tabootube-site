"use client";

import { useEffect, useRef, useState } from "react";

// Adsterra units for tabootube.shop (all Active in the dashboard as of
// 2026-12-03; website ID 6248504; keys copied verbatim from each unit's
// GET CODE view). Adult ads are OFF for this site (user's instruction
// 2026-12-03: all units, no adult ads).
//   468x60      32629008  1fa2768f7a60559ed3169fd9ab23f6db
//   320x50      32629033  c7e26873028e7095bc45673ae7958ef0
//   300x250     32629052  4dd96745c8699f2ca2ce087b90a2f808
//   160x300     32629059  e517d933f0cc9ebb4806b96c9bf2efb2
//   160x600     32629077  9c6f2f57ce387c7b136a530752baeae6
//   728x90      32629087  c3b08561e3734287999f55629a50234d
//   Native      32629091  container-cc52728d8e1679f3c216bb1fb42ded96
//   Social Bar  32629096  https://bauval.org/14/16717bcd1e451e0286f9d349281d3285
//   Popunder    32629099  https://abscloud.org/1/2b4aacbf82cde4c8b920d1f597780970
//   Smartlink   32629115  https://araplhn.org/4/249a3c8215e68b82c690532412fec0b8
//
// All banner units share one global atOptions, so they must load strictly
// one after another (bannerQueue) — otherwise a later unit overwrites
// atOptions before an earlier script has read it. If a slot stays empty
// after 6s (blocked / no-fill) it collapses, so no bare "ADVERTISEMENT"
// label is left behind. Wide banners skip loading entirely on narrow
// screens (minWidth) so they can never overflow the page.
//
// The popunder loads only AFTER the popup banner is dismissed
// (sessionStorage flag + "tt-popup-dismissed" event), mirroring
// goldratetoday.live — so the popup's Close click opens only the
// Smartlink, not a popunder tab. The Smartlink itself opens from the
// popup's Close (X) button (see PopupBanner).

export const SMARTLINK_URL = "https://araplhn.org/4/249a3c8215e68b82c690532412fec0b8";

declare global {
  interface Window {
    atOptions?: Record<string, unknown>;
    __ttAdsterraLoaded?: Record<string, boolean>;
    __ttAdsterraNativeLoaded?: boolean;
    __ttAdsterraSocialBarLoaded?: boolean;
    __ttAdsterraPopunderLoaded?: boolean;
  }
}

let bannerQueue: Promise<void> = Promise.resolve();

function queueBannerAd(slot: HTMLElement | null, key: string, width: number, height: number) {
  bannerQueue = bannerQueue.then(
    () =>
      new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (!done) {
            done = true;
            resolve();
          }
        };
        window.atOptions = { key, format: "iframe", height, width, params: {} };
        const s = document.createElement("script");
        s.src = `https://bauval.org/22/${key}`;
        s.onload = finish;
        s.onerror = finish;
        window.setTimeout(finish, 8000);
        if (slot) slot.appendChild(s);
        else document.body.appendChild(s);
      })
  );
  return bannerQueue;
}

function collapseIfEmpty(slot: HTMLElement | null) {
  window.setTimeout(() => {
    if (!slot) return;
    const creative = slot.querySelector("iframe, ins, img");
    if (!creative) slot.classList.add("is-empty");
  }, 6000);
}

function AdsterraBanner({
  adKey,
  width,
  height,
  minWidth,
}: {
  adKey: string;
  width: number;
  height: number;
  minWidth?: number;
}) {
  const slotRef = useRef<HTMLDivElement>(null);
  const [tooNarrow, setTooNarrow] = useState(false);

  useEffect(() => {
    const slot = slotRef.current;
    collapseIfEmpty(slot);
    if (minWidth && window.innerWidth < minWidth) {
      setTooNarrow(true);
      return;
    }
    window.__ttAdsterraLoaded = window.__ttAdsterraLoaded || {};
    if (window.__ttAdsterraLoaded[adKey]) return;
    window.__ttAdsterraLoaded[adKey] = true;
    queueBannerAd(slot, adKey, width, height);
  }, [adKey, width, height, minWidth]);

  if (tooNarrow) return null;

  return (
    <div className="ad" ref={slotRef}>
      <div>ADVERTISEMENT</div>
    </div>
  );
}

export function AdsterraBanner320() {
  return <AdsterraBanner adKey="c7e26873028e7095bc45673ae7958ef0" width={320} height={50} />;
}

export function AdsterraBanner468() {
  return <AdsterraBanner adKey="1fa2768f7a60559ed3169fd9ab23f6db" width={468} height={60} minWidth={500} />;
}

export function AdsterraBanner300() {
  return <AdsterraBanner adKey="4dd96745c8699f2ca2ce087b90a2f808" width={300} height={250} />;
}

export function AdsterraBanner728() {
  return <AdsterraBanner adKey="c3b08561e3734287999f55629a50234d" width={728} height={90} minWidth={768} />;
}

export function AdsterraBanner160x300() {
  return <AdsterraBanner adKey="e517d933f0cc9ebb4806b96c9bf2efb2" width={160} height={300} />;
}

export function AdsterraBanner160x600() {
  return <AdsterraBanner adKey="9c6f2f57ce387c7b136a530752baeae6" width={160} height={600} />;
}

/** Adsterra Native Banner (dashboard unit 32629091). Renders into its own container. */
export function AdsterraNative() {
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    // Native creatives render as plain divs inside the container, so the
    // collapse check looks for any child there instead of an iframe.
    window.setTimeout(() => {
      if (!slot) return;
      const container = slot.querySelector("#container-cc52728d8e1679f3c216bb1fb42ded96");
      if (container && container.children.length === 0) slot.classList.add("is-empty");
    }, 6000);
    if (window.__ttAdsterraNativeLoaded) return;
    window.__ttAdsterraNativeLoaded = true;
    const s = document.createElement("script");
    s.async = true;
    s.setAttribute("fetchpriority", "high");
    s.setAttribute("data-cfasync", "false");
    s.src = "https://bauval.org/21/cc52728d8e1679f3c216bb1fb42ded96";
    if (slot) slot.appendChild(s);
  }, []);

  return (
    <div className="ad" ref={slotRef}>
      <div>ADVERTISEMENT</div>
      <div id="container-cc52728d8e1679f3c216bb1fb42ded96" />
    </div>
  );
}

/** Adsterra Social Bar (dashboard unit 32629096). Overlay format — loads
 * site-wide once from the root layout; no visible slot. */
export function AdsterraSocialBar() {
  useEffect(() => {
    if (window.__ttAdsterraSocialBarLoaded) return;
    window.__ttAdsterraSocialBarLoaded = true;
    const s = document.createElement("script");
    s.setAttribute("data-cfasync", "false");
    s.src = "https://bauval.org/14/16717bcd1e451e0286f9d349281d3285";
    document.body.appendChild(s);
  }, []);
  return null;
}

/** Runs `fn` once the popup banner has been dismissed for this session —
 * immediately if it already was, otherwise on the first
 * "tt-popup-dismissed" event. */
function whenPopupDismissed(fn: () => void) {
  try {
    if (sessionStorage.getItem("tt-popup-dismissed")) {
      fn();
      return;
    }
  } catch {
    fn();
    return;
  }
  window.addEventListener("tt-popup-dismissed", fn, { once: true });
}

/** Adsterra Popunder (dashboard unit 32629099, abscloud). Loads site-wide
 * once from the root layout, but only after the popup banner is dismissed
 * (see above) so the popup's Close click opens only the Smartlink. */
export function AdsterraPopunder() {
  useEffect(() => {
    if (window.__ttAdsterraPopunderLoaded) return;
    window.__ttAdsterraPopunderLoaded = true;
    const load = () => {
      const s = document.createElement("script");
      s.setAttribute("data-cfasync", "false");
      s.src = "https://abscloud.org/1/2b4aacbf82cde4c8b920d1f597780970";
      document.body.appendChild(s);
    };
    whenPopupDismissed(load);
  }, []);
  return null;
}
