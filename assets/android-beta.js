// melo Android beta settings, shared by /android/ and the homepage pill.
// Change these, push, and both pages update (GitHub Pages caches for ~10 minutes).
var BETA_STATE = "waitlist"; // "waitlist" or "open"
var GROUP_URL = "https://groups.google.com/g/melo-android-testers";
var OPTIN_URL = "https://play.google.com/apps/testing/com.loopdrop.player";      // Play Console > Testing > "Join on the web" link
var PLAY_URL = "https://play.google.com/store/apps/details?id=com.loopdrop.player"; // Play Store listing

// ---- No changes needed below. ----
(function () {
  var state = BETA_STATE === "open" ? "open" : "waitlist";
  document.documentElement.setAttribute("data-beta", state);

  // Where the visitor came from (?src=tiktok or ?utm_source=tiktok), passed on to
  // Google Play as install attribution and kept on links between melo pages.
  var params = new URLSearchParams(location.search);
  var source = (params.get("utm_source") || params.get("src") || "").replace(/[^\w.-]/g, "").slice(0, 40);

  function playLink(url) {
    if (!source || url.indexOf("play.google.com/store/apps/details") < 0) return url;
    var referrer = "utm_source=" + source + "&utm_medium=" + (params.get("utm_medium") || "web").replace(/[^\w.-]/g, "").slice(0, 40);
    return url + (url.indexOf("?") < 0 ? "?" : "&") + "referrer=" + encodeURIComponent(referrer);
  }

  var links = { group: GROUP_URL, optin: OPTIN_URL, play: playLink(PLAY_URL) };

  function apply() {
    document.querySelectorAll("[data-link]").forEach(function (a) {
      var url = links[a.getAttribute("data-link")];
      if (url) a.href = url;
    });
    document.querySelectorAll("[data-keep-query]").forEach(function (a) {
      if (location.search) a.href = a.getAttribute("href").split("?")[0] + location.search;
    });
    document.querySelectorAll("[data-" + state + "-text]").forEach(function (el) {
      el.textContent = el.getAttribute("data-" + state + "-text");
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply);
  else apply();
})();
