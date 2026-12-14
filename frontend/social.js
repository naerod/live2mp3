/* social.js — briques réutilisables : identité, avatars, likes, commentaires.
   Utilisé par la vitrine (modale album) et la page profil. Vanilla JS, aucun
   framework. Thème/langue pilotés par localStorage (l2m-theme / l2m-lang). */
const L2M = (function () {
  const TXT = {
    fr: {
      comments: "Commentaires", write_ph: "Partagez votre avis sur ce concert, les morceaux…",
      publish: "Publier", reply: "Répondre", reply_ph: "Votre réponse…",
      edit: "Modifier", del: "Supprimer", save: "Enregistrer", cancel: "Annuler",
      sort_top: "Top", sort_new: "Récents",
      login_comment: "Connectez-vous pour commenter", login: "Connexion",
      edited: "modifié", deleted_c: "[commentaire supprimé]",
      more_comments: "Voir plus de commentaires", more_replies: "Voir plus de réponses",
      no_comments: "Aucun commentaire pour l'instant. Soyez le premier !",
      confirm_del: "Supprimer ce commentaire ?", like: "J'aime", liked: "Aimé",
      now: "à l'instant", min: "min", h: "h", d: "j", login_like: "Connectez-vous pour aimer",
      view_profile: "Voir le profil", language: "Langue", logout: "Déconnexion", show_prod: "Afficher la prod", show_preprod: "Afficher la préprod",
      theme_dark: "Mode sombre", theme_light: "Mode clair", back: "Retour",
      published_by: "Publié par",
      follow: "Suivre", following: "Suivi", unfollow: "Ne plus suivre",
      login_follow: "Connectez-vous pour suivre",
      notify_on: "Notifications activées", notify_off: "Notifications coupées",
      role_user: "Simple utilisateur", role_gestionnaire: "Gestionnaire", role_admin: "Admin",
      role_supporter: "Soutien",
      followers: "abonnés", posts: "posts",
      notifications: "Notifications", settings: "Paramètres",
      notif_empty: "Aucune notification pour l'instant.",
      notif_new: "Nouveau post de", notif_mark_all: "Tout marquer comme lu",
      notif_like_post: "a aimé votre publication",
      notif_like_comment: "a aimé votre commentaire",
      notif_comment_post: "a commenté votre publication",
      notif_reply_comment: "a répondu à votre commentaire",
      notif_see_all: "Voir toutes les notifications",
      notif_admin_action: "Action administrateur",
      notif_role_now: "Vous êtes désormais",
      notif_role_now_neutral: "Votre rôle est désormais",
      notif_role_by: "par",
      notif_draft_tag: "Brouillon en cours",
      prep_download: "Téléchargement", prep_audio: "Analyse audio", prep_silences: "Repérage des transitions",
      prep_transcription: "Transcription IA", prep_llm: "Découpage IA", prep_running: "Préparation en cours",
      prep_stalled: "Préparation interrompue : cliquez pour relancer", prep_error: "Préparation en échec : cliquez pour relancer",
      notif_render_tag: "Rendu en cours", notif_render_queued: "En attente",
      notif_render_paused: "En pause",
      notif_render_msg: "Création de l'album en cours",
      notif_done_tag: "Rendu terminé",
      notif_done_msg: a => `Le rendu de l'album ${a} est terminé !`,
      notif_done_cta: "Cliquez ici pour accéder à sa page (non publiée)",
      notif_draft_msg: "Vous avez un import à terminer",
      // Phase 2 : le MP4 s'encode alors que l'album audio est déjà écoutable.
      notif_video_tag: "Rendu vidéo en cours",
      notif_video_msg: "Album audio prêt, la vidéo s'encode en arrière-plan",
      notif_vdone_tag: "Vidéo terminée",
      close: "Fermer", up_tag: "Envoi de vidéo", up_msg: "Vidéo en cours d'envoi",
      up_perm: "Envoi en pause : cliquez pour le reprendre",
      up_tag_import: "Import d'album", up_import_ready: "Fichiers reçus : cliquez pour compléter l'album",
      up_err: "Envoi interrompu : cliquez pour réessayer",
      up_saving: "Enregistrement de la vidéo…",
      up_done: a => `La vidéo de ${a} est importée !`,
      up_done_cta: "Cliquez ici pour ouvrir l'album", up_done_cta_recut: "Cliquez ici pour ouvrir l'éditeur",
      up_fail: "L'envoi de la vidéo a échoué : ",
      notif_vdone_msg: a => `La vidéo du concert ${a} est disponible.`,
    },
    en: {
      comments: "Comments", write_ph: "Share your thoughts on this show, the tracks…",
      publish: "Post", reply: "Reply", reply_ph: "Your reply…",
      edit: "Edit", del: "Delete", save: "Save", cancel: "Cancel",
      sort_top: "Top", sort_new: "New",
      login_comment: "Log in to comment", login: "Log in",
      edited: "edited", deleted_c: "[comment deleted]",
      more_comments: "Show more comments", more_replies: "Show more replies",
      no_comments: "No comments yet. Be the first!",
      confirm_del: "Delete this comment?", like: "Like", liked: "Liked",
      now: "just now", min: "min", h: "h", d: "d", login_like: "Log in to like",
      view_profile: "View profile", language: "Language", logout: "Log out", show_prod: "Show prod", show_preprod: "Show preprod",
      theme_dark: "Dark mode", theme_light: "Light mode", back: "Back",
      published_by: "Published by",
      follow: "Follow", following: "Following", unfollow: "Unfollow",
      login_follow: "Log in to follow",
      notify_on: "Notifications on", notify_off: "Notifications off",
      role_user: "User", role_gestionnaire: "Manager", role_admin: "Admin",
      role_supporter: "Supporter",
      followers: "followers", posts: "posts",
      notifications: "Notifications", settings: "Settings",
      notif_empty: "No notifications yet.",
      notif_new: "New post from", notif_mark_all: "Mark all as read",
      notif_like_post: "liked your post",
      notif_like_comment: "liked your comment",
      notif_comment_post: "commented on your post",
      notif_reply_comment: "replied to your comment",
      notif_see_all: "See all notifications",
      notif_admin_action: "Administrator action",
      notif_role_now: "You are now",
      notif_role_now_neutral: "Your role is now",
      notif_role_by: "by",
      notif_draft_tag: "Draft in progress",
      prep_download: "Downloading", prep_audio: "Audio analysis", prep_silences: "Finding transitions",
      prep_transcription: "AI transcription", prep_llm: "AI splitting", prep_running: "Preparing",
      prep_stalled: "Preparation stopped: click to restart", prep_error: "Preparation failed: click to restart",
      notif_render_tag: "Rendering", notif_render_queued: "Queued",
      notif_render_paused: "Paused",
      notif_render_msg: "Album creation in progress",
      notif_done_tag: "Render complete",
      notif_done_msg: a => `The render of ${a} is complete!`,
      notif_done_cta: "Click here to open its (unpublished) page",
      notif_draft_msg: "You have an import to finish",
      notif_video_tag: "Video render in progress",
      notif_video_msg: "Audio album ready, video encoding in the background",
      notif_vdone_tag: "Video ready",
      close: "Close", up_tag: "Video upload", up_msg: "Uploading video",
      up_perm: "Upload paused: click to resume",
      up_tag_import: "Album import", up_import_ready: "Files received: click to complete the album",
      up_err: "Upload interrupted: click to retry",
      up_saving: "Saving the video…",
      up_done: a => `The video of ${a} is imported!`,
      up_done_cta: "Click here to open the album", up_done_cta_recut: "Click here to open the editor",
      up_fail: "The video upload failed: ",
      notif_vdone_msg: a => `The video of ${a} is available.`,
    },
  };
  const LANG = () => localStorage.getItem("l2m-lang") || "fr";
  const t = (k) => (TXT[LANG()] || TXT.fr)[k] || k;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function hue(s) { let h = 0; for (const c of String(s || "?")) h = (h * 31 + c.charCodeAt(0)) % 360; return h; }

  function avatar(user, link) {
    const name = (user.display_name || user.username || "?").trim();
    let inner, style = "";
    if (user.avatar) {
      inner = `<img src="/avatar/${encodeURIComponent(user.username)}" alt="" loading="lazy">`;
    } else {
      // Avatar par défaut : pastel, teinte déterministe (initiale du pseudo).
      inner = esc(name.slice(0, 1).toUpperCase() || "?");
      const h = hue(user.username || name);
      style = ` style="background:hsl(${h},32%,74%);color:#2c2e36"`;
    }
    const av = `<span class="soc-avatar"${style}>${inner}</span>`;
    return (link !== false && user.username) ? `<a class="soc-avlink" href="/u/${encodeURIComponent(user.username)}">${av}</a>` : av;
  }

  // Avatar + pseudo cliquables (utilisé pour le posteur d'un album).
  function poster(user, prefix) {
    const name = esc(user.display_name || user.username || "?");
    const inner = `${avatar(user, false)}<span class="soc-poster-name">${name}</span>`;
    const wrap = user.username
      ? `<a class="soc-poster" href="/u/${encodeURIComponent(user.username)}">${inner}</a>`
      : `<span class="soc-poster">${inner}</span>`;
    return prefix ? `<span class="soc-poster-pre">${esc(prefix)}</span>${wrap}` : wrap;
  }

  // Récupère en un appel {username: {display_name, avatar}} pour une liste d'users.
  async function profiles(usernames) {
    const uniq = [...new Set((usernames || []).filter(Boolean))];
    if (!uniq.length) return {};
    try {
      return await api("GET", "/api/social/profiles?u=" + encodeURIComponent(uniq.join(",")));
    } catch (e) { return {}; }
  }

  /* ---------------- Thème & langue (partagés) ---------------- */
  function getTheme() { return document.documentElement.dataset.theme || localStorage.getItem("l2m-theme") || "dark"; }
  function applyTheme(x) { document.documentElement.dataset.theme = x; localStorage.setItem("l2m-theme", x); }
  function getLang() { return localStorage.getItem("l2m-lang") || "fr"; }
  // Bascule à 2 langues : FR et EN visibles, la langue active mise en avant.
  function langSeg(l) { return ["fr", "en"].map(c => `<span${c === l ? ' class="on"' : ""}>${c.toUpperCase()}</span>`).join(""); }
  function applyLang(l) { localStorage.setItem("l2m-lang", l); document.documentElement.lang = l; }

  /* ---------------- Fenêtre de choix d'import ---------------- */
  // Visible par tous : les visiteurs et les utilisateurs simples y voient le
  // rôle requis plutôt qu'un bouton absent (les droits réels restent côté API).
  function openImportChoice(rights, tx, opts) {
    const gest = !!(rights.is_gestionnaire || rights.is_admin);
    const anon = !rights.authenticated;
    document.getElementById("imp-choice-ovl")?.remove();
    const ovl = document.createElement("div");
    ovl.id = "imp-choice-ovl";
    ovl.className = "imp-choice-ovl";
    ovl.innerHTML = `<div class="imp-choice" role="dialog" aria-modal="true"></div>`;
    const box = ovl.querySelector(".imp-choice");
    document.body.appendChild(ovl);
    requestAnimationFrame(() => ovl.classList.add("show"));
    const close = () => { ovl.classList.remove("show"); setTimeout(() => ovl.remove(), 180); };
    ovl.onclick = e => { if (e.target === ovl) close(); };
    document.addEventListener("keydown", function onEsc(e) {
      if (e.key === "Escape") { close(); document.removeEventListener("keydown", onEsc); }
    });

    const chrome = (title, body, onBack) => `
      <button class="imp-choice-x icon-btn icon-only" title="${tx.close}"><span class="material-symbols-outlined">close</span></button>
      ${onBack ? `<button class="imp-choice-back icon-btn"><span class="material-symbols-outlined">arrow_back</span>${tx.back}</button>` : ""}
      <h2 class="imp-choice-h">${title}</h2>
      ${body}`;
    // Recâble les boutons communs après chaque rendu : le contenu de la
    // fenêtre est remplacé d'une étape à l'autre, pas empilé.
    const wire = (onBack) => {
      box.querySelector(".imp-choice-x").onclick = close;
      const back = box.querySelector(".imp-choice-back");
      if (back) back.onclick = onBack;
    };
    const card = (act, icon, t, d, locked) => `
      <button class="imp-card${locked ? " locked" : ""}" data-act="${act}"${locked ? " disabled" : ""}>
        <span class="material-symbols-outlined imp-card-ic">${icon}</span>
        <span class="imp-card-t">${t}</span>
        <span class="imp-card-d">${d}</span>
        ${locked ? `<span class="imp-card-lock"><span class="material-symbols-outlined">lock</span>${tx.need_role}</span>` : ""}
      </button>`;

    /* Étape 1 — quelle source de pistes. */
    function stepSource() {
      box.innerHTML = chrome(tx.title, `
        <div class="imp-choice-grid">
          ${card("manual", "upload_file", tx.manual_t, tx.manual_d, !gest)}
          ${card("tool", "auto_fix_high", tx.tool_t, tx.tool_d, !gest)}
        </div>
        <button class="imp-card imp-card-wide${gest ? "" : " locked"}" data-act="drafts"${gest ? "" : " disabled"}>
          <span class="material-symbols-outlined imp-card-ic">drafts</span>
          <span class="imp-card-t">${tx.drafts_t}</span>
          <span class="imp-card-d">${tx.drafts_d}</span>
        </button>
        ${gest ? "" : `<div class="imp-choice-note">
          <span class="material-symbols-outlined">info</span>
          <span>${anon ? tx.note_anon : tx.note_user}</span>
          ${anon ? `<a class="primary imp-choice-login" href="/outpost.goauthentik.io/start?rd=${encodeURIComponent(location.pathname)}">${tx.login}</a>` : ""}
        </div>`}`);
      wire(null);
      if (!gest) return;
      box.querySelectorAll(".imp-card").forEach(b => {
        b.onclick = () => {
          const act = b.dataset.act;
          if (act === "drafts") { close(); location.href = "/app/drafts"; }
          else if (act === "manual") stepKind();
          else stepTarget(act, "audio");
        };
      });
    }

    /* Étape 1 bis (import manuel) — audio ou vidéo : les deux n'aboutissent
       pas au même endroit sur un album existant (pistes MP3 ajoutées à la
       tracklist, ou vidéo du concert complet rattachée à l'album). */
    function stepKind() {
      box.innerHTML = chrome(tx.manual_t, `
        <p class="imp-choice-sub">${tx.kind_sub}</p>
        <div class="imp-choice-grid imp-grid-big">
          ${card("audio", "library_music", tx.audio_t, tx.audio_d)}
          ${card("video", "movie", tx.video_t, tx.video_d)}
        </div>`, stepSource);
      wire(stepSource);
      box.querySelectorAll(".imp-card").forEach(b => {
        b.onclick = () => stepTarget("manual", b.dataset.act);
      });
    }

    /* Étape 2 — album neuf, ou ajout à un album existant. */
    function stepTarget(mode, kind) {
      const isTool = mode === "tool";
      const isVideo = kind === "video";
      const back = isTool ? stepSource : stepKind;
      const title = isTool ? tx.tool_t : (isVideo ? tx.video_t : tx.audio_t);
      box.innerHTML = chrome(title, `
        <p class="imp-choice-sub">${isVideo ? tx.target_sub_video : tx.target_sub}</p>
        <div class="imp-choice-grid imp-grid-big">
          ${card("new", isVideo ? "video_library" : "library_music", tx.new_t,
                 isTool ? tx.new_d_tool : (isVideo ? tx.new_d_video : tx.new_d_manual))}
          ${card("existing", isVideo ? "video_call" : "playlist_add", tx.exist_t,
                 isTool ? tx.exist_d_tool : (isVideo ? tx.exist_d_video : tx.exist_d_manual))}
        </div>
        ${isTool ? `<button class="imp-card imp-card-wide" data-act="update">
          <span class="material-symbols-outlined imp-card-ic">published_with_changes</span>
          <span class="imp-card-t">${tx.update_t}</span>
          <span class="imp-card-d">${tx.update_d}</span>
        </button>` : ""}`, back);
      wire(back);
      box.querySelectorAll(".imp-card").forEach(b => {
        b.onclick = () => {
          if (b.dataset.act === "new") {
            close();
            if (isTool) location.href = "/app";
            else (opts.onImport || (() => { location.href = "/?import=1"; }))();
          } else {
            stepPick(b.dataset.act === "update" ? "update" : mode, kind);
          }
        };
      });
    }

    /* Étape 3 — choix de l'album de destination. */
    async function stepPick(mode, kind) {
      const isVideo = kind === "video";
      const isUpdate = mode === "update";
      const backPick = () => stepTarget(isUpdate ? "tool" : mode, kind);
      box.innerHTML = chrome(tx.pick_t, `
        <p class="imp-choice-sub">${isUpdate ? tx.update_pick_sub : isVideo ? tx.pick_sub_video : tx.pick_sub}</p>
        <div class="imp-pick-search">
          <span class="material-symbols-outlined">search</span>
          <input id="imp-pick-q" type="search" placeholder="${tx.pick_ph}" autocomplete="off">
        </div>
        <div class="imp-pick-list" id="imp-pick-list">
          <p class="imp-pick-empty">${tx.loading}</p>
        </div>`, backPick);
      wire(backPick);
      const list = box.querySelector("#imp-pick-list");
      let albums = [];
      try {
        albums = await api("GET", "/api/catalogue?sort=artist");
      } catch (e) {
        list.innerHTML = `<p class="imp-pick-empty">${tx.pick_err}</p>`;
        return;
      }
      const draw = (q) => {
        const needle = (q || "").trim().toLowerCase();
        const hits = albums.filter(a => !needle ||
          `${a.artist} ${a.title} ${a.date}`.toLowerCase().includes(needle));
        if (!hits.length) { list.innerHTML = `<p class="imp-pick-empty">${tx.pick_none}</p>`; return; }
        list.innerHTML = hits.map(a => `
          <button class="imp-pick-row" data-slug="${esc(a.slug)}">
            ${a.has_cover
              ? `<img class="imp-pick-cov" src="/cover/${encodeURIComponent(a.slug)}?v=${a.cover_v || 0}&w=320" alt="" loading="lazy">`
              : `<span class="imp-pick-cov ph"><span class="material-symbols-outlined">album</span></span>`}
            <span class="imp-pick-meta">
              <span class="imp-pick-t">${esc(a.title || a.slug)}</span>
              <span class="imp-pick-d">${esc([a.artist, a.date].filter(Boolean).join(" · "))}</span>
            </span>
            <span class="imp-pick-n">${a.tracks} ${a.tracks > 1 ? tx.tracks_p : tx.tracks_s}</span>
            ${a.published ? "" : `<span class="imp-pick-draft">${tx.unpublished}</span>`}
          </button>`).join("");
        list.querySelectorAll(".imp-pick-row").forEach(r => {
          r.onclick = () => {
            if (isUpdate) { stepUpdate(r.dataset.slug, kind); return; }
            close();
            // Vidéo : la fiche album ouvre sa fenêtre d'import vidéo. Pistes :
            // la page de gestion ouvre sa fenêtre d'ajout (lien ou MP3). Tout
            // se termine là, plutôt que de dupliquer les formulaires ici.
            const s = encodeURIComponent(r.dataset.slug);
            location.href = isVideo ? `/album/${s}?video=import`
              : `/app/album/${s}?add=${mode === "tool" ? "link" : "file"}`;
          };
        });
      };
      draw("");
      const q = box.querySelector("#imp-pick-q");
      q.oninput = () => draw(q.value);
      q.focus();
    }

    /* Étape 4 (mise à jour) — nouveau lien pour l'album choisi. */
    function stepUpdate(slug, kind) {
      box.innerHTML = chrome(tx.update_t, `
        <p class="imp-choice-sub">${tx.update_sub}</p>
        <div class="imp-pick-search">
          <span class="material-symbols-outlined">link</span>
          <input id="imp-upd-url" type="url" placeholder="https://…" autocomplete="off">
        </div>
        <div class="imp-choice-note">
          <span class="material-symbols-outlined">info</span>
          <span>${tx.update_warn}</span>
        </div>
        <p class="imp-pick-empty" id="imp-upd-err" hidden></p>
        <button class="primary" id="imp-upd-go" type="button">
          <span class="material-symbols-outlined">published_with_changes</span> ${tx.update_go}
        </button>`, () => stepPick("update", kind));
      wire(() => stepPick("update", kind));
      const url = box.querySelector("#imp-upd-url");
      const err = box.querySelector("#imp-upd-err");
      const go = box.querySelector("#imp-upd-go");
      go.onclick = async () => {
        err.hidden = true;
        go.disabled = true;
        try {
          const r = await fetch(`/api/albums/${encodeURIComponent(slug)}/replace-source`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: url.value.trim() }) });
          if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail || "HTTP " + r.status);
          close();
          location.href = `/app#${encodeURIComponent(slug)}`;
        } catch (e) {
          err.textContent = (e && e.message) || tx.pick_err;
          err.hidden = false;
          go.disabled = false;
        }
      };
      url.onkeydown = e => { if (e.key === "Enter") go.click(); };
      url.focus();
    }

    stepSource();
  }

  /* ---------------- Navigation instantanée (pré-rendu spéculatif) ----------------
     Chrome/Edge pré-rendent la page cible d'un lien interne au survol (eagerness
     « moderate ») : le clic affiche une page déjà prête, le coût réseau (tunnel
     Cloudflare) est donc payé AVANT le clic → ressenti instantané. Exclut les
     API, téléchargements, déconnexion et le flux d'auth. Sans effet sur
     Firefox/Safari (navigation normale, aucune régression). */
  function installSpeculationRules() {
    try {
      if (document.getElementById("l2m-speculation")) return;
      if (!HTMLScriptElement.supports || !HTMLScriptElement.supports("speculationrules")) return;
      const s = document.createElement("script");
      s.type = "speculationrules";
      s.id = "l2m-speculation";
      s.textContent = JSON.stringify({
        prerender: [{
          source: "document",
          eagerness: "moderate",
          where: { and: [
            { href_matches: "/*" },
            { not: { href_matches: "/api/*" } },
            { not: { href_matches: "/download/*" } },
            { not: { href_matches: "/outpost*" } },
            { not: { selector_matches: "[download]" } },
            { not: { selector_matches: "[data-noprerender]" } },
          ] },
        }],
      });
      document.head.appendChild(s);
    } catch (e) { /* non supporté : navigation classique */ }
  }

  /* ---------------- Header unifié ---------------- */
  /* ---------------- Pied de page (badge de version) ----------------
     Une seule implémentation pour tout le site : appelée par initHeader, donc
     présente sur chaque page, y compris le profil et le centre de
     notifications. Les pages n'ont plus à recoder ni styler ce bloc. */
  async function initFooter() {
    // Une page peut déjà porter son propre conteneur (#foot / #site-foot).
    let el = document.getElementById("site-foot") || document.getElementById("foot");
    if (!el) {
      el = document.createElement("footer");
      el.id = "site-foot";
      el.className = "site-foot";
      document.body.appendChild(el);
    }
    el.classList.add("site-foot");
    // Pages qui chargent naerod-ui : badge commun <naerod-version>, rangé dans le pied de page légal.
    if (document.querySelector('script[src*="/ui/header/v1.js"]')) {
      el.innerHTML = '<naerod-version env-src="/api/version"></naerod-version>';
      return null;
    }
    try {
      const v = await (await fetch("/api/version")).json();
      const cls = v.env === "prod" ? "" : "env-preprod";
      const commit = v.commit ? ` \u00b7 ${v.commit}` : "";
      el.innerHTML = `<a href="/changelog" class="badge ${cls}">v${v.version} \u00b7 ${v.env}${commit}</a>`;
      return v;
    } catch (e) { return null; }
  }

  async function initHeader(opts) {
    opts = opts || {};
    installSpeculationRules();
    const header = document.querySelector("header");
    if (!header) return {};
    header.innerHTML = `
      <a class="brand" href="/"><img class="brand-icon" src="/static/favicon.svg" alt="" width="24" height="24"> live2mp3</a>
      <div class="tools">
        <button id="import-btn" class="icon-btn" data-hk-aria="import"><span class="material-symbols-outlined" aria-hidden="true">library_add</span><span data-hk="import"></span></button>
        <button id="lang" class="icon-btn"><span id="lang-label" class="lang-seg" aria-hidden="true"></span></button>
        <button id="theme" class="icon-btn icon-only"><span class="material-symbols-outlined" aria-hidden="true"></span></button>
        <a id="login" class="icon-btn" style="display:none"><span class="material-symbols-outlined">login</span><span data-hk="login"></span></a>
        <div id="notif-bell" class="notif-bell" style="display:none"></div>
        <div id="usermenu" class="usermenu" style="display:none"></div>
      </div>`;

    const HT = {
      fr: { tool: "Outil", import: "Importer", login: "Connexion" },
      en: { tool: "Tool", import: "Import", login: "Log in" },
    };
    // Textes de la fenêtre de choix d'import (partagée par toutes les pages).
    const IT = {
      fr: {
        title: "Importer un album", close: "Fermer", back: "Retour",
        loading: "Chargement…",
        target_sub: "Ces pistes forment-elles un nouvel album, ou rejoignent-elles un album déjà en ligne ?",
        new_t: "Créer un nouvel album",
        new_d_manual: "Un album complet à partir des fichiers déposés.",
        new_d_tool: "Un concert entier, découpé piste par piste depuis le lien.",
        exist_t: "Ajouter à un album existant",
        exist_d_manual: "Pistes MP3 ajoutées à la suite d'un album ou d'une compilation.",
        exist_d_tool: "Un morceau isolé (featuring, invité) ajouté à une compilation existante.",
        pick_t: "Choisir l'album de destination",
        pick_sub: "La ou les pistes seront ajoutées à la fin de sa tracklist.",
        pick_ph: "Rechercher un album, un artiste…",
        pick_none: "Aucun album ne correspond.",
        pick_err: "Impossible de charger la liste des albums.",
        tracks_s: "piste", tracks_p: "pistes", unpublished: "Dépublié",
        manual_t: "Importer des fichiers",
        manual_d: "Pistes MP3 déjà découpées, ZIP ou vidéo — vous complétez les informations.",
        kind_sub: "Quel type de fichier importez-vous ?",
        audio_t: "Audio (MP3)",
        audio_d: "Des pistes MP3 déjà découpées, ou un ZIP.",
        video_t: "Vidéo (MP4, MOV…)",
        video_d: "La vidéo d'un concert, pour un nouvel album ou un album déjà en ligne.",
        target_sub_video: "Cette vidéo forme-t-elle un nouvel album, ou rejoint-elle un album déjà en ligne ?",
        new_d_video: "Des clips déjà découpés, un fichier par piste. Pour un concert complet à découper, utilisez « Découpe par l'IA ».",
        exist_d_video: "Le concert complet ajouté à un album existant : ses MP3 sont gardés, ou redécoupés depuis la vidéo.",
        pick_sub_video: "La vidéo sera ajoutée à cet album. Vous choisirez ensuite de garder ou de redécouper ses MP3.",
        tool_t: "Découpe par l'IA (lien ou fichier)",
        tool_d: "Collez un lien de captation OU téléversez un fichier complet : découpe, titres et métadonnées proposés par l'IA (setlist.fm).",
        update_t: "Mettre à jour un album existant",
        update_d: "Refaire un album depuis un nouveau lien, en repassant par l'éditeur : meilleure qualité, import raté, nouvelle version.",
        update_pick_sub: "Quel album faut-il refaire ? Ses titres sont conservés.",
        update_sub: "Collez le lien de la nouvelle source de cet album.",
        update_warn: "Les coupes actuelles seront effacées : vous les replacerez dans l'éditeur. Les MP3 et le MP4 en ligne ne changent qu'à la validation.",
        update_go: "Refaire l'album",
        drafts_t: "Brouillons",
        drafts_d: "Reprendre un import commencé mais jamais terminé.",
        need_role: "Réservé aux gestionnaires",
        note_user: "L'import d'albums est réservé aux comptes gestionnaires. Demandez cet accès à un administrateur.",
        note_anon: "L'import d'albums est réservé aux comptes gestionnaires. Connectez-vous avec un compte disposant de ce rôle.",
        login: "Se connecter",
      },
      en: {
        title: "Import an album", close: "Close", back: "Back",
        loading: "Loading…",
        target_sub: "Do these tracks make a new album, or do they join one that is already online?",
        new_t: "Create a new album",
        new_d_manual: "A complete album from the files you upload.",
        new_d_tool: "A whole concert, split track by track from the link.",
        exist_t: "Add to an existing album",
        exist_d_manual: "MP3 tracks appended to an album or a compilation.",
        exist_d_tool: "A single song (feature, guest) appended to an existing compilation.",
        pick_t: "Choose the destination album",
        pick_sub: "The track(s) will be appended to the end of its tracklist.",
        pick_ph: "Search an album, an artist…",
        pick_none: "No album matches.",
        pick_err: "Could not load the album list.",
        tracks_s: "track", tracks_p: "tracks", unpublished: "Unpublished",
        manual_t: "Import files",
        manual_d: "Already-split MP3 tracks, a ZIP or a video — you fill in the details.",
        kind_sub: "What kind of file are you importing?",
        audio_t: "Audio (MP3)",
        audio_d: "Already-split MP3 tracks, or a ZIP.",
        video_t: "Video (MP4, MOV…)",
        video_d: "A concert video, for a new album or an album that is already online.",
        target_sub_video: "Does this video make a new album, or does it join an album that is already online?",
        new_d_video: "Already-split clips, one file per track. For a full concert to split, use “AI splitting”.",
        exist_d_video: "The full concert added to an existing album: its MP3s are kept, or re-cut from the video.",
        pick_sub_video: "The video will be added to this album. You will then choose to keep or re-cut its MP3s.",
        tool_t: "AI splitting (link or file)",
        tool_d: "Paste a concert link OR upload a full file: splitting, titles and metadata proposed by AI (setlist.fm).",
        update_t: "Update an existing album",
        update_d: "Redo an album from a new link, going through the editor again: better quality, failed import, new version.",
        update_pick_sub: "Which album should be redone? Its titles are kept.",
        update_sub: "Paste the link of this album's new source.",
        update_warn: "The current cuts will be erased: you will place them again in the editor. The online MP3s and MP4 only change when you validate.",
        update_go: "Redo the album",
        drafts_t: "Drafts",
        drafts_d: "Resume an import that was started but never finished.",
        need_role: "Managers only",
        note_user: "Importing albums is restricted to manager accounts. Ask an administrator for this access.",
        note_anon: "Importing albums is restricted to manager accounts. Log in with an account holding that role.",
        login: "Log in",
      },
    };
    function refreshHeaderTexts() {
      const lang = getLang();
      const tx = HT[lang] || HT.fr;
      header.querySelectorAll("[data-hk]").forEach(el => { el.textContent = tx[el.dataset.hk] || ""; });
      // Le libellé texte est masqué en mobile : nom accessible explicite.
      header.querySelectorAll("[data-hk-aria]").forEach(el => el.setAttribute("aria-label", tx[el.dataset.hkAria] || ""));
      document.getElementById("lang-label").innerHTML = langSeg(lang);
      // Nom accessible = action proposée (le sélecteur est décoratif).
      document.getElementById("lang").setAttribute("aria-label", lang === "fr" ? "Switch to English" : "Passer en français");
      const themeIcon = document.querySelector("#theme .material-symbols-outlined");
      themeIcon.textContent = getTheme() === "dark" ? "dark_mode" : "light_mode";
      // Nom accessible = action proposée (l'icône seule est lue « dark_mode »).
      const themeLabel = getTheme() === "dark" ? t("theme_light") : t("theme_dark");
      const themeBtn = document.getElementById("theme");
      themeBtn.setAttribute("aria-label", themeLabel);
      themeBtn.title = themeLabel;
    }

    document.getElementById("theme").onclick = () => {
      applyTheme(getTheme() === "dark" ? "light" : "dark");
      refreshHeaderTexts();
    };
    document.getElementById("lang").onclick = () => {
      applyLang(getLang() === "fr" ? "en" : "fr");
      refreshHeaderTexts();
      if (opts.onLangChange) opts.onLangChange(getLang());
    };

    refreshHeaderTexts();

    // Un seul appel d'identité pour tout le header (droits + profil) : /api/me
    // et /api/social/me renvoyaient des infos redondantes, on ne garde que le
    // second (mêmes champs de droits désormais), ce qui retire un aller-retour
    // réseau — coûteux via le tunnel Cloudflare — à chaque navigation.
    let sm = { authenticated: false };
    try { sm = await me(); } catch (e) {}
    const meData = {
      authenticated: !!sm.authenticated, username: sm.username,
      can_download: !!sm.can_download, is_user: !!sm.is_user, is_gestionnaire: !!sm.is_gestionnaire, is_admin: !!sm.is_admin,
    };

    // Le bouton n'a de sens que connecté (visiteurs non concernés par l'import).
    // Proposer une pochette : tout compte connecté (règle 2026-11-05).
    document.getElementById("import-btn").style.display = meData.can_download ? "" : "none";
    document.getElementById("import-btn").onclick = () => {
      // `opts.rights` permet à la vitrine de refléter le mode « Voir en tant que ».
      const r = (opts.rights ? opts.rights() : null) || meData;
      openImportChoice(r, IT[getLang()] || IT.fr, opts);
    };

    const um = document.getElementById("usermenu");
    if (meData.authenticated) {
      ["login", "lang", "theme"].forEach(id => document.getElementById(id).style.display = "none");
      const bell = document.getElementById("notif-bell");
      if (bell) { bell.style.display = ""; notifBell(bell); }
      um.style.display = "";
      const extraItems = opts.extraItems ? (typeof opts.extraItems === "function" ? opts.extraItems(meData) : opts.extraItems) : [];
      userMenu(um, { username: sm.username, display_name: sm.display_name, avatar: sm.avatar, is_admin: !!sm.is_admin },
        { extraItems, onChange: k => {
          if (k === "lang") { refreshHeaderTexts(); if (opts.onLangChange) opts.onLangChange(getLang()); }
          if (opts.onMenuChange) opts.onMenuChange(k);
        }});
    } else {
      um.style.display = "none";
      const loginEl = document.getElementById("login");
      loginEl.href = loginUrl();
      loginEl.style.display = "";
    }

    // Pied de page : même bloc sur toutes les pages (cf. initFooter).
    if (opts.footer !== false) initFooter();

    return meData;
  }

  /* ---------------- Menu utilisateur (avatar déroulant) ---------------- */
  /* ── Registre des panels flottants (profil, notifs…) ─────────────────
     Chaque panel s'enregistre ici à sa création et appelle _closeAll(self)
     avant de s'ouvrir : ouvrir l'un ferme l'autre, jamais de superposition.
     Même mécanique que le bundle partagé shared/naerod/naerod-social.js. */
  const _panels = [];
  function _registerPanel(closeFn) { _panels.push(closeFn); }
  function _closeAll(except) { _panels.forEach((fn) => { if (fn !== except) fn(); }); }

  // mountEl doit avoir la classe .usermenu. opts.onChange(kind) après thème/langue.
  function userMenu(mountEl, meData, opts) {
    opts = opts || {};
    const uname = meData.username;
    // Bascule prod <-> préprod (même page) : réservée aux admins, comme « Voir en tant que ».
    const h = location.hostname, isPre = /^preprod[-.]/.test(h);
    const envLink = !meData.is_admin ? null : isPre ? `${location.protocol}//${h.replace(/^preprod[-.]/, "")}${location.pathname}${location.search}`
      : meData.is_admin && h.endsWith("naerod.com") ? `${location.protocol}//preprod-${h}${location.pathname}${location.search}` : null;
    mountEl.innerHTML = `
      <button class="um-trigger" aria-label="menu" aria-haspopup="true">${avatar(meData, false)}</button>
      <div class="um-pop" role="menu">
        <a class="um-head" href="/u/${encodeURIComponent(uname)}">${avatar(meData, false)}
          <div class="um-id"><div class="um-name">${esc(meData.display_name || uname)}</div>
            <div class="um-handle">@${esc(uname)}</div></div></a>
        <a class="um-item" href="/u/${encodeURIComponent(uname)}"><span class="material-symbols-outlined">account_circle</span><span data-k="profile"></span></a>
        <div class="um-sep"></div>
        <a class="um-item" href="/settings"><span class="material-symbols-outlined">settings</span><span data-k="settings"></span></a>
        <button class="um-item" data-act="lang"><span class="material-symbols-outlined">translate</span><span data-k="lang"></span><span class="um-val lang-seg" data-k="langval" aria-hidden="true"></span></button>
        <button class="um-item" data-act="theme"><span class="material-symbols-outlined" data-k="themeic"></span><span data-k="theme"></span></button>
        <div class="um-sep"></div>
        ${(opts.extraItems||[]).map((it,i)=>`<button class="um-item" data-extra="${i}"><span class="material-symbols-outlined">${it.icon}</span><span data-k="extra${i}">${it.label}</span></button>`).join("")}
        ${envLink ? `<a class="um-item um-env" href="${envLink}"><span class="material-symbols-outlined">${isPre ? "rocket_launch" : "science"}</span><span data-k="env"></span></a>` : ""}
        ${envLink || (opts.extraItems||[]).length ? `<div class="um-sep"></div>` : ""}
        <a class="um-item danger" href="/api/logout"><span class="material-symbols-outlined">logout</span><span data-k="logout"></span></a>
      </div>`;
    const trigger = mountEl.querySelector(".um-trigger");
    const set = (k, v) => { const el = mountEl.querySelector(`[data-k="${k}"]`); if (el) el.textContent = v; };
    function refresh() {
      const dark = getTheme() === "dark";
      set("profile", t("view_profile")); set("lang", t("language")); mountEl.querySelector('[data-k="langval"]').innerHTML = langSeg(getLang());
      set("settings", t("settings"));
      set("logout", t("logout")); set("env", t(isPre ? "show_prod" : "show_preprod")); set("themeic", dark ? "light_mode" : "dark_mode");
      set("theme", dark ? t("theme_light") : t("theme_dark"));
    }
    refresh();
    const _closeProfile = () => mountEl.classList.remove("open");
    _registerPanel(_closeProfile);
    trigger.onclick = (e) => {
      e.stopPropagation();
      const opening = !mountEl.classList.contains("open");
      if (opening) _closeAll(_closeProfile);
      mountEl.classList.toggle("open", opening);
    };
    document.addEventListener("click", (e) => { if (!mountEl.contains(e.target)) mountEl.classList.remove("open"); });
    mountEl.querySelector('[data-act="lang"]').onclick = () => {
      applyLang(getLang() === "fr" ? "en" : "fr"); refresh(); if (opts.onChange) opts.onChange("lang");
    };
    mountEl.querySelector('[data-act="theme"]').onclick = () => {
      applyTheme(getTheme() === "dark" ? "light" : "dark"); refresh(); if (opts.onChange) opts.onChange("theme");
    };
    (opts.extraItems||[]).forEach((it,i)=>{
      const btn=mountEl.querySelector(`[data-extra="${i}"]`);
      if(btn) btn.onclick=()=>{ if(it.onclick) it.onclick(); mountEl.classList.remove("open"); };
    });
    mountEl._refreshExtra=function(items){
      items.forEach((it,i)=>{ set("extra"+i, it.label); });
    };
  }

  function userLink(user) {
    const name = esc(user.display_name || user.username);
    return user.username ? `<a class="soc-user" href="/u/${encodeURIComponent(user.username)}">${name}</a>`
      : `<span class="soc-user">${name}</span>`;
  }

  function timeAgo(iso) {
    if (!iso) return "";
    const then = new Date(iso).getTime(); if (isNaN(then)) return "";
    const s = Math.floor((Date.now() - then) / 1000);
    if (s < 60) return t("now");
    if (s < 3600) return `${Math.floor(s / 60)} ${t("min")}`;
    if (s < 86400) return `${Math.floor(s / 3600)} ${t("h")}`;
    if (s < 2592000) return `${Math.floor(s / 86400)} ${t("d")}`;
    return new Date(iso).toLocaleDateString(LANG());
  }

  const loginUrl = () => "/outpost.goauthentik.io/start?rd=" + encodeURIComponent(location.pathname + location.search);

  let _me = null;
  function me() {
    if (!_me) _me = fetch("/api/social/me").then((r) => r.json()).catch(() => ({ authenticated: false }));
    return _me;
  }

  async function api(method, url, body) {
    const opt = { method, headers: {} };
    if (body !== undefined) { opt.headers["Content-Type"] = "application/json"; opt.body = JSON.stringify(body); }
    const r = await fetch(url, opt);
    if (!r.ok) throw Object.assign(new Error("http " + r.status), { status: r.status });
    return r.json();
  }

  /* ---------------- Bouton like ---------------- */
  async function likeButton(el, slug) {
    const meData = await me();
    const s = await fetch(`/api/social/albums/${slug}`).then((r) => r.json());
    let liked = s.liked, count = s.likes;
    function paint() {
      el.className = "soc-like" + (liked ? " on" : "");
      el.innerHTML = `<span class="material-symbols-outlined">favorite</span>
        <span class="n">${count}</span>`;
      el.title = meData.authenticated ? (liked ? t("liked") : t("like")) : t("login_like");
    }
    paint();
    el.onclick = async () => {
      if (!meData.authenticated) { location.href = loginUrl(); return; }
      el.disabled = true;
      try {
        const r = await api("POST", `/api/social/albums/${slug}/like`);
        liked = r.liked; count = r.likes; paint();
      } catch (e) { /* silencieux */ } finally { el.disabled = false; }
    };
  }

  /* ---------------- Bouton de suivi + cloche (façon X / YouTube) ----------------
     followButton(el, {type, id, label, state, onChange})
     - `state` (optionnel) : {following, notify, followers} déjà connu de la page,
       sinon récupéré via /api/social/follow-state ;
     - le bouton bascule Suivre → Suivi (+/✓) ; une fois suivi, une cloche
       apparaît (notifications on/off) — activer la cloche implique de suivre.
     - `onChange(state)` rappelé après chaque changement (compteur d'abonnés…). */
  async function followButton(el, opts) {
    const { type, id } = opts;
    const label = opts.label || "";
    const meData = await me();
    let st = opts.state;
    if (!st) {
      try {
        st = await api("GET", `/api/social/follow-state?target_type=${encodeURIComponent(type)}&target_id=${encodeURIComponent(id)}`);
      } catch (e) { st = { following: false, notify: false, followers: 0 }; }
    }
    const body = () => ({ target_type: type, target_id: id, target_label: label });

    function paint() {
      const bell = st.following ? `
        <button class="bell-btn${st.notify ? " on" : ""}" data-act="bell"
                title="${esc(st.notify ? t("notify_on") : t("notify_off"))}"
                aria-pressed="${st.notify}">
          <span class="material-symbols-outlined">${st.notify ? "notifications_active" : "notifications_off"}</span>
        </button>` : "";
      el.innerHTML = `
        <button class="follow-btn${st.following ? " following" : ""}" data-act="follow"
                title="${esc(st.following ? t("unfollow") : (meData.authenticated ? t("follow") : t("login_follow")))}">
          <span class="material-symbols-outlined">${st.following ? "check" : "add"}</span>
          <span class="follow-lbl">${st.following ? t("following") : t("follow")}</span>
        </button>${bell}`;
      wire();
    }
    function wire() {
      const fb = el.querySelector('[data-act="follow"]');
      const bb = el.querySelector('[data-act="bell"]');
      fb.onclick = async () => {
        if (!meData.authenticated) { location.href = loginUrl(); return; }
        fb.disabled = true;
        try { st = await api("POST", "/api/social/follow", body()); }
        catch (e) { if (e.status === 401) return (location.href = loginUrl()); }
        paint(); if (opts.onChange) opts.onChange(st);
      };
      if (bb) bb.onclick = async () => {
        bb.disabled = true;
        try { st = await api("PATCH", "/api/social/follow/notify", { ...body(), notify: !st.notify }); }
        catch (e) { bb.disabled = false; return; }
        paint(); if (opts.onChange) opts.onChange(st);
      };
    }
    paint();
    return { get: () => st };
  }

  // Badge de rôle (utilisateur / gestionnaire / admin) — affiché sur les profils.
  function roleBadge(role) {
    // Tout le monde porte un badge : l'absence de rôle = simple utilisateur.
    role = role || "user";
    const icon = role === "admin" ? "shield_person"
      : role === "gestionnaire" ? "manage_accounts"
      : role === "supporter" ? "crown" : "person";
    return `<span class="role-badge role-${role}"><span class="material-symbols-outlined">${icon}</span>${t("role_" + role)}</span>`;
  }

  const entityHref = (type, id) => `/${type}/${encodeURIComponent(id)}`;

  /* ---------------- Notifications (cloche header + centre) ---------------- */
  const NOTIF_ICON = { artist: "artist", festival: "festival", venue: "location_on", user: "person" };
  // Icône par type d'interaction (like / commentaire) — prime sur reason_type.
  const NOTIF_TYPE_ICON = { like_post: "favorite", like_comment: "favorite",
                            comment_post: "chat_bubble", reply_comment: "reply" };
  // Ligne « raison » selon le type : nouveau post d'une entité suivie, ou
  // interaction d'un utilisateur (nom porté par reason_label).
  function notifReason(n) {
    const who = `<b>${esc(n.reason_label)}</b>`;
    switch (n.type) {
      case "like_post": return `${who} ${t("notif_like_post")}`;
      case "like_comment": return `${who} ${t("notif_like_comment")}`;
      case "comment_post": return `${who} ${t("notif_comment_post")}`;
      case "reply_comment": return `${who} ${t("notif_reply_comment")}`;
      default: return `${t("notif_new")} ${who}`;
    }
  }
  // Rendu d'une notification (réutilisé par la cloche et la page centre).
  // Photos d'artistes en lazy-load : un seul appel groupé, repli silencieux
  // sur l'icône déjà en place si Deezer ne répond pas.
  async function loadArtistThumbs(root) {
    const slots = [...root.querySelectorAll(".notif-pic[data-artist]")];
    if (!slots.length) return;
    const ids = [...new Set(slots.map(s => s.dataset.artist))].join(",");
    let pics = {};
    try { pics = await api("GET", `/api/social/artist-pics?ids=${encodeURIComponent(ids)}`); }
    catch (e) { return; }
    slots.forEach(s => {
      const url = pics[s.dataset.artist];
      if (url) s.innerHTML = `<img src="${url}" alt="" referrerpolicy="no-referrer">`;
    });
  }

  function notifItem(n) {
    if (n.type === "draft_pending") return notifDraftItem(n);
    if (n.type === "render_running") return notifRenderItem(n);
    if (n.type === "render_done") return notifRenderDoneItem(n);
    if (n.type === "role_grant" || n.type === "role_revoke") return notifRoleItem(n);
    const icon = NOTIF_TYPE_ICON[n.type] || NOTIF_ICON[n.reason_type] || "notifications";
    return `<a class="notif-item${n.read ? "" : " unread"}" href="/album/${encodeURIComponent(n.slug)}" data-id="${n.id}">
      <span class="notif-ic material-symbols-outlined">${icon}</span>
      <span class="notif-body">
        <span class="notif-reason">${notifReason(n)}</span>
        <span class="notif-post">${esc(n.title)}${n.subtitle ? " · " + esc(n.subtitle) : ""}</span>
        <span class="notif-time">${timeAgo(n.created_at)}</span>
      </span>
      ${n.read ? "" : `<span class="notif-dot"></span>`}
    </a>`;
  }

  // Rappel « brouillon en cours » — synthétique (pas d'id, jamais marqué lu) :
  // il disparaît quand le brouillon est terminé ou supprimé. Mène directement à
  // l'éditeur, qui reprend la session là où elle s'était arrêtée.
  // Pas de classe `unread` ni de pastille : un rappel est un état permanent et
  // n'entre pas dans le compteur (cf. backend/notifications.py), l'afficher
  // comme « non lu » laisserait croire à un tout-marquer-lu défaillant.
  // Vignette d'artiste (Deezer) partagée par les entrées de rendu : l'id
  // canonique est déjà dans le manifest, la photo vient du cache de suggest.py.
  function artistThumb(n, fallbackIcon) {
    const id = n.reason_id;
    if (!id) return `<span class="notif-ic material-symbols-outlined">${fallbackIcon}</span>`;
    return `<span class="notif-ic notif-pic" data-artist="${esc(id)}">` +
           `<span class="material-symbols-outlined">${fallbackIcon}</span></span>`;
  }

  // Rendu en cours — entrée « silencieuse » : listée, jamais comptée, sans
  // pastille (cf. backend/notifications.py::render_activity).
  function notifRenderItem(n) {
    // Phase 2 : l'album audio est déjà livré, seule la vidéo travaille encore.
    // Le libellé doit le dire, sinon l'entrée laisse croire que l'album entier
    // est encore indisponible pendant les ~20 min d'encodage.
    const video = n.kind === "video";
    const state = n.state === "paused" ? t("notif_render_paused")
                : n.state === "queued" ? t("notif_render_queued")
                : video ? t("notif_video_tag") : t("notif_render_tag");
    const pct = n.pct == null ? "" :
      `<span class="notif-fmt">${Math.round(n.pct)} %</span>`;
    const tags = (n.formats || []).map(f => `<span class="notif-fmt">${f}</span>`).join("");
    return `<a class="notif-item notif-render${video ? " notif-video" : ""}" href="/app#${encodeURIComponent(n.slug)}">
      ${artistThumb(n, video ? "movie" : "sync")}
      <span class="notif-body">
        <span class="notif-draft-tag"><span class="material-symbols-outlined">${video ? "movie" : "sync"}</span>${esc(state)}${tags}${pct}</span>
        <span class="notif-reason">${esc(t(video ? "notif_video_msg" : "notif_render_msg"))}</span>
        <span class="notif-post">${esc(n.title)}${n.subtitle ? " · " + esc(n.subtitle) : ""}</span>
      </span>
    </a>`;
  }

  // Fin de rendu — vraie notification, comptée et marquable comme lue.
  // `video_done` est un type distinct : quand il arrive, l'album audio est déjà
  // publié/écouté depuis un moment, annoncer « l'album est prêt » une seconde
  // fois serait faux.
  function notifRenderDoneItem(n) {
    const video = n.type === "video_done";
    const dict = TXT[LANG()] || TXT.fr;
    const msg = video ? dict.notif_vdone_msg : dict.notif_done_msg;
    return `<a class="notif-item${n.read ? "" : " unread"}" href="/app/album/${encodeURIComponent(n.slug)}">
      ${artistThumb(n, video ? "movie" : "check_circle")}
      <span class="notif-body">
        <span class="notif-draft-tag"><span class="material-symbols-outlined">${video ? "movie" : "check_circle"}</span>${video ? t("notif_vdone_tag") : t("notif_done_tag")}</span>
        <span class="notif-reason">${esc(msg((n.subtitle ? n.subtitle + " — " : "") + n.title))}</span>
        <span class="notif-post">${esc(t("notif_done_cta"))}</span>
        <span class="notif-time">${timeAgo(n.created_at)}</span>
      </span>
      ${n.read ? "" : `<span class="notif-dot"></span>`}
    </a>`;
  }

  // Préparation d'un brouillon (téléchargement → repérage IA) : libellé de
  // l'étape en cours, partagé par la cloche et la page Brouillons.
  function prepLabel(p) {
    if (!p) return "";
    if (p.state === "stalled" || p.state === "error") return t("prep_" + p.state);
    const k = p.stage === "download" ? "download" : p.stage === "ai_markers"
      ? ({ silences: "silences", transcription: "transcription", llm: "llm" }[p.phase] || "running") : "audio";
    return t("prep_" + k);
  }
  const prepPct = p => p && p.state === "running" && p.pct != null ? Math.floor(p.pct) + " %" : "";

  function notifDraftItem(n) {
    const p = n.prep, run = p && p.state === "running";
    const tag = run ? `<span class="material-symbols-outlined">sync</span>${esc(t("prep_running"))}${prepPct(p) ? `<span class="notif-fmt">${prepPct(p)}</span>` : ""}`
                    : `<span class="material-symbols-outlined">pending</span>${t("notif_draft_tag")}`;
    return `<a class="notif-item notif-draft${run ? " notif-render" : ""}" href="/app#${encodeURIComponent(n.slug)}">
      <span class="notif-ic material-symbols-outlined">${run ? "sync" : "drafts"}</span>
      <span class="notif-body">
        <span class="notif-draft-tag">${tag}</span>
        <span class="notif-reason">${p ? esc(prepLabel(p)) : t("notif_draft_msg")}</span>
        <span class="notif-post">${esc(n.title)}${n.subtitle ? " · " + esc(n.subtitle) : ""}</span>
        <span class="notif-time">${timeAgo(n.created_at)}</span>
      </span>
    </a>`;
  }

  // Notification d'action administrateur (promotion / rétrogradation gestionnaire).
  // Non désactivable ; la promotion a un habillage « valorisant » (couleur dorée).
  function notifRoleItem(n) {
    const grant = n.type === "role_grant";
    const href = n.username ? `/u/${encodeURIComponent(n.username)}` : "/";
    const icon = grant ? "workspace_premium" : "remove_moderator";
    const roleLabel = t("role_" + (n.reason_id || "user"));
    const msg = grant
      ? `${t("notif_role_now")} <b>${esc(roleLabel)}</b> 🎉`
      : `${t("notif_role_now_neutral")} <b>${esc(roleLabel)}</b>`;
    return `<a class="notif-item notif-admin${grant ? " notif-grant" : ""}${n.read ? "" : " unread"}" href="${href}" data-id="${n.id}">
      <span class="notif-ic material-symbols-outlined">${icon}</span>
      <span class="notif-body">
        <span class="notif-admin-tag"><span class="material-symbols-outlined">shield_person</span>${t("notif_admin_action")}</span>
        <span class="notif-reason">${msg}</span>
        <span class="notif-post">${t("notif_role_by")} <b>${esc(n.reason_label)}</b></span>
        <span class="notif-time">${timeAgo(n.created_at)}</span>
      </span>
      ${n.read ? "" : `<span class="notif-dot"></span>`}
    </a>`;
  }

  // Cloche dans le header : compteur de non-lus + menu déroulant des récentes.
  async function notifBell(mountEl) {
    let unread = 0, open = false, primed = false, prepTimer = 0;
    mountEl.innerHTML = `
      <button class="nb-trigger icon-btn icon-only" aria-haspopup="true" aria-label="${esc(t("notifications"))}" title="${esc(t("notifications"))}">
        <span class="material-symbols-outlined">notifications</span>
      </button>
      <div class="nb-pop" role="menu" hidden></div>`;
    const trigger = mountEl.querySelector(".nb-trigger");
    const pop = mountEl.querySelector(".nb-pop");

    function paintBadge() {
      mountEl.querySelector(".nb-badge")?.remove();
      // Un import prêt à compléter compte comme une notification non lue.
      const n = unread + bgUpload.ready().length;
      if (n > 0) trigger.insertAdjacentHTML("beforeend",
        `<span class="nb-badge">${n > 99 ? "99+" : n}</span>`);
    }
    async function refreshCount() {
      const before = unread;
      try { unread = (await api("GET", "/api/social/notifications/count")).unread; }
      catch (e) { unread = 0; }
      paintBadge();
      // Une notification apparue pendant que l'utilisateur est ailleurs sur le
      // site mérite un signal : un rendu dure 20 min, personne ne surveille la
      // cloche. On ne signale que les fins de rendu — les interactions
      // sociales n'ont pas à interrompre.
      // Premier comptage = état au chargement : déjà annoncé (ou visible dans la
      // cloche), le rejouer à chaque page faisait clignoter les toasts.
      if (primed && unread > before) announceRenderDone();
      primed = true;
    }

    let announced = new Set();
    async function announceRenderDone() {
      let d = { items: [] };
      try { d = await api("GET", "/api/social/notifications?limit=5"); } catch (e) { return; }
      for (const n of d.items) {
        if ((n.type !== "render_done" && n.type !== "video_done")
            || n.read || announced.has(n.id)) continue;
        announced.add(n.id);
        renderToast(n);
      }
    }

    function renderToast(n) {
      const dict = TXT[LANG()] || TXT.fr;
      const video = n.type === "video_done";
      const who = (n.subtitle ? n.subtitle + " — " : "") + n.title;
      showToast({ icon: video ? "movie" : "check_circle",
        title: (video ? dict.notif_vdone_msg : dict.notif_done_msg)(who),
        sub: t("notif_done_cta"), href: `/app/album/${encodeURIComponent(n.slug)}` });
    }
    async function loadPop() {
      pop.innerHTML = `
        <div class="nb-head"><b>${t("notifications")}</b>
          <button class="nb-markall">${t("notif_mark_all")}</button></div>
        <div class="nb-uploads"></div>
        <div class="nb-list"><div class="soc-empty">…</div></div>
        <a class="nb-all" href="/notifications">${t("notif_see_all")}</a>`;
      let d = { items: [] };
      try { d = await api("GET", "/api/social/notifications?limit=8"); } catch (e) {}
      paintUploads();
      // Préparation en cours : on rafraîchit l'avancement tant que le panneau est ouvert.
      clearTimeout(prepTimer);
      if (d.items.some(n => n.prep && n.prep.state === "running"))
        prepTimer = setTimeout(() => { if (open) loadPop(); }, 8000);
      const list = pop.querySelector(".nb-list");
      list.innerHTML = d.items.length ? d.items.map(notifItem).join("")
        : `<div class="soc-empty">${t("notif_empty")}</div>`;
      loadArtistThumbs(list);
      pop.querySelector(".nb-markall").onclick = async (e) => {
        e.preventDefault(); e.stopPropagation();
        try { unread = (await api("POST", "/api/social/notifications/read", { all: true })).unread; }
        catch (e) {}
        paintBadge();
        // Un rappel de brouillon reste non lu : il n'est pas « lisible », seule
        // la fin (ou la suppression) de l'import le fait disparaître.
        list.querySelectorAll(".notif-item:not(.notif-draft):not(.notif-render)").forEach(el => {
          el.classList.remove("unread"); el.querySelector(".notif-dot")?.remove();
        });
      };
      list.querySelectorAll(".notif-item").forEach(el => {
        const id = parseInt(el.dataset.id, 10);
        if (!Number.isInteger(id)) return;
        el.addEventListener("click", () => {
          api("POST", "/api/social/notifications/read", { ids: [id] }).catch(() => {});
        });
      });
    }
    // Envois de vidéo en cours (côté navigateur) : en tête de liste, comme un
    // rendu ; un clic reprend un envoi en pause, sinon ouvre l'album.
    function paintUploads() {
      const box = pop.querySelector(".nb-uploads"); if (!box) return;
      // Simple progression : seuls les pourcentages changent, sinon l'entrée
      // serait recréée à chaque morceau et se déroberait sous le clic.
      const key = bgUpload.ready().map(r => r.token).join() + "|" + bgUpload.jobs().map(j => j.job.id + j.state).join();
      if (box.dataset.key === key) {
        bgUpload.jobs().forEach(({ job, frac }) => {
          const el = box.querySelector(`[data-up="${CSS.escape(job.id)}"] .notif-fmt`);
          if (el) el.textContent = Math.floor(frac * 100) + " %";
        });
        return;
      }
      box.dataset.key = key;
      box.innerHTML = bgUpload.ready().map(r => `<a class="notif-item notif-render" href="${esc(r.href)}">
          <span class="notif-ic material-symbols-outlined">library_add</span>
          <span class="notif-body">
            <span class="notif-draft-tag"><span class="material-symbols-outlined">task_alt</span>${esc(t("up_tag_import"))}</span>
            <span class="notif-reason">${esc(t("up_import_ready"))}</span>
            <span class="notif-post">${esc(r.title)}</span>
          </span>
        </a>`).join("") + bgUpload.jobs().map(({ job, frac, state }) => {
        const msg = state === "perm" ? t("up_perm") : state === "error" ? t("up_err")
                  : state === "save" ? t("up_saving") : t("up_msg");
        const imp = job.kind === "import";
        const href = imp ? `/?import=${job.token}` : `/app/album/${encodeURIComponent(job.slug)}`;
        return `<a class="notif-item notif-render" href="${href}" data-up="${esc(job.id)}" data-st="${state}">
          <span class="notif-ic material-symbols-outlined">${state === "send" || state === "save" ? "upload" : "pause_circle"}</span>
          <span class="notif-body">
            <span class="notif-draft-tag"><span class="material-symbols-outlined">upload</span>${esc(t(imp ? "up_tag_import" : "up_tag"))}<span class="notif-fmt">${Math.floor(frac * 100)} %</span></span>
            <span class="notif-reason">${esc(msg)}</span>
            <span class="notif-post">${esc(job.title)}${job.subtitle ? " · " + esc(job.subtitle) : ""}</span>
          </span>
        </a>`;
      }).join("");
      box.querySelectorAll("[data-st=perm],[data-st=error]").forEach(a => a.onclick = (e) => {
        e.preventDefault(); bgUpload.resume(a.dataset.up);
      });
    }
    bgUpload.subscribe(() => { paintBadge(); if (open) paintUploads(); });

    const _closeNotifs = () => { open = false; mountEl.classList.remove("open"); pop.hidden = true; };
    _registerPanel(_closeNotifs);
    trigger.onclick = (e) => {
      e.stopPropagation();
      open = !open;
      if (open) _closeAll(_closeNotifs);
      mountEl.classList.toggle("open", open); pop.hidden = !open;
      if (open) loadPop();
    };
    document.addEventListener("click", (e) => {
      if (!mountEl.contains(e.target)) { open = false; mountEl.classList.remove("open"); pop.hidden = true; }
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") _closeNotifs(); });
    await refreshCount();
    return { refresh: refreshCount };
  }

  /* ---------------- Widget commentaires ---------------- */
  /* `opts.coverId` bascule le widget sur le fil d'une pochette au lieu de celui
     de l'album. Les deux peuvent coexister (fil d'album + modale pochette), donc
     rien ici ne doit s'appuyer sur un id global. */
  async function comments(root, slug, opts) {
    const coverId = (opts || {}).coverId || null;
    const scope = coverId ? `&cover_id=${coverId}` : "";
    const meData = await me();
    let sort = "top", offset = 0, total = 0;

    root.classList.add("soc-wrap");
    root.innerHTML = `
      <div class="soc-head">
        <h3>${t("comments")}</h3>
        <div class="soc-sort">
          <button data-sort="top" class="active">${t("sort_top")}</button>
          <button data-sort="new">${t("sort_new")}</button>
        </div>
      </div>
      <div class="soc-compose-slot"></div>
      <div class="soc-list"></div>
      <div class="soc-more-slot"></div>`;

    const list = root.querySelector(".soc-list");
    const moreSlot = root.querySelector(".soc-more-slot");
    const composeSlot = root.querySelector(".soc-compose-slot");

    // Composer racine ou invite de connexion
    if (meData.authenticated) {
      composeSlot.innerHTML = composerHtml(t("write_ph"));
      wireComposer(composeSlot.firstElementChild, async (body) => {
        const c = await api("POST", `/api/social/albums/${slug}/comments`,
                            coverId ? { body, cover_id: coverId } : { body });
        c.reply_count = 0; c.replies = [];
        const emptyEl = list.querySelector(".soc-empty");
        if (emptyEl) emptyEl.remove();
        list.insertAdjacentHTML("afterbegin", commentHtml(c, c.id));
        total++;
      });
    } else {
      composeSlot.innerHTML = `<div class="soc-login-note">
        <span class="material-symbols-outlined">lock</span>${t("login_comment")}
        <a class="icon-btn" href="${loginUrl()}"><span class="material-symbols-outlined">login</span> ${t("login")}</a>
      </div>`;
    }

    root.querySelectorAll(".soc-sort button").forEach((b) => b.onclick = () => {
      if (b.dataset.sort === sort) return;
      sort = b.dataset.sort;
      root.querySelectorAll(".soc-sort button").forEach((x) => x.classList.toggle("active", x === b));
      offset = 0; list.innerHTML = ""; loadPage();
    });

    async function loadPage() {
      const d = await api("GET", `/api/social/albums/${slug}/comments?sort=${sort}&offset=${offset}&limit=20${scope}`);
      total = d.total;
      if (!d.comments.length && offset === 0) {
        list.innerHTML = `<div class="soc-empty">${t("no_comments")}</div>`;
      } else {
        list.insertAdjacentHTML("beforeend", d.comments.map((c) => commentHtml(c, c.id)).join(""));
      }
      offset += d.comments.length;
      moreSlot.innerHTML = offset < total
        ? `<button class="soc-more"><span class="material-symbols-outlined">expand_more</span> ${t("more_comments")}</button>` : "";
      const mt = moreSlot.querySelector(".soc-more");
      if (mt) mt.onclick = loadPage;
    }
    loadPage();

    /* --- rendu --- */
    function commentLikeHtml(c) {
      if (c.deleted) return `<div class="soc-clikes"></div>`;
      const likers = c.likers || [];
      const count = c.likes || 0;
      const liked = c.liked || false;
      const pills = likers.map((u) => {
        if (u.avatar) {
          return `<a class="soc-clika soc-avatar" href="/u/${encodeURIComponent(u.username)}" title="${esc(u.display_name)}"><img src="/avatar/${encodeURIComponent(u.username)}" alt="" loading="lazy"></a>`;
        }
        const h = hue(u.username);
        return `<a class="soc-clika soc-avatar" href="/u/${encodeURIComponent(u.username)}" title="${esc(u.display_name)}" style="background:hsl(${h},32%,74%);color:#2c2e36">${esc((u.display_name || u.username || "?").slice(0, 1).toUpperCase())}</a>`;
      }).join("");
      const extra = count > likers.length ? `<span class="soc-clikes-more">+${count - likers.length}</span>` : "";
      const likerRow = count > 0 ? `<div class="soc-cliker-row">${pills}${extra}</div>` : "";
      const title = meData.authenticated ? (liked ? t("liked") : t("like")) : t("login_like");
      return `<div class="soc-clikes" data-cid="${c.id}">
        ${likerRow}
        <button class="soc-clike-btn${liked ? " on" : ""}" data-act="clike" title="${esc(title)}">
          <span class="material-symbols-outlined">favorite</span>
        </button>
      </div>`;
    }
    function bodyHtml(c) {
      if (c.deleted) return `<div class="soc-body deleted">${t("deleted_c")}</div>`;
      const mention = c.reply_to ? `<span class="soc-mention">@${esc(c.reply_to)}</span> ` : "";
      return `<div class="soc-body">${mention}${esc(c.body)}</div>`;
    }
    function actionsHtml(c) {
      if (c.deleted) return "";
      const parts = [];
      if (meData.authenticated) parts.push(`<button data-act="reply"><span class="material-symbols-outlined">reply</span>${t("reply")}</button>`);
      if (meData.authenticated && c.username === meData.username)
        parts.push(`<button data-act="edit"><span class="material-symbols-outlined">edit</span>${t("edit")}</button>`);
      if (meData.authenticated && (c.username === meData.username || meData.is_moderator))
        parts.push(`<button data-act="del"><span class="material-symbols-outlined">delete</span>${t("del")}</button>`);
      return `<div class="soc-actions">${parts.join("")}</div>`;
    }
    function commentHtml(c, topId, isReply) {
      const byline = c.deleted
        ? `<div class="soc-byline"><span class="soc-dim">${t("deleted_c")}</span></div>`
        : `<div class="soc-byline">${avatar(c)} ${userLink(c)}
             <span class="soc-dim">· ${timeAgo(c.created_at)}${c.edited_at ? " · " + t("edited") : ""}</span></div>`;
      const repliesBlock = !isReply ? `
        <div class="soc-replies" data-top="${c.id}" data-shown="${(c.replies || []).length}" data-count="${c.reply_count || 0}">
          ${(c.replies || []).map((r) => commentHtml(r, c.id, true)).join("")}
        </div>
        <div class="soc-morereplies-slot" data-top="${c.id}">${
          (c.reply_count || 0) > (c.replies || []).length
            ? `<button class="soc-more" data-act="morereplies"><span class="material-symbols-outlined">expand_more</span> ${t("more_replies")}</button>` : ""
        }</div>` : "";
      return `<div class="soc-comment" data-cid="${c.id}" data-top="${topId}" data-user="${esc(c.username || "")}">
        <div class="soc-main">
          ${byline}
          ${bodyHtml(c)}
          <div class="soc-footer">
            ${actionsHtml(c)}
            ${commentLikeHtml(c)}
          </div>
          <div class="soc-sub"></div>
          ${repliesBlock}
        </div>
      </div>`;
    }

    /* --- délégation d'événements --- */
    list.addEventListener("click", async (e) => {
      const btn = e.target.closest("button"); if (!btn) return;
      const node = btn.closest(".soc-comment"); if (!node) return;
      const cid = node.dataset.cid;

      const act = btn.dataset.act;

      // Like commentaire
      if (act === "clike") {
        if (!meData.authenticated) { location.href = loginUrl(); return; }
        const likesEl = btn.closest(".soc-clikes");
        btn.disabled = true;
        try {
          const r = await api("POST", `/api/social/comments/${cid}/like`);
          const tmp = document.createElement("div");
          tmp.innerHTML = commentLikeHtml({ id: parseInt(cid, 10), deleted: false, likes: r.likes, liked: r.liked, likers: r.likers });
          likesEl.replaceWith(tmp.firstElementChild);
        } catch (err) {
          btn.disabled = false;
          if (err.status === 401) location.href = loginUrl();
        }
        return;
      }
      if (act === "reply") return openReply(node);
      if (act === "edit") return openEdit(node);
      if (act === "del") return doDelete(node);
      if (act === "morereplies") return loadMoreReplies(node.querySelector(".soc-replies") || node.closest(".soc-main").querySelector(".soc-replies"), btn);
    });

    function openReply(node) {
      const sub = node.querySelector(".soc-sub");
      if (sub.firstChild) { sub.innerHTML = ""; return; }
      sub.innerHTML = composerHtml(t("reply_ph"), true);
      const form = sub.firstElementChild;
      wireComposer(form, async (body) => {
        const r = await api("POST", `/api/social/albums/${slug}/comments`, { body, parent_id: parseInt(node.dataset.cid, 10) });
        const topId = node.dataset.top;
        const topNode = list.querySelector(`.soc-comment[data-cid="${topId}"]`);
        const rep = topNode.querySelector(".soc-replies");
        rep.insertAdjacentHTML("beforeend", commentHtml(r, topId, true));
        rep.dataset.shown = (parseInt(rep.dataset.shown, 10) + 1);
        sub.innerHTML = "";
      }, () => sub.innerHTML = "");
      form.querySelector("textarea").focus();
    }

    function openEdit(node) {
      const bodyEl = node.querySelector(".soc-body");
      const cur = bodyEl.querySelector(".soc-mention") ? bodyEl.textContent.replace(/^@\S+\s/, "") : bodyEl.textContent;
      const sub = node.querySelector(".soc-sub");
      sub.innerHTML = composerHtml("", true, cur.trim());
      const form = sub.firstElementChild;
      wireComposer(form, async (body) => {
        const r = await api("PATCH", `/api/social/comments/${node.dataset.cid}`, { body });
        const mention = r.reply_to ? `<span class="soc-mention">@${esc(r.reply_to)}</span> ` : "";
        bodyEl.innerHTML = mention + esc(r.body);
        const dim = node.querySelector(".soc-byline .soc-dim");
        if (dim && !dim.textContent.includes(t("edited"))) dim.textContent += " · " + t("edited");
        sub.innerHTML = "";
      }, () => sub.innerHTML = "");
      form.querySelector("textarea").focus();
    }

    async function doDelete(node) {
      if (!confirm(t("confirm_del"))) return;
      try {
        await api("DELETE", `/api/social/comments/${node.dataset.cid}`);
        node.querySelector(".soc-main .soc-byline").innerHTML = `<span class="soc-dim">${t("deleted_c")}</span>`;
        node.querySelector(".soc-body").outerHTML = `<div class="soc-body deleted">${t("deleted_c")}</div>`;
        const f = node.querySelector(".soc-footer"); if (f) f.remove();
      } catch (e) { /* silencieux */ }
    }

    async function loadMoreReplies(rep, btn) {
      const top = rep.dataset.top, shown = parseInt(rep.dataset.shown, 10);
      const d = await api("GET", `/api/social/comments/${top}/replies?offset=${shown}&limit=20`);
      rep.insertAdjacentHTML("beforeend", d.replies.map((r) => commentHtml(r, top, true)).join(""));
      rep.dataset.shown = shown + d.replies.length;
      if (parseInt(rep.dataset.shown, 10) >= parseInt(rep.dataset.count, 10)) btn.remove();
    }
  }

  /* --- composer réutilisable --- */
  function composerHtml(ph, small, value) {
    return `<form class="soc-composer${small ? " small" : ""}">
      <textarea placeholder="${esc(ph)}" maxlength="4000" required>${esc(value || "")}</textarea>
      <div class="row">
        <button type="submit" class="primary">${t(small && value !== undefined && value !== "" ? "save" : (small ? "publish" : "publish"))}</button>
        ${small ? `<button type="button" class="cancel">${t("cancel")}</button>` : ""}
      </div>
    </form>`;
  }
  function wireComposer(form, onSubmit, onCancel) {
    const ta = form.querySelector("textarea");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const body = ta.value.trim(); if (!body) return;
      const btn = form.querySelector('button[type="submit"]'); btn.disabled = true;
      try { await onSubmit(body); if (!form.classList.contains("small")) ta.value = ""; }
      catch (err) { btn.disabled = false; return; }
      btn.disabled = false;
    });
    const cancel = form.querySelector(".cancel");
    if (cancel && onCancel) cancel.onclick = onCancel;
  }

  /* ---------------- Autocomplétion à valeur canonique ----------------
     Le champ texte n'est qu'une aide à la saisie : la valeur retenue est
     l'**id** de l'entrée choisie dans la liste. Taper « dijon » sans choisir
     ne vaut rien — c'est ce qui force un formalisme unique. Le champ est donc
     remis à l'état choisi (ou vidé) dès qu'il perd le focus.

     mount(el, {endpoint, value:{id,label}, placeholder, icon, onPick})
     → { get() → {id,label}, clear() } */
  function autocomplete(el, opts) {
    const { endpoint, placeholder = "", icon = "", onPick } = opts;
    // `allowFree` : autorise une valeur saisie qui ne figure pas dans la liste
    // (id vide, libellé = texte tapé). Sert aux festivals, dont la liste
    // s'auto-construit — un festival inédit se crée en texte libre.
    const allowFree = !!opts.allowFree;
    let picked = opts.value && (opts.value.id || (allowFree && opts.value.label))
      ? { ...opts.value } : { id: "", label: "" };
    let items = [], active = -1, seq = 0, timer = null;

    el.classList.add("ac");
    el.innerHTML = `
      <div class="ac-field">
        ${icon ? `<span class="material-symbols-outlined ac-ic">${icon}</span>` : ""}
        <input type="text" autocomplete="off" role="combobox" aria-expanded="false"
               aria-autocomplete="list" placeholder="${esc(placeholder)}">
        <button type="button" class="ac-clear" tabindex="-1" aria-label="${esc(t("cancel"))}"
                style="display:${picked.id ? "flex" : "none"}">
          <span class="material-symbols-outlined">close</span></button>
      </div>
      <ul class="ac-list" role="listbox" hidden></ul>`;
    const input = el.querySelector("input");
    const list = el.querySelector(".ac-list");
    const clearBtn = el.querySelector(".ac-clear");
    input.value = picked.label || "";

    const close = () => { list.hidden = true; input.setAttribute("aria-expanded", "false"); active = -1; };
    function commit(entry) {
      picked = entry ? { id: entry.id, label: entry.label } : { id: "", label: "" };
      input.value = picked.label;
      clearBtn.style.display = (picked.id || picked.label) ? "flex" : "none";
      close();
      if (onPick) onPick(picked);
    }
    // Valeur libre (allowFree) : conserve le texte tapé, id vide.
    function commitFree() {
      const v = input.value.trim();
      picked = { id: "", label: v };
      clearBtn.style.display = v ? "flex" : "none";
      close();
      if (onPick) onPick(picked);
    }
    function render() {
      if (!items.length) return close();
      list.innerHTML = items.map((it, i) => `
        <li role="option" aria-selected="${i === active}" class="${i === active ? "on" : ""}" data-i="${i}">
          ${it.picture ? `<img src="${esc(it.picture)}" alt="" loading="lazy">`
                       : `<span class="material-symbols-outlined">${icon || "search"}</span>`}
          <span class="ac-l">${esc(it.label)}</span>
          ${it.hint ? `<span class="ac-h">${esc(it.hint)}</span>` : ""}
        </li>`).join("");
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
      list.querySelectorAll("li").forEach((li) => {
        // mousedown : précède le blur, qui sinon annulerait la sélection.
        li.addEventListener("mousedown", (e) => { e.preventDefault(); commit(items[+li.dataset.i]); });
      });
    }
    async function search(q) {
      const my = ++seq;
      try {
        const r = await fetch(`${endpoint}?q=${encodeURIComponent(q)}`);
        const data = r.ok ? await r.json() : [];
        if (my !== seq) return;            // réponse d'une frappe périmée
        items = data; active = data.length ? 0 : -1; render();
      } catch (e) { if (my === seq) { items = []; close(); } }
    }

    input.addEventListener("input", () => {
      // Canonique : éditer une valeur choisie l'annule. Libre : on ne touche pas
      // au texte tapé (il devient la valeur au blur).
      if (picked.id && input.value !== picked.label && !allowFree) commit(null);
      const q = input.value.trim();
      clearTimeout(timer);
      if (q.length < 2) { items = []; return close(); }
      timer = setTimeout(() => search(q), 250);
    });
    input.addEventListener("keydown", (e) => {
      if (list.hidden || !items.length) {
        // Entrée sur un champ libre sans liste ouverte = valider le texte tapé.
        if (e.key === "Enter" && allowFree) { e.preventDefault(); commitFree(); }
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        active = (active + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length;
        render();
      } else if (e.key === "Enter") { e.preventDefault(); commit(items[active]); }
      else if (e.key === "Escape") close();
    });
    // Sans allowFree : texte non validé = pas de valeur, on restaure l'état
    // canonique. Avec allowFree : on garde le texte tapé comme valeur libre.
    input.addEventListener("blur", () => setTimeout(() => {
      if (allowFree) {
        const v = input.value.trim();
        if (v !== picked.label) commitFree(); else close();
      } else { input.value = picked.label; close(); }
    }, 120));
    clearBtn.onclick = () => { commit(null); input.focus(); };

    // get() réconcilie avec la saisie en cours : cliquer « Enregistrer » sans
    // quitter le champ ne laisse pas le temps au blur (setTimeout 120 ms) de
    // committer. Pour un champ libre, le texte tapé fait foi ; s'il diffère de
    // la valeur choisie, c'est une valeur libre (id perdu). Sans allowFree, la
    // saisie non validée n'a pas de valeur : on renvoie l'état canonique.
    return {
      get: () => {
        if (allowFree) {
          const v = input.value.trim();
          if (v !== picked.label) picked = { id: "", label: v };
        }
        return { ...picked };
      },
      clear: () => commit(null),
    };
  }


  // Toast bas d'écran cliquable (fin de rendu, fin d'envoi…).
  function showToast({ icon, title, sub, href }) {
    const el = document.createElement("a");
    el.className = "nrd-rtoast";
    el.href = href;
    el.innerHTML = `<span class="material-symbols-outlined">${icon}</span>
      <span class="nrd-rtoast-body"><b>${esc(title)}</b><span>${esc(sub)}</span></span>
      <button class="nrd-rtoast-x" aria-label="${esc(t("close"))}"><span class="material-symbols-outlined">close</span></button>`;
    el.querySelector(".nrd-rtoast-x").onclick = (e) => {
      e.preventDefault(); e.stopPropagation(); el.remove();
    };
    // Pile commune : plusieurs toasts se superposent en colonne, pas au même endroit.
    let stack = document.querySelector(".nrd-rtoasts");
    if (!stack) { stack = document.createElement("div"); stack.className = "nrd-rtoasts"; document.body.appendChild(stack); }
    stack.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    // Assez long pour être lu sans être bloquant ; le clic reste possible.
    setTimeout(() => { el.classList.remove("show"); setTimeout(() => el.remove(), 400); }, 12000);
  }

  // Envoi de vidéo en arrière-plan : survit aux changements de page.
  // Le fichier est choisi par showOpenFilePicker (Chrome/Edge) : son « handle »
  // est rangé dans IndexedDB et chaque page reprend l'envoi à l'octet près (le
  // serveur garde l'offset reçu). Un verrou Web Locks évite que deux onglets
  // envoient le même fichier. Sans ces API, l'envoi reste lié à la page.
  const bgUpload = (function () {
    const supported = "showOpenFilePicker" in window && "locks" in navigator && "indexedDB" in window;
    const CHUNK = 8 * 1024 * 1024;
    const live = new Map();  // id -> {job, frac, state: send|save|perm|error, abort}
    const subs = new Set();
    const emit = () => subs.forEach(f => { try { f(); } catch (e) {} });
    function store(mode, fn) {
      return new Promise((res, rej) => {
        const o = indexedDB.open("l2m-bgupload", 1);
        o.onupgradeneeded = () => o.result.createObjectStore("jobs", { keyPath: "id" });
        o.onerror = () => rej(o.error);
        o.onsuccess = () => {
          const tx = o.result.transaction("jobs", mode);
          const r = fn(tx.objectStore("jobs"));
          tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error);
        };
      });
    }
    // Un job créé depuis un simple File (sans handle) vit en mémoire seulement :
    // il survit à la fermeture de la fenêtre d'import, pas à un changement de page.
    const saveJob = j => j.handle ? store("readwrite", s => s.put(j)) : Promise.resolve();
    const dropJob = id => store("readwrite", s => s.delete(id));
    const fail = (msg, extra) => Object.assign(new Error(msg), extra);

    // `src` : FileSystemFileHandle (reprise après changement de page) ou File.
    // kind "import" : fichier d'un nouvel album ; `token` regroupe les fichiers
    // d'un même dépôt, `dest` dit où le compléter (« cut » = découpe IA sur /app).
    async function start(src, { slug, title, subtitle, mode, label, kind, token: tok, dest }) {
      const handle = src.getFile ? src : null;
      const file = handle ? await handle.getFile() : src;
      const r = await fetch("/api/import/upload/init", { method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, size: file.size, token: tok || null,
                               title: kind === "import" ? title : "", dest: dest || "" }) });
      if (!r.ok) throw fail((await r.json().catch(() => ({}))).detail || "HTTP " + r.status, { status: r.status });
      const { token, file_id } = await r.json();
      const job = { id: token + "/" + file_id, handle, file: handle ? null : file,
                    name: file.name, size: file.size,
                    token, file_id, slug, title, subtitle, mode, label: label || "", kind, dest };
      await saveJob(job);
      run(job);
      return job.id;
    }

    function run(job) {
      return navigator.locks.request("l2m-bgupload:" + job.id, { ifAvailable: true }, async lock => {
        if (!lock) return;  // un autre onglet s'en occupe déjà
        const st = { job, frac: 0, state: "send", abort: false };
        live.set(job.id, st); emit();
        try {
          // Permission perdue (onglet fermé puis rouvert) : il faut un clic.
          if (job.handle && await job.handle.queryPermission({ mode: "read" }) !== "granted") {
            st.state = "perm"; emit(); return;
          }
          const file = job.handle ? await job.handle.getFile() : job.file;
          const base = `/api/import/upload/${job.token}/${job.file_id}`;
          let off = 0, fails = 0;
          const status = async () => {
            const g = await fetch(base);
            if (g.status === 404 || g.status === 401 || g.status === 403)
              throw fail("HTTP " + g.status, { fatal: true });
            return (await g.json()).received;
          };
          off = await status();
          while (off < file.size) {
            if (st.abort) return;
            const buf = await file.slice(off, off + CHUNK).arrayBuffer();
            try {
              const pr = await fetch(base, { method: "PUT", headers: { "X-Chunk-Offset": String(off) }, body: buf });
              if (pr.status === 409) { off = ((await pr.json()).detail || {}).received || off; continue; }
              if (pr.status === 429) { await new Promise(res => setTimeout(res, (+pr.headers.get("retry-after") || 5) * 1000)); continue; }
              if ([401, 403, 404].includes(pr.status)) throw fail("HTTP " + pr.status, { fatal: true });
              if (!pr.ok) throw new Error("HTTP " + pr.status);
              off = (await pr.json()).received;
              st.frac = off / file.size; emit();
              fails = 0;
            } catch (e) {
              // Coupure réseau : on se recale sur l'octet reçu et on réessaie.
              if (e.fatal || ++fails > 8) throw e;
              await new Promise(res => setTimeout(res, 1500));
              try { off = await status(); } catch (e2) { if (e2.fatal) throw e2; }
            }
          }
          st.state = "save"; emit();
          let r = await fetch(`${base}/finish`, { method: "POST",
            headers: { "Content-Type": "application/json" }, body: JSON.stringify({ size: file.size }) });
          if (!r.ok) throw fail((await r.json().catch(() => ({}))).detail || "HTTP " + r.status, { fatal: true });
          const up = await r.json();
          if (job.kind === "import") { await importFileDone(job, up.file); return; }
          r = await fetch(`/api/albums/${encodeURIComponent(job.slug)}/video`, { method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: job.token, file: up.file, mode: job.mode, label: job.label || "" }) });
          if (!r.ok) throw fail((await r.json().catch(() => ({}))).detail || "HTTP " + r.status, { fatal: true });
          await dropJob(job.id); live.delete(job.id); emit();
          const recut = job.mode === "recut";
          const dict = TXT[LANG()] || TXT.fr;
          if (!bgUpload.onDone(job)) showToast({ icon: "movie",
            title: dict.up_done((job.subtitle ? job.subtitle + " — " : "") + job.title),
            sub: t(recut ? "up_done_cta_recut" : "up_done_cta"),
            href: recut ? `/app#${encodeURIComponent(job.slug)}` : `/app/album/${encodeURIComponent(job.slug)}` });
        } catch (e) {
          if (e.fatal) {
            // Envoi périmé (purgé après 6 h), refusé ou rejeté : rien à reprendre.
            await dropJob(job.id).catch(() => {}); live.delete(job.id); emit();
            showToast({ icon: "error", title: t("up_fail") + e.message, sub: job.name,
              href: job.kind === "import" ? "/?import=1" : `/app/album/${encodeURIComponent(job.slug)}` });
          } else { st.state = "error"; emit(); }
        }
      });
    }

    // Dépôt d'import : quand le dernier fichier du token est arrivé, l'import
    // devient « prêt à compléter » (entrée dans la cloche jusqu'au commit).
    const ready = new Map();  // token -> {token, title, href}
    try { (JSON.parse(localStorage.getItem("l2m-import-ready")) || []).forEach(r => ready.set(r.token, r)); } catch (e) {}
    const saveReady = () => { try { localStorage.setItem("l2m-import-ready", JSON.stringify([...ready.values()])); } catch (e) {} };
    const sameToken = tok => [...live.values()].some(s => s.job.token === tok);
    async function importFileDone(job, file) {
      await dropJob(job.id); live.delete(job.id);
      const rest = ((await store("readonly", s => s.getAll()).catch(() => [])) || []).some(j => j.token === job.token);
      if (rest || sameToken(job.token)) { emit(); return; }
      const href = job.dest === "cut"
        ? `/app?local=${job.token}&file=${encodeURIComponent(file)}`
        : `/?import=${job.token}`;
      const r = { token: job.token, title: job.title, href, dest: job.dest, file };
      ready.set(job.token, r); saveReady(); emit();
      if (!bgUpload.onImportReady(r)) showToast({ icon: "library_add",
        title: t("up_import_ready"), sub: job.title, href });
    }
    function clearReady(tok) { if (ready.delete(tok)) { saveReady(); emit(); } }

    // Reprise après un clic (permission à redonner ou coupure prolongée).
    async function resume(id) {
      const st = live.get(id); if (!st) return;
      if (st.state === "perm" && await st.job.handle.requestPermission({ mode: "read" }) !== "granted") return;
      live.delete(id); run(st.job);
    }
    async function cancel(id) {
      const st = live.get(id); if (st) st.abort = true;
      live.delete(id); await dropJob(id).catch(() => {}); emit();
    }
    if (supported) store("readonly", s => s.getAll()).then(jobs => (jobs || []).forEach(run)).catch(() => {});
    return { supported, start, resume, cancel, jobs: () => [...live.values()],
             ready: () => [...ready.values()], clearReady, onImportReady: () => false,
             subscribe: f => { subs.add(f); return () => subs.delete(f); },
             onDone: () => false };  // une page qui affiche elle-même la fin renvoie true
  })();

  return {
    t, esc, avatar, userLink, poster, profiles, timeAgo, loginUrl, me,
    likeButton, followButton, roleBadge, entityHref, comments, userMenu,
    notifBell, notifItem, bgUpload, prepLabel, prepPct, showToast, loadArtistThumbs, autocomplete, LANG,
    getTheme, applyTheme, getLang, applyLang, initHeader, initFooter,
  };
})();

/* PWA : enregistrement du service worker (appli installable). */
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
