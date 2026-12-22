// UI language for the link version: Korean by default, Chinese with ?lang=zh.
// Story copy itself ships as separate data (work.json / work-zh.json); this
// only covers the handful of system labels patched for the Chinese entry.
export const isZh =
  typeof location !== "undefined" &&
  new URLSearchParams(location.search).get("lang") === "zh";
export const t = (ko: string, zh: string) => (isZh ? zh : ko);
