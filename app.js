(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Recently Added: the 10 latest additions to the site, newest first. When adding a video,
  // put its id at the front and drop the last one so the list stays at 10.
  // Started 2026-12-14 from the list as it stood; only additions from then on go on top.
  const RECENT = [
    "OeLNyuzkoWk", // Natalie Spooner, PWHL Mic'd Up (added Dec 21)
    "h46uarjMW2A", // Laura Stacey, PWHL Mic'd Up (added Dec 14)
    // The list as it was before Dec 14:
    "DfiFoUkskId", // FINNEAS, My Moon My Man (Rush Edit)
    "NOvIw8rBK4Q", // FINNEAS, My Moon My Man (Live at CSHF 2026)
    "drH_PRk8ZLc", // City and Colour & Ruby Waters, Ahead by a Century
    "IyofZbgsK6I", // Alexisonfire, Push the River
    "ja00jqBMMNg", // How To Survive, Piper Alpha
    "OKdxK88mY9Y", // TIFF Festival Wrap-up 2026
    "1252813794", // Range, Ferrari Luce
  ];
  // The looping desk background behind Contact (was Vimeo 1070847122), now a silent file on R2.
  const BG_VIDEO = { src: "https://laddybuck-media.laddybuck-media.workers.dev/site/contact-desk-loop.mp4",
                     poster: "https://laddybuck-media.laddybuck-media.workers.dev/site/contact-desk-loop.jpg" };
  // Featured Work, in Sam's running order; anything else marked featured follows.
  const FEATURED_ORDER = [
    "OKdxK88mY9Y", // TIFF Festival Wrap-up 2026
    "1155172349", // Making Canada's Team, 90-second trailer
    "DfiFoUkskId", // FINNEAS rush edit (Instagram)
    "1046906735", // Roots Holiday Campaign
    "oWdTYfoq9t0", // Angine de Poitrine, Fabienk (Live at Polaris 2026)
    "bkhKxnd4tLM", // The Tragically Hip, Live at Massey Hall
    "988132243", // Make or Break series trailer
  ];
  // Docs & Editorial running order; Piper Alpha sits near the end.
  const DOCS_ORDER = [
    "LxCxw8BzRz8", // Her Story — Piper Gilles with Tessa Virtue
    "1155172349", // Making Canada's Team trailer
    "NwX9xmLkG64", // Beastie Boys: Full Interview, House Of Strombo
    "1130522611", // NSL — Sonia O'Neill
    "ja00jqBMMNg", // How To Survive — Piper Alpha
    "ki6YXVRwCZw", // Making Canada's Team Episode 001
  ];
  // Kept elsewhere in the reel (Featured, project playlists) but not in Docs & Editorial.
  const DOCS_HIDE = ["988132243", "1130522112", "982096156", "GojZEmX1MLI", "IPZO-HTvW90", "ZP047oL_RVY"];
  // Not a doc by genre, but shown in Docs & Editorial too.
  const DOCS_EXTRA = ["NwX9xmLkG64"]; // Beastie Boys: Full Interview
  // Project playlists not shown in the sidebar (already covered by a Library section, e.g. Commercials & Social).
  // Videos that open a project playlist; the rest keep their order.
  // Podcasts: genre Podcast, plus long-form interviews that also live in another playlist.
  const PODCAST_EXTRA = ["y0ke3cnLKUU"]; // Tom Morello: Full Interview (The Strombo Show)
  const isPodcast = (t) => t.genre === "Podcast" || PODCAST_EXTRA.includes(t.vid);
  const PLAYLIST_LEAD = { "The-Strombo-Show": ["w5Rkm_dqm7A"] }; // John Prine, House of Strombo
  const PLAYLIST_HIDE = ["FACTOR-x-NATALIE-SPOONER", "HOW-TO-SURVIVE-SHOW", "OTHERANDFREELANCE"];
  // Music running order: Polaris 2026 first, then the Strombo sessions; anything else follows in data order.
  const MUSIC_ORDER = [
    "oWdTYfoq9t0", // Angine de Poitrine — Fabienk, Live at Polaris 2026
    "w5Rkm_dqm7A", // John Prine — House of Strombo
    "NOvIw8rBK4Q", // FINNEAS — My Moon My Man, Live at CSHF 2026
    "IyofZbgsK6I", // Alexisonfire — Push the River (music video, colourist)
    "ObntNul2CN0", // Billy Talent — House of Strombo
    "drH_PRk8ZLc", // City and Colour & Ruby Waters — Ahead by a Century, CSHF 2026
    "fD4rxj7-uO0", // Jacob Collier & Daniel Caesar — Best Part (Live)
  ];
  const EXTRA_FEATURED = ["ja00jqBMMNg", "NOvIw8rBK4Q", "IyofZbgsK6I"];
  // Commercials & Social running order: Range first, then the new spots; anything else follows in data order.
  const ADS_ORDER = [
    "1046906735", // Roots — Holiday Campaign
    "1252813794", // Range — Ferrari Luce (unlisted Vimeo, vertical)
    "msBJz8uT2V4", // Factor — Ernie Clement, Fuel Like Ernie (Kelly Armstrong cut)
    "1252812625", // HelloFresh — Hangry (unlisted Vimeo, vertical)
    "1252812624", // Canadian Tire — Olympics BTS, Gold Medal Game (unlisted Vimeo)
    "1252812623", // RBC — Top 3 (MPP) (unlisted Vimeo, vertical)
  ];
  // Kept elsewhere in the reel (Featured, CSHF, Contenu Français) but not in Commercials & Social.
  const ADS_HIDE = ["DfiFoUkskId", "747397469", "Ddz8vGfM7rZ", "Ddz-3ICBALA", "Dd0AmlfhINf"]; // FINNEAS rush edit, Wendy's Square Hunt, CSHF 2026 rush edits

  const LIBRARY = [
    { id: "featured", label: "Featured Work", ic: "★", test: (t) => FEATURED_ORDER.includes(t.vid) || EXTRA_FEATURED.includes(t.vid) },
    { id: "docs", label: "Docs & Editorial", ic: "▤", test: (t) => (/Documentary|Docuseries/.test(t.genre) || DOCS_EXTRA.includes(t.vid)) && !DOCS_HIDE.includes(t.vid) },
    { id: "music", label: "Music", ic: "♫", test: (t) => /Music/.test(t.genre) },
    { id: "live", label: "Live Events", ic: "◉", test: (t) => t.genre === "Live Event" },
    { id: "ads", label: "Commercials & Social", ic: "▣", test: (t) => /Commercial|Social/.test(t.genre) && !ADS_HIDE.includes(t.vid) },
    { id: "all", label: "All Projects", ic: "▦", test: () => true },
  ];

  const COLUMNS = [
    { key: "name", label: "Projects", width: "27%", sort: (t) => (t.client + " " + t.title).toLowerCase() },
    { key: "time", label: "Time", width: "6%", sort: (t) => toSec(t.time) },
    { key: "client", label: "Artist / Client", width: "14%", sort: (t) => t.client.toLowerCase() },
    { key: "cut", label: "Cut by", width: "12%", cls: "col-cut", sort: (t) => (t.cutBy || "Samuel Iannicelli").toLowerCase() },
    { key: "role", label: "Role", width: "9%", sort: (t) => t.role },
    { key: "genre", label: "Genre", width: "10%", cls: "col-genre", sort: (t) => t.genre },
    { key: "director", label: "Director", width: "11%", cls: "col-director", sort: (t) => t.director },
    { key: "agency", label: "Agency", width: "11%", cls: "col-director", sort: (t) => t.agency },
  ];

  const state = {
    data: null,
    source: "featured",
    query: "",
    sort: null,
    desc: false,
    view: "flow",
    list: [],
    sel: 0,
    playing: null, // { track, kind, player, iframe, paused }
    volume: 80,
  };

  function toSec(t) {
    if (!t) return 0;
    return t.split(":").reduce((a, b) => a * 60 + Number(b), 0);
  }
  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    sec = Math.floor(sec);
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
  }
  const isPortrait = (t) => t.kind === "instagram" || !!t.portrait;

  // ---------- Theme ----------
  function loadTheme() {
    let theme = null;
    try { theme = localStorage.getItem("lb-theme"); } catch (e) {}
    if (!theme) theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    applyTheme(theme);
  }
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $("theme").querySelector("span").textContent = theme === "dark" ? "Light" : "Dark";
    try { localStorage.setItem("lb-theme", theme); } catch (e) {}
  }

  // ---------- Sidebar ----------
  function renderSidebar() {
    const d = state.data;
    const count = (test) => d.tracks.filter(test).length;
    let h = `<div class="side-head">Library</div>`;
    for (const s of LIBRARY) {
      h += item(s.id, s.ic, s.label, count(s.test));
    }
    h += `<div class="side-head">Playlists</div>`;
    h += item("recent", "◷", "Recently Added", RECENT.length);
    h += item("podcasts", "◎", "Podcasts", count(isPodcast));
    h += item("micdup", "◉", "Mic'd Up", count((t) => t.genre === "Mic'd Up"));
    for (const p of d.projects) {
      if (PLAYLIST_HIDE.includes(p.slug)) continue;
      const n = count((t) => t.slug === p.slug);
      if (n) h += item("p:" + p.slug, "♪", p.name, n);
    }
    h += `<div class="side-head">laddybuck</div>`;
    h += item("contact", "✉", "Contact");
    $("sidebar").innerHTML = h;

    function item(id, ic, label, n) {
      return `<button class="side-item${state.source === id ? " on" : ""}" data-src="${esc(id)}">
        <span class="ic">${ic}</span><span class="label">${esc(label)}</span>${n != null ? `<span class="count">${n}</span>` : ""}</button>`;
    }
  }

  // ---------- Filtering / sorting ----------
  function computeList() {
    const d = state.data;
    let list;
    if (state.source === "recent") {
      list = RECENT.map((v) => d.tracks.find((t) => t.vid === v)).filter(Boolean);
    } else if (state.source === "podcasts") {
      list = d.tracks.filter(isPodcast);
    } else if (state.source === "micdup") {
      // Newest episode first: build order is oldest-first, so reverse it.
      list = d.tracks.filter((t) => t.genre === "Mic'd Up").reverse();
    } else if (state.source.startsWith("p:")) {
      const slug = state.source.slice(2);
      list = d.tracks.filter((t) => t.slug === slug);
      const lead = PLAYLIST_LEAD[slug] || [];
      if (lead.length) {
        const rank = (t) => { const i = lead.indexOf(t.vid); return i < 0 ? lead.length : i; };
        list.sort((a, b) => rank(a) - rank(b));
      }
    } else {
      const lib = LIBRARY.find((l) => l.id === state.source) || LIBRARY[LIBRARY.length - 1];
      list = d.tracks.filter(lib.test);
      if (lib.id === "docs") {
        const rank = (t) => { const i = DOCS_ORDER.indexOf(t.vid); return i < 0 ? DOCS_ORDER.length - 1.5 : i; };
        list.sort((a, b) => rank(a) - rank(b));
      }
      if (lib.id === "music") {
        const rank = (t) => { const i = MUSIC_ORDER.indexOf(t.vid); return i < 0 ? MUSIC_ORDER.length : i; };
        list.sort((a, b) => rank(a) - rank(b));
      }
      if (lib.id === "ads") {
        const rank = (t) => { const i = ADS_ORDER.indexOf(t.vid); return i < 0 ? ADS_ORDER.length : i; };
        list.sort((a, b) => rank(a) - rank(b));
      }
      if (lib.id === "all") {
        // All Projects leads with the Making Canada's Team trailer; the rest keep data order.
        const ALL_LEAD = ["1155172349"];
        const rank = (t) => { const i = ALL_LEAD.indexOf(t.vid); return i < 0 ? ALL_LEAD.length : i; };
        list.sort((a, b) => rank(a) - rank(b));
      }
      if (lib.id === "featured") {
        const rank = (t) => { const i = FEATURED_ORDER.indexOf(t.vid); return i < 0 ? FEATURED_ORDER.length + EXTRA_FEATURED.indexOf(t.vid) : i; };
        list.sort((a, b) => rank(a) - rank(b));
      }
    }
    const q = state.query.trim().toLowerCase();
    if (q) {
      list = d.tracks.filter((t) =>
        [t.client, t.title, t.project, t.genre, t.role, t.cutBy, t.director, t.agency, t.note].join(" ").toLowerCase().includes(q));
    }
    if (state.sort) {
      const col = COLUMNS.find((c) => c.key === state.sort);
      list = [...list].sort((a, b) => {
        const x = col.sort(a), y = col.sort(b);
        return (x > y ? 1 : x < y ? -1 : 0) * (state.desc ? -1 : 1);
      });
    }
    state.list = list;
    if (state.sel >= list.length) state.sel = 0;
  }

  // ---------- Track list ----------
  function renderHead() {
    $("thead").innerHTML = COLUMNS.map((c) =>
      `<th class="${c.cls || ""}${state.sort === c.key ? " sorted" + (state.desc ? " desc" : "") : ""}" style="width:${c.width}" data-key="${c.key}">${esc(c.label)}</th>`).join("");
  }
  function renderList() {
    const nowUid = state.playing && state.playing.track.uid;
    if (!state.list.length) {
      $("tbody").innerHTML = `<tr><td colspan="${COLUMNS.length}" class="empty">No projects match “${esc(state.query)}”.</td></tr>`;
      return;
    }
    $("tbody").innerHTML = state.list.map((t, i) => `
      <tr data-i="${i}" class="${i === state.sel ? "sel" : ""}">
        <td><div class="namecell">${t.thumb ? `<img src="${esc(t.thumb)}" alt="" loading="lazy">` : `<span class="ph"></span>`}
          <div><b>${t.uid === nowUid ? '<span class="nowplaying-dot">▶</span>' : ""}${esc(t.client)}</b><span class="dim">${esc(t.title)}</span></div></div></td>
        <td>${esc(t.time || "—")}</td>
        <td>${esc(t.client)}</td>
        <td class="col-cut">${esc(t.cutBy || "Samuel Iannicelli")}</td>
        <td>${esc(t.role)}</td>
        <td class="col-genre">${esc(t.genre)}</td>
        <td class="col-director">${esc(t.director)}</td>
        <td class="col-director">${esc(t.agency || "—")}</td>
      </tr>`).join("");
  }
  function scrollRowIntoView() {
    const row = $("tbody").querySelector(`tr[data-i="${state.sel}"]`);
    if (row) row.scrollIntoView({ block: "nearest" });
  }

  // ---------- Cover Flow ----------
  // Mirrored copy of the cover's thumbnail, drawn under it (see .cover .refl).
  const reflHtml = (t) => t.thumb ? `<div class="refl" style="background-image:url('${esc(t.thumb)}')" aria-hidden="true"></div>` : "";
  function renderFlow() {
    const track = $("flowTrack");
    const w = $("flow").clientWidth;
    const h = $("flowTrack").clientHeight;
    const cw = Math.max(200, Math.min(1100, w * 0.56, h * 1.3));
    track.style.setProperty("--cw", cw + "px");
    // Vertical covers are drawn 9:16 at this height, the same box they play in.
    track.style.setProperty("--ph", Math.max(240, Math.min(h - 70, cw * 0.5625 * 1.4)) + "px");
    // Keep a live player's cover node; rebuild the rest.
    const live = state.playing && track.querySelector(".cover.live");
    track.querySelectorAll(".cover:not(.live)").forEach((n) => n.remove());
    state.list.forEach((t, i) => {
      if (live && live.dataset.uid === t.uid) {
        live.dataset.i = i;
        return;
      }
      const el = document.createElement("div");
      el.className = "cover" + (isPortrait(t) ? " portrait" : "") + (t.kind === "instagram" ? " ig" : "");
      el.dataset.i = i;
      el.dataset.uid = t.uid;
      el.innerHTML = (t.thumb ? `<img src="${esc(t.thumb)}" alt="${esc(t.client + " — " + t.title)}" draggable="false">` : `<div class="noimg">${esc(t.client)}<br>${esc(t.title)}</div>`)
        + `<span class="play-badge"><svg viewBox="0 0 20 20"><path d="M6 3.5v13l11-6.5z"/></svg></span>` + reflHtml(t);
      track.appendChild(el);
    });
    layoutFlow();
    $("flowScroll").max = Math.max(0, state.list.length - 1);
    $("flowScroll").value = state.sel;
  }
  function layoutFlow() {
    const track = $("flowTrack");
    const cw = parseFloat(track.style.getPropertyValue("--cw")) || 400;
    track.querySelectorAll(".cover").forEach((el) => {
      const i = Number(el.dataset.i);
      const inList = state.list[i] && state.list[i].uid === el.dataset.uid;
      if (!inList) { el.style.opacity = 0; el.style.pointerEvents = "none"; return; }
      const off = i - state.sel;
      const a = Math.abs(off);
      let x, rot, z;
      if (off === 0) { x = 0; rot = 0; z = 0; }
      else { x = Math.sign(off) * (cw * 0.66 + (a - 1) * cw * 0.17); rot = -Math.sign(off) * 70; z = -cw * 0.45; }
      el.style.transform = `translateX(${x}px) translateZ(${z}px) rotateY(${rot}deg)`;
      el.style.zIndex = 100 - a;
      el.style.opacity = a > 7 ? 0 : 1;
      el.style.pointerEvents = a > 7 ? "none" : "";
      el.style.filter = off === 0 ? "none" : `brightness(${Math.max(0.35, 0.8 - a * 0.07)})`;
      el.classList.toggle("center", off === 0);
    });
    const t = state.list[state.sel];
    $("flowCaption").innerHTML = t ? `${esc(t.client)} — ${esc(t.title)}<small>${esc(t.project)}${t.note ? " · " + esc(t.note) : ""}</small>` : "";
    $("flowScroll").value = state.sel;
  }

  // ---------- Grid ----------
  function renderGrid() {
    stopPreview();
    $("grid").innerHTML = state.list.map((t, i) => `
      <button class="tile${isPortrait(t) ? " portrait" : ""}${i === state.sel ? " sel" : ""}" data-i="${i}">
        <div class="art">${t.thumb ? `<img src="${esc(t.thumb)}" alt="" loading="lazy">` : ""}</div>
        <b>${esc(t.client)}</b><span>${esc(t.title)}</span></button>`).join("");
  }

  // ---------- Grid hover preview: a tile plays muted while the pointer is over it ----------
  function previewSrc(t) {
    if (t.kind === "youtube") {
      return `https://www.youtube.com/embed/${t.vid}?autoplay=1&mute=1&controls=0&loop=1&playlist=${t.vid}` +
        `&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&cc_load_policy=0`;
    }
    if (t.kind === "vimeo") {
      return `https://player.vimeo.com/video/${t.vid}?${t.hash ? "h=" + t.hash + "&" : ""}background=1&autoplay=1&muted=1&loop=1`;
    }
    if (t.kind === "file") return t.src || t.vid;
    return null; // Instagram keeps its thumbnail.
  }
  let previewTimer = null;
  function startPreview(tile) {
    stopPreview();
    const t = state.list[Number(tile.dataset.i)];
    const src = t && previewSrc(t);
    if (!src) return;
    // Short delay so sweeping the mouse across the grid doesn't spin up every player.
    previewTimer = setTimeout(() => {
      const art = tile.querySelector(".art");
      if (t.kind === "file") {
        // R2 video: a muted <video> plays straight from the file.
        const v = document.createElement("video");
        v.className = "preview";
        v.src = src; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
        v.addEventListener("playing", () => v.classList.add("on"), { once: true });
        art.appendChild(v);
        return;
      }
      const f = document.createElement("iframe");
      f.className = "preview" + (t.kind === "youtube" ? " yt" : "");
      f.src = src;
      f.allow = "autoplay; encrypted-media";
      f.tabIndex = -1;
      f.title = "";
      // YouTube paints its title bar for the first moments; wait it out before fading in.
      f.onload = () => setTimeout(() => f.classList.add("on"), t.kind === "youtube" ? 1400 : 350);
      art.appendChild(f);
    }, 180);
  }
  function stopPreview() {
    clearTimeout(previewTimer);
    $("grid").querySelectorAll(".preview").forEach((f) => f.remove());
  }

  // ---------- Bio / Contact ----------
  function renderPage(which) {
    const d = state.data;
    // One page (Contact): short bio plus how to get in touch, over the laddybuck.me desktop video.
    const body = `<p>Editor and post-producer cutting docuseries, live events, music and commercial work, from Olympic docuseries for CBC Sports to TIFF's 2026 festival wrap-up and the Canadian Songwriters Hall of Fame on Prime Video.</p>
         <p>For edit, post-production and colour enquiries: <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></p>`;
    const bg = `<div class="page-bg"><video src="${BG_VIDEO.src}" poster="${BG_VIDEO.poster}" autoplay muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1"></video></div>`;
    $("page").classList.toggle("has-bg", !!bg);
    $("page").innerHTML = bg + `<div class="page-card">
      <h1>Sam(uel) Iannicelli</h1><div class="roles">${esc(d.roles)}</div>${body}
      <div class="links"><a href="mailto:${esc(d.email)}">Email</a><a href="${esc(d.instagram)}" target="_blank" rel="noopener">Instagram</a><a href="${esc(d.vimeo)}" target="_blank" rel="noopener">Vimeo</a><a href="https://laddybuck.me" target="_blank" rel="noopener">laddybuck.me</a></div>
    </div>`;
  }

  // ---------- Views ----------
  function setView(view) {
    state.view = view;
    document.querySelectorAll(".viewswitch button").forEach((b) => b.classList.toggle("on", b.dataset.view === view));
    const page = state.source === "bio" || state.source === "contact";
    $("flow").hidden = page || view !== "flow";
    $("grid").hidden = page || view !== "grid";
    $("page").hidden = !page;
    $("stage").style.display = view === "list" && !page ? "none" : "";
    document.querySelector(".splitter").style.display = (view === "list" && !page) || page ? "none" : "";
    // Bio and Contact fill the whole area: no video list underneath.
    $("list").style.display = page ? "none" : "";
    document.body.classList.toggle("page-mode", page);
    if (view === "flow") renderFlow();
    if (view === "grid") renderGrid();
  }

  function refresh() {
    computeList();
    renderSidebar();
    renderHead();
    renderList();
    if (state.source === "bio" || state.source === "contact") renderPage(state.source);
    setView(state.view);
    renderStatus();
  }

  function renderStatus() {
    const n = state.list.length;
    $("status").textContent = `laddybuck · Samuel Iannicelli · ${n} ${n === 1 ? "video" : "videos"}${n ? ` · ${state.sel + 1}/${n}` : ""}`;
  }

  function select(i, opts = {}) {
    if (!state.list.length) return;
    i = Math.max(0, Math.min(state.list.length - 1, i));
    const changed = i !== state.sel;
    state.sel = i;
    if (changed && state.playing && state.list[i].uid !== state.playing.track.uid && !opts.keepPlaying) stop();
    $("tbody").querySelectorAll("tr").forEach((tr) => tr.classList.toggle("sel", Number(tr.dataset.i) === i));
    $("grid").querySelectorAll(".tile").forEach((el) => el.classList.toggle("sel", Number(el.dataset.i) === i));
    layoutFlow();
    scrollRowIntoView();
    renderStatus();
    if (!state.playing) showIdle(state.list[i]);
  }

  // ---------- Playback ----------
  function showIdle(t) {
    $("lcd").classList.add("idle");
    $("lcdTitle").textContent = t ? `${t.client} — ${t.title}` : "Samuel Iannicelli";
    $("lcdSub").textContent = t ? `${t.project} · ${t.role}` : "Editor, Post-Producer";
    $("lcdElapsed").textContent = "0:00";
    $("lcdRemain").textContent = t && t.time ? "-" + t.time : "--:--";
    setProgress(0);
  }
  function setProgress(f) {
    f = Math.max(0, Math.min(1, f || 0));
    $("lcdFill").style.width = f * 100 + "%";
    $("lcdKnob").style.left = f * 100 + "%";
  }

  function play(i) {
    stopPreview();
    if (i != null) select(i, { keepPlaying: true });
    const t = state.list[state.sel];
    if (!t) return;
    if (state.playing && state.playing.track.uid === t.uid) {
      togglePause();
      return;
    }
    stop();
    if (state.view !== "flow") setView("flow");
    const cover = $("flowTrack").querySelector(`.cover[data-uid="${CSS.escape(t.uid)}"]`);
    if (!cover) return;
    cover.classList.add("live");
    cover.innerHTML = `<div id="playerHost"></div>`;
    const host = cover.firstElementChild;
    const p = { track: t, kind: t.kind, player: null, paused: false, cover };
    state.playing = p;

    if (t.kind === "youtube" && window.YT && YT.Player) {
      p.player = new YT.Player(host, {
        videoId: t.vid,
        width: "100%", height: "100%",
        // Captions off by default: cc_load_policy alone is ignored when the viewer's YouTube
        // account has captions on, so the captions module is also unloaded once playback starts.
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, cc_load_policy: 0, iv_load_policy: 3, origin: location.origin },
        events: {
          onReady: (e) => { e.target.setVolume(state.volume); e.target.playVideo(); },
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.PLAYING && !p.captionsOff) {
              try { e.target.unloadModule("captions"); e.target.unloadModule("cc"); } catch (err) {}
              p.captionsOff = true;
            }
            if (e.data === YT.PlayerState.ENDED) next(true);
            p.paused = e.data === YT.PlayerState.PAUSED;
            syncPlayButton();
          },
        },
      });
    } else if (t.kind === "vimeo" && window.Vimeo) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://player.vimeo.com/video/${t.vid}?${t.hash ? "h=" + t.hash + "&" : ""}autoplay=1&badge=0&title=0&byline=0&portrait=0`;
      iframe.allow = "autoplay; fullscreen; picture-in-picture";
      host.replaceWith(iframe);
      p.player = new Vimeo.Player(iframe);
      p.player.setVolume(state.volume / 100).catch(() => {});
      p.player.on("ended", () => next(true));
      p.player.on("pause", () => { p.paused = true; syncPlayButton(); });
      p.player.on("play", () => { p.paused = false; syncPlayButton(); });
    } else if (t.kind === "file") {
      // Local media (web proxy in media/), played with a plain HTML5 video.
      const video = document.createElement("video");
      video.src = t.src || t.vid;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = "auto";
      if (t.thumb) video.poster = t.thumb;
      video.volume = state.volume / 100;
      host.replaceWith(video);
      p.player = video;
      video.addEventListener("ended", () => next(true));
      video.addEventListener("pause", () => { p.paused = true; syncPlayButton(); });
      video.addEventListener("play", () => { p.paused = false; syncPlayButton(); });
      // python http.server ignores Range requests, so a plain URL can't seek. If the file isn't
      // seekable, pull it once as a blob (the web proxies are ~40 MB) and swap it in where it was.
      video.addEventListener("loadedmetadata", () => {
        if (p.blobUrl || (video.seekable.length && video.seekable.end(0) > 0)) return;
        p.blobUrl = "pending";
        fetch(t.vid).then((r) => r.blob()).then((b) => {
          if (state.playing !== p) return;
          const at = video.currentTime, wasPaused = video.paused;
          p.blobUrl = URL.createObjectURL(b);
          video.src = p.blobUrl;
          video.currentTime = at;
          if (!wasPaused) video.play().catch(() => {});
        }).catch(() => {});
      });
      video.play().catch(() => {});
    } else {
      const iframe = document.createElement("iframe");
      iframe.src = t.kind === "instagram" ? `https://www.instagram.com/reel/${t.vid}/embed` : `https://www.youtube.com/embed/${t.vid}?autoplay=1`;
      iframe.allow = "autoplay; fullscreen; encrypted-media";
      iframe.scrolling = "no";
      host.replaceWith(iframe);
    }
    layoutFlow();
    $("lcdTitle").textContent = `${t.client} — ${t.title}`;
    $("lcdSub").textContent = `${t.project} · ${t.role}`;
    document.body.classList.add("playing");
    $("lcd").classList.remove("idle");
    renderList();
    tick();
  }

  function stop() {
    const p = state.playing;
    if (!p) return;
    try { if (p.kind === "youtube" && p.player && p.player.destroy) p.player.destroy(); } catch (e) {}
    try { if (p.kind === "vimeo" && p.player) p.player.destroy(); } catch (e) {}
    try { if (p.kind === "file" && p.player) { p.player.pause(); p.player.removeAttribute("src"); p.player.load(); } } catch (e) {}
    try { if (p.blobUrl && p.blobUrl !== "pending") URL.revokeObjectURL(p.blobUrl); } catch (e) {}
    const t = p.track;
    p.cover.classList.remove("live");
    p.cover.innerHTML = (t.thumb ? `<img src="${esc(t.thumb)}" alt="" draggable="false">` : `<div class="noimg">${esc(t.client)}</div>`)
      + `<span class="play-badge"><svg viewBox="0 0 20 20"><path d="M6 3.5v13l11-6.5z"/></svg></span>` + reflHtml(t);
    state.playing = null;
    document.body.classList.remove("playing");
    renderList();
    showIdle(state.list[state.sel]);
  }

  function togglePause() {
    const p = state.playing;
    if (!p || !p.player) return;
    if (p.kind === "youtube" && p.player.getPlayerState) {
      p.player.getPlayerState() === YT.PlayerState.PLAYING ? p.player.pauseVideo() : p.player.playVideo();
    } else if (p.kind === "vimeo") {
      p.player.getPaused().then((paused) => (paused ? p.player.play() : p.player.pause()));
    } else if (p.kind === "file") {
      p.player.paused ? p.player.play().catch(() => {}) : p.player.pause();
    }
  }
  function syncPlayButton() {
    document.body.classList.toggle("playing", !!state.playing && !state.playing.paused);
  }

  function next(auto) {
    if (state.sel < state.list.length - 1) {
      const wasPlaying = !!state.playing;
      select(state.sel + 1);
      if (wasPlaying || auto) play();
    }
  }
  function prev() {
    if (state.sel > 0) {
      const wasPlaying = !!state.playing;
      select(state.sel - 1);
      if (wasPlaying) play();
    }
  }

  async function readTime() {
    const p = state.playing;
    if (!p || !p.player) return null;
    try {
      if (p.kind === "youtube" && p.player.getCurrentTime) return [p.player.getCurrentTime(), p.player.getDuration()];
      if (p.kind === "vimeo") return [await p.player.getCurrentTime(), await p.player.getDuration()];
      if (p.kind === "file") return [p.player.currentTime, p.player.duration || 0];
    } catch (e) {}
    return null;
  }
  async function tick() {
    const p = state.playing;
    if (!p) return;
    const tm = await readTime();
    if (tm && tm[1]) {
      $("lcdElapsed").textContent = fmt(tm[0]);
      $("lcdRemain").textContent = "-" + fmt(tm[1] - tm[0]);
      setProgress(tm[0] / tm[1]);
    }
    if (state.playing === p) setTimeout(tick, 400);
  }

  async function seek(frac) {
    const p = state.playing;
    if (!p || !p.player) return;
    const tm = await readTime();
    if (!tm || !tm[1]) return;
    const to = frac * tm[1];
    if (p.kind === "youtube") p.player.seekTo(to, true);
    if (p.kind === "vimeo") p.player.setCurrentTime(to);
    if (p.kind === "file") p.player.currentTime = to;
  }

  // ---------- Events ----------
  function bind() {
    $("sidebar").addEventListener("click", (e) => {
      const b = e.target.closest(".side-item");
      if (!b) return;
      stop();
      state.source = b.dataset.src;
      state.query = "";
      $("search").value = "";
      state.sel = 0;
      refresh();
      showIdle(state.source === "bio" || state.source === "contact" ? null : state.list[0]);
    });
    $("thead").addEventListener("click", (e) => {
      const th = e.target.closest("th");
      if (!th) return;
      const key = th.dataset.key;
      if (state.sort === key) state.desc = !state.desc;
      else { state.sort = key; state.desc = false; }
      stop();
      state.sel = 0;
      refresh();
    });
    $("tbody").addEventListener("click", (e) => {
      const tr = e.target.closest("tr[data-i]");
      if (tr) select(Number(tr.dataset.i));
    });
    $("tbody").addEventListener("dblclick", (e) => {
      const tr = e.target.closest("tr[data-i]");
      if (tr) play(Number(tr.dataset.i));
    });
    $("flowTrack").addEventListener("click", (e) => {
      const c = e.target.closest(".cover");
      if (!c || c.classList.contains("live")) return;
      const i = Number(c.dataset.i);
      if (i === state.sel) play();
      else select(i);
    });
    $("flowPrev").onclick = () => select(state.sel - 1);
    $("flowNext").onclick = () => select(state.sel + 1);
    $("flowScroll").oninput = (e) => select(Number(e.target.value));
    $("flow").addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) < 8 && Math.abs(e.deltaY) < 8) return;
      e.preventDefault();
      if (state.wheelLock) return;
      state.wheelLock = true;
      setTimeout(() => (state.wheelLock = false), 140);
      select(state.sel + (e.deltaX + e.deltaY > 0 ? 1 : -1));
    }, { passive: false });

    $("grid").addEventListener("click", (e) => {
      const b = e.target.closest(".tile");
      if (b) select(Number(b.dataset.i));
    });
    $("grid").addEventListener("pointerover", (e) => {
      const b = e.target.closest(".tile");
      if (b && !b.contains(e.relatedTarget)) startPreview(b);
    });
    $("grid").addEventListener("pointerout", (e) => {
      const b = e.target.closest(".tile");
      if (b && !b.contains(e.relatedTarget)) stopPreview();
    });
    $("grid").addEventListener("scroll", stopPreview, { passive: true });
    $("grid").addEventListener("dblclick", (e) => {
      const b = e.target.closest(".tile");
      if (b) play(Number(b.dataset.i));
    });

    $("play").onclick = () => play();
    $("next").onclick = () => next();
    $("prev").onclick = () => prev();
    $("volume").oninput = (e) => {
      state.volume = Number(e.target.value);
      const p = state.playing;
      if (!p || !p.player) return;
      if (p.kind === "youtube" && p.player.setVolume) p.player.setVolume(state.volume);
      if (p.kind === "vimeo") p.player.setVolume(state.volume / 100).catch(() => {});
      if (p.kind === "file") p.player.volume = state.volume / 100;
    };
    $("lcdBar").addEventListener("click", (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      seek((e.clientX - r.left) / r.width);
    });

    document.querySelectorAll(".viewswitch button").forEach((b) => (b.onclick = () => {
      if (state.source === "bio" || state.source === "contact") { state.source = "all"; refresh(); }
      if (b.dataset.view !== "flow") stop();
      setView(b.dataset.view);
    }));

    $("search").addEventListener("input", (e) => {
      state.query = e.target.value;
      stop();
      state.sel = 0;
      if (state.source === "bio" || state.source === "contact") state.source = "all";
      refresh();
      showIdle(state.list[0]);
    });

    $("theme").onclick = () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

    document.addEventListener("keydown", (e) => {
      if (e.target.matches("input[type=search]")) return;
      if (e.key === "ArrowRight") { select(state.sel + 1); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { select(state.sel - 1); e.preventDefault(); }
      else if (e.key === "ArrowDown") { select(state.sel + 1); e.preventDefault(); }
      else if (e.key === "ArrowUp") { select(state.sel - 1); e.preventDefault(); }
      else if (e.key === " " || e.key === "Enter") { play(); e.preventDefault(); }
    });

    bindSplitter();
    bindSideSizer();

    let rt;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => state.view === "flow" && renderFlow(), 120); });
  }

  // ---------- Resizable split (drag the bar between the video and the list) ----------
  // The list's height is what we remember; by default it shows the header plus one row.
  const ROW_H = 40, HEAD_H = 24;
  // Default: header plus six rows (about the split Sam picked), never more than ~30% of the window.
  const defaultListH = () => Math.min(HEAD_H + ROW_H * 6 + 2, Math.round(document.querySelector(".main").clientHeight * 0.3));
  function readSplit() {
    try { const v = Number(localStorage.getItem("lb-list-h")); return v > 0 ? v : defaultListH(); } catch (e) { return defaultListH(); }
  }
  function applySplit(listH, save) {
    const main = document.querySelector(".main");
    const bar = document.querySelector(".splitter");
    const total = main.clientHeight - bar.offsetHeight;
    listH = Math.max(HEAD_H, Math.min(listH, total - 180));
    $("stage").style.setProperty("--stage-h", Math.max(180, total - listH) + "px");
    state.listH = listH;
    if (save) { try { localStorage.setItem("lb-list-h", String(Math.round(listH))); } catch (e) {} }
    if (state.view === "flow" && state.data) renderFlow();
  }
  function bindSplitter() {
    const bar = document.querySelector(".splitter");
    const main = document.querySelector(".main");
    let startY = 0, startH = 0;
    const move = (e) => {
      const listH = startH - (e.clientY - startY);
      applySplit(listH, false);
    };
    const up = () => {
      document.body.classList.remove("resizing");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      applySplit(state.listH, true);
    };
    bar.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      startY = e.clientY;
      startH = state.listH;
      document.body.classList.add("resizing");
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    });
    // Double-click toggles between the default split and a half-and-half split.
    bar.addEventListener("dblclick", () => {
      const half = (main.clientHeight - bar.offsetHeight) / 2;
      applySplit(Math.abs(state.listH - defaultListH()) < 10 ? half : defaultListH(), true);
    });
    bar.setAttribute("role", "separator");
    bar.setAttribute("aria-orientation", "horizontal");
    bar.setAttribute("aria-label", "Drag to resize the video and list");
    bar.removeAttribute("aria-hidden");
    window.addEventListener("resize", () => applySplit(state.listH, false));
    applySplit(readSplit(), false);
  }

  // ---------- Resizable sidebar (drag the bar between the sidebar and the main area) ----------
  // Width lives in --side-w on .app; the mobile layout (<= 820px) ignores it via CSS.
  const SIDE_DEFAULT = 200, SIDE_MIN = 150, SIDE_MAX = 360;
  const clampSide = (w) => Math.max(SIDE_MIN, Math.min(SIDE_MAX, Math.round(w)));
  function readSideW() {
    try { const v = Number(localStorage.getItem("lb-side-w")); return v > 0 ? clampSide(v) : SIDE_DEFAULT; } catch (e) { return SIDE_DEFAULT; }
  }
  function applySideW(w, save) {
    w = clampSide(w);
    $("app").style.setProperty("--side-w", w + "px");
    state.sideW = w;
    if (save) { try { localStorage.setItem("lb-side-w", String(w)); } catch (e) {} }
  }
  function bindSideSizer() {
    const bar = $("vsplitter");
    if (!bar) return;
    let startX = 0, startW = 0, pendingX = null, raf = 0;
    const frame = () => {
      raf = 0;
      if (pendingX !== null) applySideW(startW + (pendingX - startX), false);
    };
    const move = (e) => {
      pendingX = e.clientX;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const up = () => {
      if (raf) { cancelAnimationFrame(raf); frame(); }
      document.body.classList.remove("resizing-x");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      applySideW(state.sideW, true);
      if (state.view === "flow" && state.data) renderFlow();
    };
    bar.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      startX = e.clientX;
      startW = $("sidebar").getBoundingClientRect().width;
      pendingX = null;
      document.body.classList.add("resizing-x");
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    });
    // Double-click resets to the default width.
    bar.addEventListener("dblclick", () => {
      applySideW(SIDE_DEFAULT, false);
      try { localStorage.removeItem("lb-side-w"); } catch (e) {}
      if (state.view === "flow" && state.data) renderFlow();
    });
    applySideW(readSideW(), false);
  }

  async function init() {
    loadTheme();
    state.data = await fetch("data.json").then((r) => r.json());
    bind();
    refresh();
    showIdle(state.list[0]);
  }

  init();
})();
