(function () {
  var $ = function (i) { return document.getElementById(i); }, C = window.crypto && crypto.subtle;
  function db(mode, f) {
    return new Promise(function (ok, no) {
      var q = indexedDB.open('gate', 1);
      q.onupgradeneeded = function () { q.result.createObjectStore('s'); };
      q.onerror = no;
      q.onsuccess = function () {
        var t = q.result.transaction('s', mode), x = f(t.objectStore('s'));
        t.oncomplete = function () { q.result.close(); ok(x.result); };
        t.onerror = t.onabort = no;
      };
    });
  }
  function bytes(b) { return Uint8Array.from(atob(b), function (c) { return c.charCodeAt(0); }); }
  function tidy(w) { return w.toLowerCase().trim().replace(/[\s\-\u2010-\u2015]+/g, '-'); }
  function open_(key, box) {
    return C.decrypt({ name: 'AES-GCM', iv: bytes(box.iv) }, key, bytes(box.data)).then(function (b) {
      var x = JSON.parse(new TextDecoder().decode(b)), f = $('gate');
      if (f.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return x;
      f.className = 'open';
      return new Promise(function (ok) { setTimeout(function () { ok(x); }, 1700); });
    }).then(function (x) {
      document.title = x.title;
      document.body.innerHTML = x.body;
      var s = document.createElement('script');
      s.src = URL.createObjectURL(new Blob([x.js], { type: 'text/javascript' }));
      document.body.appendChild(s);
    });
  }
  function load() {
    return fetch('vault.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }
  var box = load();
  box.catch(function () {});
  if (!C) { $('ge').textContent = 'This browser is too old to unlock this page.'; return; }
  db('readonly', function (s) { return s.get('key'); }).catch(function () {}).then(function (k) {
    if (!k) throw 0;
    return box.then(function (b) { return open_(k, b); });
  }).catch(function () { $('gate').hidden = false; });
  $('gs').onclick = function () { var h = $('gw').type === 'password'; $('gw').type = h ? 'text' : 'password'; this.textContent = h ? 'Hide' : 'Show'; };
  $('gate').onsubmit = function (e) {
    e.preventDefault();
    var w = tidy($('gw').value), b = $('gb');
    if (!w) return;
    b.disabled = true; this.className = ''; $('ge').textContent = 'Checking…';
    var key;
    box = load();
    box.catch(function () { throw 'net'; }).then(function (x) {
      return C.importKey('raw', new TextEncoder().encode(w), 'PBKDF2', false, ['deriveKey']).then(function (m) {
        return C.deriveKey({ name: 'PBKDF2', salt: bytes(x.salt), iterations: x.n, hash: 'SHA-256' }, m, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      }).then(function (k) { key = k; return open_(k, x); });
    }).then(function () {
      return db('readwrite', function (s) { return s.put(key, 'key'); }).catch(function () {});
    }).catch(function (z) {
      if (!$('gb')) return;
      b.disabled = false; $('gate').className = 'no'; $('ge').textContent = z === 'net' ? 'Couldn’t load. Check your signal and try again.' : 'That’s not it. Tap Show to check what you typed.';
    });
  };
})();
