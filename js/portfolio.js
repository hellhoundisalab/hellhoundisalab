/* Variant 1: Abstract & Experimental interaction controller */
(function () {
  "use strict";

  var CHAMBERS = {
    self: {
      title: "hellhoundisalab",
      glyph: "◎",
      accent: "var(--acc-self)",
      line: "I build AI and search systems, small browser tools, and electronic music.",
      cells: ["AI / RAG", "ML PIPELINES", "DISTRIBUTED SYS", "GRAPH SEARCH", "ELECTRONIC SOUND"],
      links: [
        { label: "github.com/hellhoundisalab", href: "https://github.com/hellhoundisalab" },
        { label: "shomei.ru", href: "https://shomei.ru" },
        { label: "soundcloud // totalize", href: "https://on.soundcloud.com/oz6mMmsBesp0MXMNou" }
      ]
    },
    tools: {
      title: "tools-vibed",
      glyph: "▦",
      accent: "var(--acc-tools)",
      line: "Small browser tools for working with color palettes, timestamps, units, and animation.",
      cells: ["HTML / CSS / JS", "ZERO BUILD", "OFFLINE PWA", "CLIENT-SIDE"],
      links: [
        { label: "open live workshop", href: "https://hellhoundisalab.github.io/tools-vibed/" },
        { label: "source on github", href: "https://github.com/hellhoundisalab/tools-vibed" }
      ]
    },
    shomei: {
      title: "shomei",
      glyph: "⌖",
      accent: "var(--acc-shomei)",
      line: "Static photo exhibition gallery engine & curation pipeline. Author-driven thematic exhibitions compiled into clean web artifacts.",
      cells: ["PYTHON 3.13", "JINJA2", "STATIC BUILD", "PHOTO ARCHIVE"],
      links: [
        { label: "visit shomei.ru", href: "https://shomei.ru" },
        { label: "source on github", href: "https://github.com/hellhoundisalab/shomei" }
      ]
    },
    cachemire: {
      title: "cachemire",
      glyph: "❖",
      accent: "var(--acc-cache)",
      line: "Self-hosted LAN artifact cache & control plane for OCI images, Python wheels, and Hugging Face models with per-upstream egress routing.",
      cells: ["OCI :5000/:5001", "DEVPI :3141", "OLAH HF :8090", "PANEL :8097", "S3 / TRIVY"],
      links: [
        { label: "source on github", href: "https://github.com/hellhoundisalab/cachemire" }
      ]
    }
  };

  var polarityBtn = document.getElementById("polarity-btn");
  var pulseArray = document.getElementById("pulse-array");
  var shomeiLens = document.getElementById("shomei-lens");
  var activeSoundIndex = 0;
  var soundDeck = null;
  var soundTracks = [];

  /* Polarity toggle */
  if (polarityBtn) {
    polarityBtn.addEventListener("click", function () {
      var next = document.body.getAttribute("data-polarity") === "dark" ? "light" : "dark";
      document.body.setAttribute("data-polarity", next);
    });
  }

  /* Subtle magnetic tilt on progressive square array */
  if (pulseArray) {
    var squares = pulseArray.querySelectorAll("span");
    pulseArray.addEventListener("mousemove", function (e) {
      var rect = pulseArray.getBoundingClientRect();
      var relX = (e.clientX - rect.left) / rect.width;
      squares.forEach(function (sq, idx) {
        var pos = (idx % 11) / 10;
        var dist = Math.abs(relX - pos);
        var lift = Math.max(0, 1 - dist * 3.5);
        sq.style.transform = "rotate(" + (-lift * 6).toFixed(2) + "deg) scale(" + (1 + lift * 0.08).toFixed(3) + ")";
      });
    });
    pulseArray.addEventListener("mouseleave", function () {
      squares.forEach(function (sq) {
        sq.style.transform = "";
      });
    });
  }

  const palette = document.querySelector('.tools-bars');
  const swatches = Array.from(palette.children);
  const toolsCard = palette.closest('.chamber');
  toolsCard.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || reduce.matches) return;
    const r = palette.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = Math.abs(e.clientY - r.top - r.height / 2) / r.height;
    swatches.forEach((bar, i) => {
      const distance = Math.hypot((x - (i + .5) / swatches.length) * 3, y * .6);
      bar.style.setProperty('--lift', -6 * Math.max(0, 1 - distance) + 'px');
    });
  });
  toolsCard.addEventListener('pointerleave', () => swatches.forEach(bar => bar.style.removeProperty('--lift')));

  /* Subtle optical tracking inside shomei glyph */
  if (shomeiLens) {
    var pupil = shomeiLens.querySelector(".sh-pupil");
    var card = shomeiLens.closest(".chamber");
    if (card && pupil) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var dx = ((e.clientX - r.left) / r.width - 0.5) * 10;
        var dy = ((e.clientY - r.top) / r.height - 0.5) * 10;
        pupil.style.transform = "translate(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px)";
      });
      card.addEventListener("mouseleave", function () {
        pupil.style.transform = "";
      });
    }
  }

  const zoom = document.querySelector('#zoom');
  const back = document.querySelector('#back');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let slot, current, trigger, closing = false;

  function transformBetween(from, to) {
    return 'translate(' + (from.left-to.left) + 'px,' + (from.top-to.top) + 'px) scale(' + from.width/to.width + ',' + from.height/to.height + ')';
  }
  function openChamber(key, card) {
    if (zoom.open) return;
    current = card;
    trigger = card.querySelector('.magnifier');
    const origin = card.getBoundingClientRect();
    // Reserve the grid cell while the original, live card is magnified.
    slot = document.createElement('div');
    slot.className = 'chamber--' + key;
    slot.style.height = origin.height + 'px';
    card.replaceWith(slot);
    zoom.append(card);
    zoom.showModal();
    document.body.classList.add('zoomed');
    back.focus({preventScroll:true});
    getComputedStyle(zoom, "::backdrop").opacity;
    zoom.classList.add("revealed");
    if (!reduce.matches) zoom.animate([{transform:transformBetween(origin, zoom.getBoundingClientRect())},{transform:'none'}],{duration:520,easing:'cubic-bezier(.32,0,.18,1)'});
  }
  async function closeZoom() {
    if (!zoom.open || closing) return;
    closing = true;
    zoom.classList.remove('revealed');
    if (!reduce.matches) {
      const start = getComputedStyle(zoom).transform;
      zoom.getAnimations().filter(a => a.effect?.target === zoom && !a.effect.pseudoElement).forEach(a => a.cancel());
      const end = transformBetween(slot.getBoundingClientRect(), zoom.getBoundingClientRect());
      await zoom.animate([{transform:start},{transform:end}],{duration:440,easing:'cubic-bezier(.4,0,.2,1)'}).finished;
    }
    zoom.close();
    slot.replaceWith(current);
    document.body.classList.remove('zoomed');
    trigger.focus({preventScroll:true});
    closing = false;
  }
  document.querySelectorAll('[data-chamber]').forEach(card => {
    const key = card.dataset.chamber;
    const item = CHAMBERS[key];
    if (item) {
      const details = document.createElement('div');
      details.className = 'card-details';
      const p = document.createElement('p'); p.textContent = item.line; details.append(p);
      item.links.forEach(link => {const a = document.createElement('a'); a.href = link.href; a.textContent = link.label; details.append(a);});
      card.append(details);
    }
    card.addEventListener('click', event => {
      const control = event.target.closest('button, a');
      if (!control || control.matches('.magnifier')) openChamber(key, card);
    });
  });
  back.addEventListener('click',closeZoom);
  zoom.addEventListener('cancel',e => {e.preventDefault(); closeZoom();});
  zoom.addEventListener('click',e => {if(e.target===zoom && !current.contains(e.target)) closeZoom();});

  /* SoundCloud Widget Bridge */
  var playBtn = document.getElementById("v1-play-btn");
  var playIcon = document.getElementById("v1-play-icon");
  var trackLabel = document.getElementById("v1-track-label");
  var progressEl = document.getElementById("v1-progress");
  var soundCard = document.querySelector(".chamber--sound");
  
  var trackBars = document.querySelectorAll("#v1-tracks .tm-bar");

  function setPlayingUi(playing) {
    if (playBtn) playBtn.classList.toggle("is-playing", playing);
    if (soundCard) soundCard.classList.toggle("is-playing", playing);
    if (playIcon) playIcon.textContent = playing ? "❚❚" : "▶";
  }

  function highlightTrack(idx) {
    activeSoundIndex = idx;
    trackBars.forEach(function (b, i) {
      b.classList.toggle("is-active", i === idx);
    });
    if (soundTracks[idx] && trackLabel) {
      trackLabel.textContent = soundTracks[idx].title.toUpperCase();
    }
  }

  function selectTrack(idx) {
    highlightTrack(idx);
    if (soundDeck && !soundDeck.playTrack(idx)) {
      openChamber("sound", soundCard);
    }
  }

  if (window.HellhoundSoundDeck) {
    soundDeck = window.HellhoundSoundDeck.create({
      iframe: document.getElementById("sc-widget-frame"),
      onReady: function (tracks) {
        soundTracks = tracks;
        if (tracks[0] && trackLabel) {
          trackLabel.textContent = tracks[0].title.toUpperCase();
        }
      },
      onPlayState: function (playing) {
        setPlayingUi(playing);
      },
      onTrackChange: function (idx, track) {
        highlightTrack(idx);
        if (track && trackLabel) {
          trackLabel.textContent = track.title.toUpperCase();
        }
      },
      onProgress: function (rel) {
        if (progressEl) {
          progressEl.style.width = Math.min(100, Math.max(0, rel * 100)).toFixed(2) + "%";
        }
      },
      onFallback: function (tracks) {
        soundTracks = tracks;
      }
    });
  }

  if (playBtn) {
    playBtn.addEventListener("click", function () {
      if (!soundDeck || !soundDeck.togglePlay()) {
        openChamber("sound", soundCard);
      }
    });
  }

  trackBars.forEach(function (bar) {
    bar.addEventListener("click", function () {
      var idx = parseInt(bar.getAttribute("data-track"), 10) || 0;
      selectTrack(idx);
    });
  });


})();
