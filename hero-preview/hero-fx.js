(function(){
  var hero = document.querySelector(".x-hero"); if (!hero) return;
  var V = ["current","a","b","c","d"], LBL = {current:"Current",a:"A",b:"B",c:"C",d:"D"};
  var q = (new URLSearchParams(location.search).get("v") || "a").toLowerCase();
  if (V.indexOf(q) < 0) q = "a";

  function size(){ hero.style.setProperty("--hw", hero.offsetWidth + "px"); hero.style.setProperty("--hh", hero.offsetHeight + "px"); }
  size(); addEventListener("resize", size, {passive: true});
  if ("ResizeObserver" in window) new ResizeObserver(size).observe(hero);

  // pause when tab hidden or hero off-screen
  var inView = true;
  function pause(){ hero.classList.toggle("hp-paused", document.hidden || !inView); }
  document.addEventListener("visibilitychange", pause);
  if ("IntersectionObserver" in window) new IntersectionObserver(function(e){ inView = e[0].isIntersecting; pause(); }).observe(hero);

  // switcher
  var sw = document.createElement("div"); sw.className = "hp-sw"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Hero preview variant");
  sw.innerHTML = '<span class="hp-sw__l">Hero</span>' + V.map(function(v){ return '<button type="button" data-v="' + v + '">' + LBL[v] + '</button>'; }).join("");
  document.body.appendChild(sw);
  // on mobile the pill sits top-right, just under the sticky header
  var hdr = document.querySelector(".x-header, header"), tk = false;
  function place(){ tk = false; if (hdr) sw.style.setProperty("--hp-top", Math.max(0, Math.round(hdr.getBoundingClientRect().bottom)) + 8 + "px"); }
  place(); addEventListener("scroll", function(){ if (!tk) { tk = true; requestAnimationFrame(place); } }, {passive: true}); addEventListener("resize", place, {passive: true});
  document.addEventListener("click", function(){ setTimeout(place, 350); }, true);

  function set(v, push){ hero.dataset.hp = v;
    [].forEach.call(sw.querySelectorAll("button"), function(b){ b.setAttribute("aria-pressed", b.dataset.v === v); });
    if (push) { var u = new URL(location.href); u.searchParams.set("v", v); history.replaceState(null, "", u); } }
  sw.addEventListener("click", function(e){ var b = e.target.closest("button"); if (b) set(b.dataset.v, true); });
  set(q, false);
})();
