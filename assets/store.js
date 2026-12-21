// melo store links + device redirect. Loaded in <head> by / and /android/.
//
// iPhone / iPad -> App Store.  Android -> Google Play.  Everything else -> the homepage.
// Add ?web to the address to see the homepage on a phone: getmelomusic.app/?web
(function () {
  var IOS_URL = "https://apps.apple.com/app/id6832818349";
  var PLAY_URL = "https://play.google.com/store/apps/details?id=com.svanski.melo";

  var ua = navigator.userAgent || "";
  var params = new URLSearchParams(location.search);

  function device() {
    if (/android/i.test(ua)) return "android";
    if (/iphone|ipad|ipod/i.test(ua)) return "ios";
    // iPads ask for desktop sites, so they say "Macintosh". No Mac has a touch screen.
    if (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return "ios";
    return "other";
  }

  // Search engines and link previews use phone user agents too. They must see the real
  // page, or the homepage drops out of search. (Cubot is an Android phone brand.)
  function isCrawler() {
    return /bot[\/\-;) ]|crawler|spider|google-inspectiontool|googleother|mediapartners|facebookexternalhit|lighthouse/i
      .test(ua.replace(/cubot/gi, ""));
  }

  // Someone tapping "home" on our own privacy or terms page wants the homepage.
  function cameFromMelo() {
    try { return !!document.referrer && new URL(document.referrer).host === location.host; }
    catch (e) { return false; }
  }

  // ?src=tiktok (or ?utm_source=tiktok) reaches Play Console as the install source.
  function clean(value) { return (value || "").replace(/[^\w.-]/g, "").slice(0, 40); }
  var source = clean(params.get("utm_source") || params.get("src"));
  var playUrl = PLAY_URL;
  if (source) {
    playUrl += "&referrer=" + encodeURIComponent(
      "utm_source=" + source + "&utm_medium=" + (clean(params.get("utm_medium")) || "web"));
  }

  var stores = { ios: IOS_URL, android: playUrl };
  var here = device();
  var isHome = location.pathname === "/" || location.pathname === "/index.html";

  if (stores[here] && !isCrawler() && !params.has("web") && !(isHome && cameFromMelo())) {
    openStore(stores[here]);
  } else if (!isHome) {
    location.replace("/" + location.search);
  }

  // Redirecting straight away stops the page loading and leaves a blank tab behind the
  // App Store. So let it load first (1.5 seconds at most): people coming back to the tab,
  // or in an in-app browser that blocks store links, get a real page with store buttons.
  function openStore(url) {
    var opened = false;
    function go() {
      if (opened) return;
      opened = true;
      location.replace(url);
    }
    window.addEventListener("load", function () { setTimeout(go, 50); });
    setTimeout(go, 1500);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-store]").forEach(function (a) {
      a.href = stores[a.getAttribute("data-store")];
    });
  });
})();
