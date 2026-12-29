(function(){
  var hero = document.querySelector(".x-hero"); if (!hero) return;
  var V = ["current","a","b","c"], LBL = {current:"Current",a:"A",b:"B",c:"C"};
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var q = (new URLSearchParams(location.search).get("v") || "a").toLowerCase();
  if (V.indexOf(q) < 0) q = "a";

  // dust particles for C
  var dust = hero.querySelector(".hp-c__dust"), made = false;
  function makeDust(){ if (made || reduce) return; made = true;
    var n = innerWidth < 700 ? 10 : 18, h = "";
    for (var i = 0; i < n; i++) {
      var s = (1.5 + Math.random() * 2.5).toFixed(1), d = (16 + Math.random() * 14).toFixed(1);
      h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;--s:' + s + 'px;--d:' + d + 's;--dl:-' + (Math.random() * d).toFixed(1) + 's;--x:' + Math.round(Math.random() * 80 - 40) + 'px;--o:' + (.25 + Math.random() * .45).toFixed(2) + '"></i>';
    }
    dust.innerHTML = h; }
  var stage = hero.querySelector(".hp-b__stage");
  function size(){ var w = hero.offsetWidth, h = hero.offsetHeight;
    hero.style.setProperty("--rise", Math.round(h * 0.9) + "px");
    if (stage) stage.style.setProperty("--k", Math.max(w / 1440, (w < 921 ? h * 0.62 : h) / 800).toFixed(4)); }
  size(); addEventListener("resize", size, {passive: true});

  // parallax for C (transform only, rAF-throttled, only while hero visible)
  var layer = hero.querySelector(".hp-c"), inView = true, tick = false;
  function par(){ tick = false; if (hero.dataset.hp !== "c" || reduce || !inView) return;
    var y = Math.min(Math.max(-hero.getBoundingClientRect().top, 0), hero.offsetHeight);
    layer.style.transform = "translate3d(0," + (y * 0.22).toFixed(1) + "px,0)"; }
  addEventListener("scroll", function(){ if (!tick) { tick = true; requestAnimationFrame(par); } }, {passive: true});

  // pause when tab hidden or hero off-screen
  function pause(){ hero.classList.toggle("hp-paused", document.hidden || !inView); }
  document.addEventListener("visibilitychange", pause);
  if ("IntersectionObserver" in window) new IntersectionObserver(function(e){ inView = e[0].isIntersecting; pause(); }).observe(hero);

  // switcher
  var sw = document.createElement("div"); sw.className = "hp-sw"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Hero preview variant");
  sw.innerHTML = '<span class="hp-sw__l">Hero</span>' + V.map(function(v){ return '<button type="button" data-v="' + v + '">' + LBL[v] + '</button>'; }).join("");
  document.body.appendChild(sw);
  function set(v, push){ hero.dataset.hp = v;
    [].forEach.call(sw.querySelectorAll("button"), function(b){ b.setAttribute("aria-pressed", b.dataset.v === v); });
    if (v === "c") makeDust(); else layer.style.transform = "";
    par();
    if (push) { var u = new URL(location.href); u.searchParams.set("v", v); history.replaceState(null, "", u); } }
  sw.addEventListener("click", function(e){ var b = e.target.closest("button"); if (b) set(b.dataset.v, true); });
  set(q, false);
})();
