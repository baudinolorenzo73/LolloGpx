/* Parte Android di LolloGpx (by Lollo ®2026): caricata solo nell'APK. */
(function () {
  'use strict';
  const APP = window.AndroidApp;
  if (!APP) return;

  /* ---------- registrazione con il GPS del servizio Android ---------- */
  let timer = null, draining = false;

  // Passa alla registrazione le posizioni raccolte dal servizio, anche quelle a schermo spento.
  function drain() {
    if (draining || REC20.state !== 'recording') return;
    draining = true;
    const animate = REC20.follow;
    try {
      for (;;) {
        const after = REC20.lastFix ? REC20.lastFix.time : REC20.startedAt - 60000;
        const list = JSON.parse(APP.gpsLeggi(String(Math.floor(after))));
        if (!list.length) break;
        // Con tante posizioni arretrate la mappa si sposta solo alla fine.
        if (list.length > 5) REC20.follow = false;
        for (const p of list) {
          onPosition20({ timestamp: p.t, coords: { latitude: p.lat, longitude: p.lon, altitude: p.ele, accuracy: p.acc, altitudeAccuracy: null, speed: p.speed, heading: p.heading } });
        }
        if (!REC20.lastFix || REC20.lastFix.time <= after) break;
      }
    } finally {
      if (REC20.follow !== animate) {
        REC20.follow = animate;
        if (animate && REC20.lastFix) map.panTo([REC20.lastFix.lat, REC20.lastFix.lon], { animate: false });
      }
      draining = false;
    }
  }

  startWatch20 = function () {
    if (!APP.gpsAvvia()) return false;
    REC20.watchId = 'android';
    clearInterval(timer);
    timer = setInterval(drain, 1000);
    setTimeout(() => APP.batteria(), 1500);
    return true;
  };
  stopWatch20 = function () {
    // Senza una sessione aperta non si tocca il file: potrebbe servire al recupero.
    if (REC20.watchId === null) return;
    REC20.watchId = null;
    clearInterval(timer);
    APP.gpsFerma();
  };

  // Prima di pausa e stop si leggono le ultime posizioni.
  const pause = pauseRecording20, stop = stopRecording20;
  pauseRecording20 = function () { drain(); pause(); };
  stopRecording20 = function () { drain(); stop(); };
  ['recordPause20', 'livePause20'].forEach(id => { if ($(id)) $(id).onclick = () => pauseRecording20(); });
  ['recordStop20', 'liveStop20'].forEach(id => { if ($(id)) $(id).onclick = () => stopRecording20(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) drain(); });

  /* ---------- schermo acceso ---------- */
  requestWake20 = async function () { APP.schermoAcceso(!!REC20.settings.keepAwake && REC20.state === 'recording'); };
  releaseWake20 = async function () { APP.schermoAcceso(false); };

  /* ---------- salvataggio dei file (GPX, backup, ZIP) ---------- */
  const blobs = new Map();
  const create = URL.createObjectURL.bind(URL);
  URL.createObjectURL = function (b) { const u = create(b); blobs.set(u, b); return u; };
  const toBase64 = blob => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(',')[1] || '');
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
  let queue = Promise.resolve();
  async function saveFile(blob, name) {
    if (!APP.fileInizia(name)) return;
    let ok = true;
    try {
      for (let i = 0; i < blob.size && ok; i += 524288) ok = APP.fileAggiungi(await toBase64(blob.slice(i, i + 524288)));
    } catch (e) { ok = false; }
    APP.fileFine(ok);
  }
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    const blob = this.download && blobs.get(this.href);
    if (!blob) return click.call(this);
    const name = this.download;
    queue = queue.then(() => saveFile(blob, name));
  };

  /* ---------- tasto Indietro ---------- */
  window.indietroAndroid = function () {
    if (!$('panel').classList.contains('open')) return false;
    $('panel').classList.remove('open');
    return true;
  };
})();
