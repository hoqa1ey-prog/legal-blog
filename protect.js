/* Photo protection: render the portrait as a CSS background (no image file, no right-click save),
   block drag/long-press, hide it when the window loses focus, watermark handled in CSS. */
(function(){
  function whenReady(fn){ if(document.readyState !== "loading"){ fn(); } else { document.addEventListener("DOMContentLoaded", fn); } }
  function applyUri(uri){
    if(!uri){ return; }
    document.querySelectorAll("[data-portrait]").forEach(function(el){
      el.style.backgroundImage = 'url("' + uri + '")';
    });
  }
  function getUri(cb){
    if(window.SITE_PORTRAIT){ cb(window.SITE_PORTRAIT); return; }
    fetch("config.js").then(function(r){ return r.text(); }).then(function(t){
      var m = t.match(/data:image\/[a-zA-Z]+;base64,[A-Za-z0-9+/=]+/);
      cb(m ? m[0] : null);
    }).catch(function(){ cb(null); });
  }
  whenReady(function(){
    getUri(applyUri);
    document.querySelectorAll("[data-portrait], .portrait, .pt").forEach(function(el){
      el.addEventListener("contextmenu", function(e){ e.preventDefault(); });
      el.addEventListener("dragstart", function(e){ e.preventDefault(); });
    });
    function hide(){ document.documentElement.classList.add("hide-media"); }
    function show(){ document.documentElement.classList.remove("hide-media"); }
    window.addEventListener("blur", hide);
    window.addEventListener("focus", show);
    document.addEventListener("visibilitychange", function(){ if(document.hidden){ hide(); } else { show(); } });
    document.addEventListener("keyup", function(e){
      if(e.key === "PrintScreen" || e.keyCode === 44){
        try{ if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(" "); } }catch(_){}
        hide(); setTimeout(show, 1200);
      }
    });
  });
})();
