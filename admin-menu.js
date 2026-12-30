/* ট্রু চ্যাট: অ্যাডমিন প্যানেল আইকন মেনু। কোনো সেটিং সরায় না, শুধু দেখায়/লুকায়। */
(function () {
  var view = null, panelRef = null;

  var css = document.createElement('style');
  css.textContent =
    '.am-hide{display:none!important}' +
    '.am-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:16px}' +
    '.am-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:100px;padding:10px 6px;border:0;border-radius:18px;background:#181820;color:#fff;font:inherit;font-size:13px;text-align:center}' +
    '.am-tile span{font-size:30px}' +
    '.am-back{display:block;margin:12px 16px;padding:10px 18px;border:0;border-radius:12px;background:#262632;color:#fff;font:inherit}';
  document.head.appendChild(css);

  var txt = function (el) { return (el.textContent || '').trim(); };

  function findCard() {
    var all = document.body.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) {
      if (all[i].children.length === 0 && txt(all[i]) === 'অ্যাপ সেটিং') {
        for (var p = all[i].parentElement; p && p !== document.body; p = p.parentElement) {
          if (p.querySelector('textarea') && /সেভ/.test(txt(p))) return p;
        }
      }
    }
    return null;
  }

  /* অ্যাপ সেটিং কার্ডের ভেতরের ভাগ */
  function groups(card) {
    var box = card;
    while (box.children.length === 1) box = box.children[0];
    var inVideo = false;
    return Array.prototype.map.call(box.children, function (el) {
      var t = txt(el), g = '';
      if (/অ্যাপ সেটিং/.test(t) || /সেভ করুন/.test(t)) { g = 'all'; inVideo = false; }
      else if (/ভিডিও আপলোড/.test(t)) { inVideo = true; g = 'video'; }
      else if (inVideo) g = 'video';
      else if (el.matches('textarea') || el.querySelector('textarea')) g = 'about';
      else if (/উত্তোলন/.test(t)) g = 'money';
      else if (el.matches('[type=checkbox]') || el.querySelector('[type=checkbox]')) g = 'features';
      else g = 'features';
      return { el: el, g: g };
    });
  }

  function titleOf(el) {
    var h = el.querySelector('h1,h2,h3,h4,h5,b,strong');
    var t = h ? txt(h) : (el.innerText || txt(el)).trim().split('\n')[0];
    return t.replace(/→/g, '').trim();
  }

  function hide(el, yes) { el.classList.toggle('am-hide', yes); }

  function render() {
    var card = findCard();
    if (!card) return;
    var panel = card.parentElement;
    if (panel !== panelRef) { panelRef = panel; view = null; }

    var grid = panel.querySelector(':scope > .am-grid');
    var back = panel.querySelector(':scope > .am-back');
    if (!grid) {
      grid = document.createElement('div');
      grid.className = 'am-grid';
      back = document.createElement('button');
      back.type = 'button';
      back.className = 'am-back';
      back.textContent = '‹ সব মেনু';
      back.onclick = function () { view = null; render(); };
      var start = card;
      while (start.previousElementSibling && !/Admin panel/i.test(txt(start.previousElementSibling))) start = start.previousElementSibling;
      panel.insertBefore(grid, start);
      panel.insertBefore(back, start);
    }

    var others = Array.prototype.filter.call(panel.children, function (el) {
      return el !== card && el !== grid && el !== back &&
        !/^(SCRIPT|STYLE|HEADER)$/.test(el.tagName) && !el.hidden &&
        txt(el) && !/Admin panel/i.test(txt(el));
    });

    var items = [
      { key: 'about', icon: '📝', name: 'অ্যাপের বিবরণ' },
      { key: 'features', icon: '🎛️', name: 'ফিচার চালু/বন্ধ' },
      { key: 'video', icon: '🎬', name: 'ভিডিও আপলোড' },
      { key: 'money', icon: '💸', name: 'টাকা তোলা' }
    ];

    others.forEach(function (el) {
      var t = titleOf(el);
      if (/টাকা তোলা/.test(t)) return; /* "টাকা তোলা" মেনুতে থাকবে */
      var emoji = t.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*/u);
      items.push({
        key: t, el: el,
        icon: emoji ? emoji[1] : /মাইক্রো জব/.test(t) ? '💼' : '⚙️',
        name: emoji ? t.slice(emoji[0].length) : t
      });
    });

    var signature = items.map(function (i) { return i.key; }).join('|');
    if (grid.dataset.sig !== signature) {
      grid.dataset.sig = signature;
      grid.textContent = '';
      items.forEach(function (item) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'am-tile';
        var s = document.createElement('span');
        s.textContent = item.icon;
        b.appendChild(s);
        b.appendChild(document.createTextNode(item.name));
        b.onclick = function () {
          /* মাইক্রো জব কন্ট্রোল আলাদা পেজ খোলে, তাই সরাসরি সেটাই চাপা হয় */
          if (item.el && /মাইক্রো জব কন্ট্রোল/.test(txt(item.el))) {
            (item.el.querySelector('button,a,[onclick]') || item.el).click();
            return;
          }
          view = item.key;
          render();
          window.scrollTo(0, 0);
        };
        grid.appendChild(b);
      });
    }

    hide(grid, view !== null);
    hide(back, view === null);

    var inApp = /^(about|features|video|money)$/.test(view);
    hide(card, !inApp);
    groups(card).forEach(function (x) {
      hide(x.el, inApp && x.g !== 'all' && x.g !== view);
    });
    others.forEach(function (el) {
      var t = titleOf(el);
      hide(el, !(t === view || (view === 'money' && /টাকা তোলা/.test(t))));
    });
  }

  var timer;
  new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(render, 60);
  }).observe(document.body, { childList: true, subtree: true });
  render();
})();
