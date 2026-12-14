// Google Analytics 4 — القانون على السبورة
// بعد إنشاء خاصية GA4 المجانية، ضع Measurement ID الذي يبدأ بـ G- بين علامتي التنصيص في السطر التالي.
// مثال الشكل فقط: const GA_MEASUREMENT_ID = "G-XXXXXXXXXX";
const GA_MEASUREMENT_ID = "G-RZMV1VFXVY";
(function () {
  if (!/^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID)) return;
  window.dataLayer = window.dataLayer || [];
  function gtag(){ window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", GA_MEASUREMENT_ID);
  var script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_MEASUREMENT_ID);
  document.head.appendChild(script);
})();
