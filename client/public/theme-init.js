(function () {
  var theme = null;
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") theme = saved;
  } catch (e) {}
  if (!theme) {
    theme =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  }
  document.documentElement.setAttribute("data-theme", theme);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta)
    meta.setAttribute("content", theme === "dark" ? "#19070c" : "#f8e3dd");

  // The startup screen plays once per visit, only on a plain visit to the home
  // page, and never under reduced motion. Any input skips it.
  var root = document.documentElement;
  var seen = true;
  try {
    seen = sessionStorage.getItem("started") === "1";
    sessionStorage.setItem("started", "1");
  } catch (e) {}
  if (
    seen ||
    location.pathname !== "/" ||
    location.hash ||
    !window.matchMedia ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  root.setAttribute("data-boot", "");
  var skips = ["pointerdown", "keydown", "wheel", "touchstart"];
  function done() {
    root.removeAttribute("data-boot");
    skips.forEach(function (type) {
      removeEventListener(type, done);
    });
  }
  skips.forEach(function (type) {
    addEventListener(type, done, { passive: true });
  });
  document.addEventListener("animationend", function (event) {
    // Leave time for the windows, the Dock and Bit to arrive.
    if (event.animationName === "boot-out") setTimeout(done, 1500);
  });
})();
