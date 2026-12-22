import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Phone } from "../Phone";
import { validateWork, type Work } from "../schema";
import { isZh, t } from "../lang";
import "../styles.css";
import "./player.css";
function StoryPlayer() {
  const [work, setWork] = useState<Work | null>(null),
    [error, setError] = useState("");
  useEffect(() => {
    // If a new service worker takes over a page that was already controlled
    // by the old one, reload once so the visitor sees the new version in
    // the same visit instead of the stale precached desktop.
    if (!("serviceWorker" in navigator) || !navigator.serviceWorker.controller)
      return;
    const onControllerChange = () => {
      const key = "foundphone-sw-reloaded-at";
      const last = Number(sessionStorage.getItem(key) || 0);
      if (Date.now() - last < 15000) return;
      sessionStorage.setItem(key, String(Date.now()));
      location.reload();
    };
    const checkForUpdate = () => {
      navigator.serviceWorker
        .getRegistration()
        .then((registration) => registration?.update())
        .catch(() => undefined);
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") checkForUpdate();
    };
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange,
    );
    document.addEventListener("visibilitychange", onVisibility);
    checkForUpdate();
    return () => {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange,
      );
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  useEffect(() => {
    const abort = new AbortController();
    document.documentElement.lang = isZh ? "zh-CN" : "ko";
    fetch(
      new URLSearchParams(location.search).get("preview") === "test"
        ? "./test-work.json"
        : new URLSearchParams(location.search).get("template") === "blank"
          ? "./blank-work.json"
          : isZh
            ? "./work-zh.json"
            : "./work.json",
      { signal: abort.signal, cache: "no-cache" },
    )
      .then((r) => {
        if (!r.ok) throw Error(t("작품 파일이 없습니다", "找不到作品文件"));
        return r.json();
      })
      .then((x) => {
        const w = validateWork(x);
        document.title = w.title;
        setWork(w);
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(String(e));
      });
    return () => abort.abort();
  }, []);
  return (
    <main className="story-runtime">
      {work ? (
        <Phone work={work} />
      ) : (
        <p role="status">{error || t("휴대폰을 여는 중…", "正在打开手机…")}</p>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<StoryPlayer />);
