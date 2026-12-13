/* SoundCloud Widget API bridge + graceful fallback for Totalize (Ammonia Maschina) */
(function (global) {
  "use strict";

  var PLAYLIST_URL = "https://soundcloud.com/ammonia-mashina/sets/totalize/s-EjLhvUnYZKu";
  var SHORT_URL = "https://on.soundcloud.com/oz6mMmsBesp0MXMNou";
  var WIDGET_SRC =
    "https://w.soundcloud.com/player/?url=" +
    encodeURIComponent("https://api.soundcloud.com/playlists/soundcloud:playlists:2050724382?secret_token=s-EjLhvUnYZKu") +
    "&color=%2309090b&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false";

  var FALLBACK_TRACKS = [
    { index: 0, title: "Track 01", duration: "" },
    { index: 1, title: "Track 02", duration: "" },
    { index: 2, title: "Track 03", duration: "" },
    { index: 3, title: "Track 04", duration: "" },
    { index: 4, title: "Track 05", duration: "" },
    { index: 5, title: "Track 06", duration: "" }
  ];

  function formatMs(ms) {
    if (!ms || isNaN(ms)) return "";
    var totalSec = Math.floor(ms / 1000);
    var m = Math.floor(totalSec / 60);
    var s = totalSec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function loadScApi(cb) {
    if (global.SC && global.SC.Widget) {
      cb(true);
      return;
    }
    var existing = document.querySelector('script[data-sc-api="1"]');
    if (existing) {
      existing.addEventListener("load", function () { cb(Boolean(global.SC && global.SC.Widget)); });
      existing.addEventListener("error", function () { cb(false); });
      return;
    }
    var s = document.createElement("script");
    s.src = "https://w.soundcloud.com/player/api.js";
    s.async = true;
    s.dataset.scApi = "1";
    s.onload = function () { cb(Boolean(global.SC && global.SC.Widget)); };
    s.onerror = function () { cb(false); };
    document.head.appendChild(s);
  }

  function createSoundCloudDeck(options) {
    var iframe = options.iframe;
    var onReady = options.onReady || function () {};
    var onPlayState = options.onPlayState || function () {};
    var onTrackChange = options.onTrackChange || function () {};
    var onProgress = options.onProgress || function () {};
    var onFallback = options.onFallback || function () {};

    var widget = null;
    var isReady = false;
    var isPlaying = false;
    var currentIndex = 0;
    var tracks = FALLBACK_TRACKS.slice();

    if (iframe && !iframe.getAttribute("src")) {
      iframe.setAttribute("src", WIDGET_SRC);
    }

    var readyTimeout = setTimeout(function () {
      if (!isReady) {
        onFallback(tracks);
      }
    }, 3500);

    loadScApi(function (ok) {
      if (!ok || !iframe || !global.SC || !global.SC.Widget) {
        clearTimeout(readyTimeout);
        onFallback(tracks);
        return;
      }

      try {
        widget = global.SC.Widget(iframe);
      } catch (err) {
        clearTimeout(readyTimeout);
        onFallback(tracks);
        return;
      }

      widget.bind(global.SC.Widget.Events.READY, function () {
        clearTimeout(readyTimeout);
        isReady = true;

        widget.getSounds(function (sounds) {
          if (Array.isArray(sounds) && sounds.length > 0) {
            tracks = sounds.map(function (snd, idx) {
              return {
                index: idx,
                title: (snd && snd.title) ? snd.title : ("Track " + String(idx + 1).padStart(2, "0")),
                duration: snd && snd.duration ? formatMs(snd.duration) : ""
              };
            });
          }
          onReady(tracks);
        });

        widget.getCurrentSoundIndex(function (idx) {
          if (typeof idx === "number") {
            currentIndex = idx;
            onTrackChange(currentIndex, tracks[currentIndex]);
          }
        });
      });

      widget.bind(global.SC.Widget.Events.PLAY, function () {
        isPlaying = true;
        onPlayState(true);
        widget.getCurrentSoundIndex(function (idx) {
          if (typeof idx === "number") {
            currentIndex = idx;
            onTrackChange(currentIndex, tracks[currentIndex]);
          }
        });
      });

      widget.bind(global.SC.Widget.Events.PAUSE, function () {
        isPlaying = false;
        onPlayState(false);
      });

      widget.bind(global.SC.Widget.Events.FINISH, function () {
        isPlaying = false;
        onPlayState(false);
      });

      widget.bind(global.SC.Widget.Events.PLAY_PROGRESS, function (data) {
        if (data && typeof data.relativePosition === "number") {
          onProgress(data.relativePosition, data.currentPosition);
        }
      });
    });

    return {
      playlistUrl: PLAYLIST_URL,
      shortUrl: SHORT_URL,
      widgetSrc: WIDGET_SRC,
      getTracks: function () { return tracks; },
      isReady: function () { return isReady; },
      isPlaying: function () { return isPlaying; },
      togglePlay: function () {
        if (widget && isReady) {
          widget.toggle();
          return true;
        }
        return false;
      },
      playTrack: function (index) {
        currentIndex = index;
        onTrackChange(currentIndex, tracks[currentIndex]);
        if (widget && isReady) {
          widget.skip(index);
          widget.play();
          return true;
        }
        return false;
      },
      next: function () {
        if (widget && isReady) {
          widget.next();
          return true;
        }
        return false;
      },
      prev: function () {
        if (widget && isReady) {
          widget.prev();
          return true;
        }
        return false;
      }
    };
  }

  global.HellhoundSoundDeck = {
    PLAYLIST_URL: PLAYLIST_URL,
    SHORT_URL: SHORT_URL,
    WIDGET_SRC: WIDGET_SRC,
    create: createSoundCloudDeck,
    formatMs: formatMs
  };
})(window);
