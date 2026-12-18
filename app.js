/* Builds the page from content.json. Edit content at /admin. */
fetch("content.json", { cache: "no-cache" }).then((r) => r.json()).then((S) => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // A photo, or a colored placeholder when src is empty
  const photo = (img, label, ratio) => {
    const has = img && img.src;
    const r = ratio || img?.ratio;
    const style = `--tone:${esc(img?.tone || "#555")};${r ? `aspect-ratio:${esc(r)}` : ""}`;
    return `<div class="ph ${has ? "" : "empty"}" style="${style}" data-label="${esc(label || "Photo coming soon")}">${has ? `<img src="${esc(img.src)}" alt="${esc(img.alt)}" loading="lazy">` : ""}</div>`;
  };

  const icons = {
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 2c-3.1 0-3.5 0-4.7.1-1.1.1-1.7.2-2.1.4-.5.2-.9.4-1.2.8-.4.3-.6.7-.8 1.2-.2.4-.3 1-.4 2.1-.1 1.2-.1 1.6-.1 4.7s0 3.5.1 4.7c.1 1.1.2 1.7.4 2.1.2.5.4.9.8 1.2.3.4.7.6 1.2.8.4.2 1 .3 2.1.4 1.2.1 1.6.1 4.7.1s3.5 0 4.7-.1c1.1-.1 1.7-.2 2.1-.4.5-.2.9-.4 1.2-.8.4-.3.6-.7.8-1.2.2-.4.3-1 .4-2.1.1-1.2.1-1.6.1-4.7s0-3.5-.1-4.7c-.1-1.1-.2-1.7-.4-2.1-.2-.5-.4-.9-.8-1.2-.3-.4-.7-.6-1.2-.8-.4-.2-1-.3-2.1-.4-1.2-.1-1.6-.1-4.7-.1zm0 3.4a4.4 4.4 0 110 8.8 4.4 4.4 0 010-8.8zm0 2a2.4 2.4 0 100 4.8 2.4 2.4 0 000-4.8zm5.6-3.2a1 1 0 110 2.1 1 1 0 010-2.1z"/></svg>',
    li: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9.5h4V21H3V9.5zm6.5 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4V9.5z"/></svg>'
  };
  const socials = `<a href="https://www.instagram.com/${esc(encodeURIComponent(S.instagram))}/" target="_blank" rel="noopener" aria-label="Instagram">${icons.ig}</a>` +
    (S.linkedin ? `<a href="${esc(S.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn">${icons.li}</a>` : "");
  $("heroSocial").innerHTML = socials;
  $("contactSocial").innerHTML = socials;

  $("heroBg").innerHTML = photo(S.hero.image, "");

  // Nav turns solid after the hero
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > innerHeight * 0.6);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Work grid + filters
  let active = "All";
  const renderFilters = () => {
    $("filters").innerHTML = ["All", ...S.categories]
      .map((c) => `<button type="button" data-cat="${esc(c)}" aria-pressed="${c === active}">${esc(c)}</button>`).join("");
  };
  const renderGrid = () => {
    $("grid").innerHTML = S.projects
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => active === "All" || p.category === active)
      .map(({ p, i }) => {
        const label = p.title || p.images[0]?.alt || "photo";
        const cap = p.link ? `<span class="cap"><span>View gallery ↗</span></span>` : "";
        const inner = `${photo(p.images[0], p.title, "3/4")}${cap}`;
        return p.link
          ? `<a class="tile" href="${esc(p.link)}" target="_blank" rel="noopener" aria-label="${esc(label)}">${inner}</a>`
          : `<button type="button" class="tile" data-i="${i}" aria-label="Open ${esc(label)}">${inner}</button>`;
      }).join("");
  };
  $("filters").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    active = b.dataset.cat;
    renderFilters();
    renderGrid();
  });
  renderFilters();
  renderGrid();

  // About + testimonials
  $("aboutImg").innerHTML = photo(S.about.image, "Portrait of Nancy");
  $("aboutIntro").textContent = S.about.intro;
  $("aboutPoints").innerHTML = S.about.points.map((t) => `<li>${esc(t)}</li>`).join("");
  $("aboutOutro").textContent = S.about.outro;
  for (const id of ["aboutEmail", "contactEmail"]) {
    $(id).textContent = S.email;
    $(id).href = "mailto:" + S.email;
  }
  $("testimonials").innerHTML = S.testimonials.map((t) =>
    `<div class="stars" aria-label="5 stars">★★★★★</div><blockquote>“${esc(t.quote)}”</blockquote><cite>${esc(t.name)}</cite><small>${esc(t.role)}</small>`).join("");

  // Inquiry form (Netlify Forms sends submissions to your email)
  $("f-service").insertAdjacentHTML("beforeend", S.services.map((s) => `<option>${esc(s)}</option>`).join(""));
  $("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target, status = $("status");
    status.textContent = "Sending...";
    try {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString()
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = "Thank you! I'll be in touch soon.";
    } catch {
      status.textContent = `That didn't go through. You can email me at ${S.email}.`;
    }
  });

  $("yr").textContent = new Date().getFullYear();

  // Lightbox gallery
  const lb = $("lightbox"), track = $("lbTrack");
  let idx = 0, count = 0;
  const go = (n) => {
    idx = Math.max(0, Math.min(count - 1, n));
    track.children[idx]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    $("lbCount").textContent = `${idx + 1} / ${count}`;
  };
  $("grid").addEventListener("click", (e) => {
    const t = e.target.closest("button.tile");
    if (!t) return;
    const p = S.projects[+t.dataset.i];
    $("lbTitle").textContent = p.title || "";
    $("lbTitle").hidden = true;
    $("lbText").textContent = p.text || "";
    $("lbText").hidden = !p.text;
    count = p.images.length;
    track.innerHTML = p.images.map((im, k) => `<div>${photo(im, `Photo ${k + 1}`)}</div>`).join("");
    lb.showModal();
    idx = 0;
    track.scrollLeft = 0;
    $("lbCount").textContent = `1 / ${count}`;
  });
  $("lbClose").addEventListener("click", () => lb.close());
  $("lbPrev").addEventListener("click", () => go(idx - 1));
  $("lbNext").addEventListener("click", () => go(idx + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") go(idx - 1);
    if (e.key === "ArrowRight") go(idx + 1);
  });
});

/* Keep the address as plain inframebynancy.com: menu links scroll without adding #section */
{
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  // If someone arrives on an old link like /#work, still jump there, then tidy the address
  // (leaves Netlify login links like #invite_token alone)
  const h = location.hash.slice(1);
  if (h && !h.includes("token") && !h.includes("=")) {
    history.replaceState(null, "", location.pathname + location.search);
    const go = () => document.getElementById(h)?.scrollIntoView();
    setTimeout(go, 300);
    addEventListener("load", () => setTimeout(go, 50));
  }
}
