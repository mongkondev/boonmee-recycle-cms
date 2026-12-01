"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";

// only waits longer than this get the spinner, so quick actions don't flash (taps are blocked from the start)
const SHOW_AFTER_MS = 150;
// a page change that never lands (e.g. the link failed) stops blocking after this
const NAV_TIMEOUT_MS = 20_000;

const header = (h: HeadersInit | undefined, name: string) => {
  if (!h) return null;
  if (h instanceof Headers) return h.get(name);
  if (Array.isArray(h)) return h.find(([k]) => k.toLowerCase() === name.toLowerCase())?.[1] ?? null;
  const key = Object.keys(h).find((k) => k.toLowerCase() === name.toLowerCase());
  return key ? (h as Record<string, string>)[key] : null;
};

/**
 * Full-screen "กำลังโหลด" while the app waits on the server: server actions (save, delete, publish…)
 * and page changes (links, router.push). Both go through fetch, so it is watched in one place;
 * prefetches are ignored. A tapped link counts from the tap itself: the page change may be waiting on a
 * prefetch that is still loading, which the fetch watch skips. From the first moment a transparent layer stops
 * double taps; the spinner shows once the wait is noticeable.
 */
export function GlobalLoading() {
  const [busy, setBusy] = useState(0);
  const [nav, setNav] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [show, setShow] = useState(false);

  // the new page is there once the address changes (Next updates it when the page is shown); router hooks are
  // not used here, so this never holds up the navigation it is waiting for
  useEffect(() => {
    if (!nav) return;
    const from = location.href;
    const poll = setInterval(() => location.href !== from && setNav(false), 100);
    const stop = setTimeout(() => setNav(false), NAV_TIMEOUT_MS);
    return () => {
      clearInterval(poll);
      clearTimeout(stop);
    };
  }, [nav]);

  useEffect(() => {
    const original = window.fetch;
    window.fetch = async (input, init) => {
      const h = init?.headers ?? (input instanceof Request ? input.headers : undefined);
      const watched = header(h, "next-action") !== null || (header(h, "rsc") !== null && header(h, "next-router-prefetch") === null);
      if (!watched) return original(input, init);
      setBusy((n) => n + 1);
      try {
        return await original(input, init);
      } finally {
        setBusy((n) => n - 1);
      }
    };
    // a GET form (filters) is a page change like a link; capture runs before <Form> takes it over
    const onGetSubmit = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      if (form.method.toLowerCase() !== "get" || form.hasAttribute("data-no-loading")) return;
      // the same filters again do not change the page, so there is nothing to wait for
      const to = new URL(form.action, location.href);
      to.search = new URLSearchParams([...new FormData(form)].map(([k, v]) => [k, String(v)])).toString();
      if (to.pathname !== location.pathname || to.search !== location.search) setNav(true);
    };
    // a plain HTML POST form reloads the page itself (server-action forms are prevented and go through fetch)
    const onPostSubmit = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      if (!e.defaultPrevented && form.method.toLowerCase() !== "get" && !form.hasAttribute("data-no-loading")) setSubmitting(true);
    };
    // an in-app link: block from the tap until the new page is shown
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.hasAttribute("data-no-loading")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      setNav(true);
    };
    const onPageShow = () => {
      setSubmitting(false);
      setNav(false);
    };
    document.addEventListener("submit", onGetSubmit, true);
    document.addEventListener("submit", onPostSubmit);
    // capture: runs before <Link> handles (and prevents) the click
    document.addEventListener("click", onClick, true);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.fetch = original;
      document.removeEventListener("submit", onGetSubmit, true);
      document.removeEventListener("submit", onPostSubmit);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  const blocking = busy > 0 || nav || submitting;
  useEffect(() => {
    if (!blocking) return setShow(false);
    const t = setTimeout(() => setShow(true), SHOW_AFTER_MS);
    return () => clearTimeout(t);
  }, [blocking]);

  if (!blocking) return null;
  // not yet noticeable: an invisible layer that only stops a second tap
  if (!show) return <div className="fixed inset-0 z-[100]" aria-hidden />;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-ink-900/25 backdrop-blur-[1px]" role="alert" aria-busy="true" aria-live="assertive">
      <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-2xl ring-1 ring-slate-200">
        <LoaderCircle className="size-6 animate-spin text-brand-500" />
        <span className="text-base font-medium text-ink-900">กำลังโหลด…</span>
      </div>
    </div>
  );
}
