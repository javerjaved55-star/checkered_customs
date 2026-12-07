/* =========================================================================
   PROVE IT! — interactive section pack
   One small, dependency-free script for every pi-* section. Each feature
   starts from a data attribute, so a section works wherever it is placed,
   and it re-starts when the theme editor reloads a section.
   Motion uses only transform and opacity, and respects reduced motion.
   ========================================================================= */
(function () {
  if (window.__PI_LOADED) return;
  window.__PI_LOADED = true;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var $$ = function (root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
  var once = function (el, key) { if (el.dataset[key]) return false; el.dataset[key] = '1'; return true; };
  var readJSON = function (el) { try { return JSON.parse(el.textContent); } catch (e) { return null; } };

  /* ---------- money ---------- */
  function money(cents) {
    var fmt = window.PI_MONEY || '${{amount}}';
    var n = (cents || 0) / 100;
    var withDelims = function (num, dec, th, ds) {
      var parts = num.toFixed(dec).split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, th);
      return parts.join(ds);
    };
    return fmt.replace(/\{\{\s*(\w+)\s*\}\}/, function (_, k) {
      if (k === 'amount_no_decimals') return withDelims(n, 0, ',', '.');
      if (k === 'amount_with_comma_separator') return withDelims(n, 2, '.', ',');
      if (k === 'amount_no_decimals_with_comma_separator') return withDelims(n, 0, '.', ',');
      if (k === 'amount_with_apostrophe_separator') return withDelims(n, 2, "'", '.');
      return withDelims(n, 2, ',', '.');
    });
  }

  /* ---------- toast + cart ---------- */
  var toastEl, toastTimer;
  function toast(text, image, isError) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'pi-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    var cartUrl = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root || '/') + 'cart';
    toastEl.innerHTML = (image ? '<img alt="" src="' + image + '">' : '') + '<span></span><a href="' + cartUrl + '">View cart</a>';
    toastEl.querySelector('span').textContent = text;
    toastEl.classList.toggle('is-error', !!isError);
    requestAnimationFrame(function () { toastEl.classList.add('is-on'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3600);
  }

  // Adds lines, then refreshes the theme's cart: Dawn-style cart drawer, the cart
  // bubble, and a generic event other themes and apps can listen for.
  function addToCart(items, opts) {
    opts = opts || {};
    var root = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
    var drawer = document.querySelector('cart-drawer');
    var sections = ['cart-icon-bubble', 'cart-drawer'];
    return fetch(root + 'cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ items: items, sections: sections.join(','), sections_url: window.location.pathname })
    })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
      .then(function (res) {
        var opened = false;
        if (drawer && typeof drawer.renderContents === 'function' && res.sections && res.sections['cart-drawer']) {
          try {
            drawer.classList.remove('is-empty');
            drawer.renderContents({ id: items[0].id, sections: res.sections });
            opened = true;
          } catch (e) { /* fall back to the toast */ }
        } else if (res.sections && res.sections['cart-icon-bubble']) {
          var bubble = document.getElementById('cart-icon-bubble');
          if (bubble) {
            var doc = new DOMParser().parseFromString(res.sections['cart-icon-bubble'], 'text/html');
            var inner = doc.querySelector('.shopify-section');
            if (inner) bubble.innerHTML = inner.innerHTML;
          }
        }
        if (typeof window.publish === 'function' && window.PUB_SUB_EVENTS) {
          try { window.publish(window.PUB_SUB_EVENTS.cartUpdate, { source: 'proveit', cartData: res }); } catch (e) {}
        }
        document.dispatchEvent(new CustomEvent('pi:cart:added', { detail: { items: items, response: res } }));
        document.documentElement.dispatchEvent(new CustomEvent('cart:refresh', { bubbles: true }));
        // Horizon (Shopify's 2025 theme): its cart icon, cart drawer and cart page all
        // listen for a "cart:update" event carrying the fresh cart and its item count.
        return fetch(root + 'cart.js', { headers: { Accept: 'application/json' } })
          .then(function (r) { return r.json(); })
          .then(function (cart) {
            var ev = new Event('cart:update', { bubbles: true });
            ev.detail = { resource: cart, sourceId: 'proveit', data: { source: 'proveit', itemCount: cart.item_count, productId: String(items[0].id), didError: false } };
            document.dispatchEvent(ev);
            var hDrawer = document.querySelector('cart-drawer-component');
            if (hDrawer && hDrawer.hasAttribute('auto-open') && typeof hDrawer.open === 'function') {
              try { hDrawer.open(); opened = true; } catch (e) {}
            }
          }, function () {})
          .then(function () {
            if (!opened) toast(opts.message || 'Added to cart', opts.image);
            return res;
          });
      })
      .catch(function (err) {
        toast((err && (err.description || err.message)) || 'Could not add to cart', null, true);
        throw err;
      });
  }
  window.PI = { addToCart: addToCart, money: money, toast: toast };

  function busy(btn, on) {
    if (!btn) return;
    btn.classList.toggle('is-busy', on);
    btn.disabled = on;
  }

  /* ---------- scroll reveal ---------- */
  var revealIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px' }) : null;

  function initReveal(root) {
    $$(root, '[data-pi-reveal]').forEach(function (el) {
      if (!once(el, 'piReveal')) return;
      Array.prototype.forEach.call(el.children, function (c, i) { c.style.setProperty('--i', i % 8); });
      if (!revealIO || reduce) el.classList.add('is-in'); else revealIO.observe(el);
    });
  }

  /* ---------- count-up numbers ---------- */
  function initCount(root) {
    $$(root, '[data-pi-count]').forEach(function (el) {
      if (!once(el, 'piCount')) return;
      var target = parseFloat(el.dataset.piCount) || 0;
      var dec = (String(el.dataset.piCount).split('.')[1] || '').length;
      var fmt = function (v) { return v.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
      if (reduce || !('IntersectionObserver' in window)) { el.textContent = fmt(target); return; }
      el.textContent = fmt(0);
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        var t0 = performance.now();
        var step = function (t) {
          var p = clamp((t - t0) / 1600, 0, 1);
          el.textContent = fmt(target * (1 - Math.pow(1 - p, 4)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, { threshold: .4 });
      io.observe(el);
    });
  }

  /* ---------- magnetic buttons ---------- */
  function initMagnet(root) {
    if (!finePointer || reduce) return;
    $$(root, '[data-pi-magnet]').forEach(function (el) {
      if (!once(el, 'piMagnet')) return;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.25;
        var y = (e.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- hero: mouse parallax + scroll drift ---------- */
  function initHero(root) {
    $$(root, '[data-pi-hero]').forEach(function (hero) {
      if (!once(hero, 'piHero') || reduce) return;
      var layers = $$(hero, '[data-depth]');
      var stage = hero.querySelector('[data-pi-drift]');
      var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, visible = true;
      var tick = function () {
        cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
        layers.forEach(function (el) {
          var d = parseFloat(el.dataset.depth) || 10;
          el.style.transform = 'translate3d(' + (cx * d).toFixed(2) + 'px,' + (cy * d).toFixed(2) + 'px,0) rotateX(' + (-cy * d * .15).toFixed(2) + 'deg) rotateY(' + (cx * d * .15).toFixed(2) + 'deg)';
        });
        if (stage) {
          var r = hero.getBoundingClientRect();
          stage.style.transform = 'translate3d(0,' + (clamp(-r.top / r.height, 0, 1) * -60).toFixed(1) + 'px,0)';
        }
        raf = visible && (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 || stage) ? requestAnimationFrame(tick) : 0;
      };
      var kick = function () { if (!raf && visible) raf = requestAnimationFrame(tick); };
      if (finePointer) {
        window.addEventListener('pointermove', function (e) {
          tx = e.clientX / window.innerWidth - 0.5;
          ty = e.clientY / window.innerHeight - 0.5;
          kick();
        }, { passive: true });
      }
      window.addEventListener('scroll', kick, { passive: true });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }).observe(hero);
      }
      kick();
    });
  }

  /* ---------- 3D pinned gallery ---------- */
  function initGallery(root) {
    $$(root, '[data-pi-g3d]').forEach(function (sec) {
      if (!once(sec, 'piG3d')) return;
      var track = sec.querySelector('.pi-g3d__track');
      var bar = sec.querySelector('.pi-g3d__bar i');
      var items = $$(sec, '.pi-g3d__item, .pi-g3d__end');
      if (reduce || !track) { sec.classList.add('is-native'); return; }
      var dist = 0, raf = 0;
      var size = function () {
        dist = Math.max(0, track.scrollWidth - window.innerWidth);
        sec.style.height = (window.innerHeight + dist * 0.9) + 'px';
        update();
      };
      var update = function () {
        raf = 0;
        var r = sec.getBoundingClientRect();
        var total = sec.offsetHeight - window.innerHeight;
        var p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
        track.style.transform = 'translate3d(' + (-dist * p).toFixed(1) + 'px,0,0)';
        if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
        var mid = window.innerWidth / 2;
        items.forEach(function (it) {
          var b = it.getBoundingClientRect();
          var d = clamp((b.left + b.width / 2 - mid) / window.innerWidth, -1, 1);
          var a = Math.abs(d);
          var inner = it.firstElementChild;
          if (!inner) return;
          inner.style.transform = 'perspective(1200px) translateZ(' + (-a * 180).toFixed(1) + 'px) rotateY(' + (-d * 28).toFixed(2) + 'deg)';
          inner.style.opacity = (1 - a * 0.35).toFixed(3);
        });
      };
      window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
      window.addEventListener('resize', size);
      window.addEventListener('load', size);
      size();
    });
  }

  /* ---------- product cards: tilt, glare, swatch preview, quick add ---------- */
  function initCards(root) {
    $$(root, '[data-pi-card]').forEach(function (card) {
      if (!once(card, 'piCard')) return;
      var data = readJSON(card.querySelector('[data-pi-variants]')) || { v: [] };
      var tilt = card.querySelector('.pi-card__tilt');
      var glare = card.querySelector('.pi-glare');
      var main = card.querySelector('.pi-card__main');
      var original = main ? main.currentSrc || main.src : '';
      var quick = card.querySelector('[data-pi-quick]');
      var ci = data.ci, si = data.si;
      var chosen = null; // colour the shopper clicked

      if (finePointer && !reduce && tilt) {
        card.addEventListener('pointermove', function (e) {
          var r = card.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          tilt.style.transition = 'transform .1s linear, box-shadow .5s';
          tilt.style.transform = 'rotateX(' + ((0.5 - y) * 10).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 12).toFixed(2) + 'deg) translateZ(0)';
          if (glare) { glare.style.setProperty('--gx', (x * 100) + '%'); glare.style.setProperty('--gy', (y * 100) + '%'); }
        });
        card.addEventListener('pointerleave', function () { tilt.style.transition = ''; tilt.style.transform = ''; });
      }

      var swap = function (src) {
        if (!main || !src || main.src === src) return;
        var im = new Image();
        im.src = src;
        var show = function () { main.removeAttribute('srcset'); main.src = src; };
        (im.decode ? im.decode() : Promise.resolve()).then(show, show);
      };

      $$(card, '.pi-swatch').forEach(function (sw) {
        var enter = function () { card.classList.add('is-previewing'); swap(sw.dataset.image || original); };
        sw.addEventListener('pointerenter', enter);
        sw.addEventListener('focus', enter);
        sw.addEventListener('click', function (e) {
          e.preventDefault();
          chosen = sw.dataset.value;
          original = sw.dataset.image || original;
          $$(card, '.pi-swatch').forEach(function (s) { s.classList.toggle('is-on', s === sw); });
          sw.classList.remove('is-pop'); void sw.offsetWidth; sw.classList.add('is-pop');
          renderQuick();
        });
      });
      var sws = card.querySelector('.pi-swatches');
      if (sws) sws.addEventListener('pointerleave', function () { card.classList.remove('is-previewing'); swap(original); });

      function renderQuick() {
        if (!quick) return;
        var vs = data.v.filter(function (v) { return ci == null || !chosen || v.o[ci] === chosen; });
        var list = quick.querySelector('.pi-quick__sizes');
        list.innerHTML = '';
        if (si == null || vs.length <= 1) {
          var v = vs.filter(function (x) { return x.a; })[0];
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'pi-btn pi-btn--block';
          b.innerHTML = '<span class="pi-spin"></span><span>' + (v ? (quick.dataset.addLabel || 'Quick add') : (quick.dataset.soldLabel || 'Sold out')) + '</span>';
          if (!v) b.disabled = true; else b.addEventListener('click', function () { add(v, b); });
          list.appendChild(b);
          return;
        }
        var seen = {};
        vs.forEach(function (v) {
          var size = v.o[si];
          if (seen[size]) { if (v.a && seen[size].disabled) { seen[size].disabled = false; seen[size].classList.remove('is-out'); seen[size]._v = v; } return; }
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'pi-chip' + (v.a ? '' : ' is-out');
          b.textContent = size;
          b.disabled = !v.a;
          b._v = v;
          b.setAttribute('aria-label', (quick.dataset.addLabel || 'Quick add') + ' ' + size);
          b.addEventListener('click', function () { add(b._v, b); });
          seen[size] = b;
          list.appendChild(b);
        });
      }
      function add(v, btn) {
        busy(btn, true);
        addToCart([{ id: v.id, quantity: 1 }], { message: data.t + (v.o.length && v.o[0] !== 'Default Title' ? ' — ' + v.o.join(' / ') : ''), image: original })
          .catch(function () {})
          .then(function () { busy(btn, false); });
      }
      renderQuick();
    });
  }

  /* ---------- tabs (product grid) ---------- */
  function initTabs(root) {
    $$(root, '[data-pi-tabs]').forEach(function (wrap) {
      if (!once(wrap, 'piTabs')) return;
      var tabs = $$(wrap, '[role=tab]');
      var panels = $$(wrap, '[role=tabpanel]');
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () {
          tabs.forEach(function (x, j) { x.classList.toggle('is-on', j === i); x.setAttribute('aria-selected', j === i); });
          panels.forEach(function (p, j) { p.hidden = j !== i; });
        });
        t.addEventListener('keydown', function (e) {
          var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (!n) return;
          var next = tabs[(i + n + tabs.length) % tabs.length];
          next.focus(); next.click();
        });
      });
    });
  }

  /* ---------- paint-splash image swap ---------- */
  var DROPS = (function () {
    var rnd = function (n) { var x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
    var out = [];
    for (var i = 0; i < 14; i++) {
      var a = rnd(i) * Math.PI * 2, r = 60 + rnd(i + 20) * 160;
      out.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: 0.5 + rnd(i + 40) * 1.2, t: Math.round(rnd(i + 60) * 120) });
    }
    return out;
  })();

  // Reveals a new photo in `frame`. With a splash ({hex, x, y} in % of the frame),
  // a wave of that colour's ink floods out from the swatch and droplets fly.
  function paintSwap(frame, src, alt, splash) {
    var layers = $$(frame, '.pi-pdp__layer');
    var top = layers[layers.length - 1];
    if (top && top.dataset.src === src) return;
    var im = new Image();
    im.src = src;
    var show = function () {
      var layer = document.createElement('div');
      layer.className = 'pi-pdp__layer';
      layer.dataset.src = src;
      var img = document.createElement('img');
      img.src = src; img.alt = alt || ''; img.draggable = false;
      if (splash && !reduce) {
        layer.style.setProperty('--ox', splash.x + '%');
        layer.style.setProperty('--oy', splash.y + '%');
        layer.style.setProperty('--ink', splash.hex);
        var wave = document.createElement('span'); wave.className = 'pi-ink-wave';
        layer.appendChild(wave);
        img.className = 'pi-paint-reveal';
        layer.appendChild(img);
        DROPS.forEach(function (d) {
          var s = document.createElement('span');
          s.className = 'pi-drop';
          s.style.cssText = '--dx:' + d.x + 'px;--dy:' + d.y + 'px;--ds:' + d.s + ';animation-delay:' + d.t + 'ms';
          layer.appendChild(s);
        });
      } else {
        img.className = 'pi-fade-in';
        layer.appendChild(img);
      }
      var lens = frame.querySelector('.pi-lens');
      frame.insertBefore(layer, lens);
      setTimeout(function () {
        // drop the photos underneath once the new one covers them
        $$(frame, '.pi-pdp__layer').forEach(function (l) {
          if (l !== layer && (l.compareDocumentPosition(layer) & Node.DOCUMENT_POSITION_FOLLOWING)) l.remove();
        });
        $$(layer, '.pi-ink-wave, .pi-drop').forEach(function (n) { n.remove(); });
        img.className = '';
      }, 950);
    };
    (im.decode ? im.decode() : Promise.resolve()).then(show, show);
  }

  // A colour with no photo of its own: still splash its ink over the current photo.
  function inkPulse(frame, splash) {
    var layer = document.createElement('div');
    layer.className = 'pi-ink-pulse';
    layer.style.setProperty('--ox', splash.x + '%');
    layer.style.setProperty('--oy', splash.y + '%');
    layer.style.setProperty('--ink', splash.hex);
    layer.innerHTML = '<span class="pi-ink-wave"></span>';
    DROPS.forEach(function (d) {
      var s = document.createElement('span');
      s.className = 'pi-drop';
      s.style.cssText = '--dx:' + d.x + 'px;--dy:' + d.y + 'px;--ds:' + d.s + ';animation-delay:' + d.t + 'ms';
      layer.appendChild(s);
    });
    frame.insertBefore(layer, frame.querySelector('.pi-lens'));
    setTimeout(function () { layer.remove(); }, 950);
  }

  /* ---------- product showcase (works as a main product section too) ---------- */
  function initPdp(root) {
    $$(root, '[data-pi-pdp]').forEach(function (sec) {
      if (!once(sec, 'piPdp')) return;
      var data = readJSON(sec.querySelector('[data-pi-product]'));
      if (!data) return;
      var frame = sec.querySelector('.pi-pdp__frame');
      var form = sec.querySelector('[data-pi-buy]');
      var idInput = form && form.querySelector('[name=id]');
      var priceEl = sec.querySelector('[data-pi-price]');
      var btn = sec.querySelector('[data-pi-add]');
      var qty = sec.querySelector('.pi-qty input');
      var sticky = sec.querySelector('.pi-sticky-buy');
      var note = sec.querySelector('[data-pi-nophoto]');
      var selected = (data.variants.filter(function (v) { return v.id === data.current; })[0] || data.variants[0]).options.slice();

      var findVariant = function () {
        return data.variants.filter(function (v) { return v.options.every(function (o, i) { return o === selected[i]; }); })[0];
      };
      var refresh = function (splash) {
        var v = findVariant();
        // grey out values that cannot be bought with the other current picks
        $$(sec, '[data-pi-opt]').forEach(function (b) {
          var i = +b.dataset.piOpt;
          var ok = data.variants.some(function (x) {
            return x.available && x.options[i] === b.dataset.value && x.options.every(function (o, j) { return j === i || o === selected[j]; });
          });
          b.classList.toggle('is-out', !ok);
          var on = selected[i] === b.dataset.value;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', on);
        });
        $$(sec, '[data-pi-opt-label]').forEach(function (l) {
          var t = selected[+l.dataset.piOptLabel];
          if (l.textContent !== t) { l.textContent = t; l.classList.remove('pi-color-tag'); void l.offsetWidth; l.classList.add('pi-color-tag'); }
        });
        if (!v) {
          if (btn) { btn.disabled = true; btn.lastElementChild.textContent = data.labels.unavailable; }
          return;
        }
        if (idInput) idInput.value = v.id;
        if (priceEl) priceEl.innerHTML = v.compare > v.price ? '<span>' + money(v.price) + '</span><s>' + money(v.compare) + '</s>' : '<span>' + money(v.price) + '</span>';
        priceEl && priceEl.classList.toggle('pi-price--sale', v.compare > v.price);
        if (btn) { btn.disabled = !v.available; btn.lastElementChild.textContent = v.available ? data.labels.add : data.labels.soldout; }
        if (sticky) {
          sticky.querySelector('small').textContent = v.title + ' · ' + money(v.price);
          var sb = sticky.querySelector('button'); sb.disabled = !v.available;
        }
        if (frame && !v.image && splash && !reduce) inkPulse(frame, splash);
        if (note) note.hidden = !!v.image || !frame;
        if (v.image && frame) {
          paintSwap(frame, v.image, data.title, splash);
          $$(sec, '.pi-pdp__thumb').forEach(function (t) { t.classList.toggle('is-on', t.dataset.src === v.image); });
          if (sticky) sticky.querySelector('img').src = v.image;
        }
        if (data.isMain && window.history.replaceState) {
          var u = new URL(window.location.href); u.searchParams.set('variant', v.id);
          window.history.replaceState({}, '', u.toString());
        }
      };

      $$(sec, '[data-pi-opt]').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = +b.dataset.piOpt;
          selected[i] = b.dataset.value;
          // if this combination doesn't exist, jump to the closest one that does
          if (!findVariant()) {
            var alt = data.variants.filter(function (x) { return x.options[i] === b.dataset.value && x.available; })[0] || data.variants.filter(function (x) { return x.options[i] === b.dataset.value; })[0];
            if (alt) selected = alt.options.slice();
          }
          var splash = null;
          if (b.dataset.hex && frame) {
            var fr = frame.getBoundingClientRect(), br = b.getBoundingClientRect();
            splash = {
              hex: b.dataset.hex,
              x: clamp(((br.left + br.width / 2 - fr.left) / fr.width) * 100, 0, 100),
              y: clamp(((br.top + br.height / 2 - fr.top) / fr.height) * 100, 0, 100)
            };
            b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop');
          }
          refresh(splash);
        });
      });

      $$(sec, '.pi-pdp__thumb').forEach(function (t) {
        t.addEventListener('click', function () {
          paintSwap(frame, t.dataset.src, data.title, null);
          $$(sec, '.pi-pdp__thumb').forEach(function (x) { x.classList.toggle('is-on', x === t); });
        });
      });

      // zoom lens
      if (frame && finePointer) {
        var lens = frame.querySelector('.pi-lens');
        var zoom = 2.4;
        frame.addEventListener('pointerenter', function () {
          var layers = $$(frame, '.pi-pdp__layer img');
          var src = layers.length ? layers[layers.length - 1].src : '';
          lens.style.backgroundImage = 'url("' + src.replace(/width=\d+/, 'width=1800') + '")';
          frame.classList.add('is-zoom');
        });
        frame.addEventListener('pointerleave', function () { frame.classList.remove('is-zoom'); });
        frame.addEventListener('pointermove', function (e) {
          var r = frame.getBoundingClientRect();
          var x = e.clientX - r.left, y = e.clientY - r.top;
          lens.style.left = x + 'px'; lens.style.top = y + 'px';
          lens.style.backgroundSize = (r.width * zoom) + 'px auto';
          // keep the photo's object-position (50% 15%) so the lens lines up with what you see
          lens.style.backgroundPosition = (-(x * zoom - 95)) + 'px ' + (-(y * zoom - 95)) + 'px';
        });
      }

      // quantity
      $$(sec, '[data-pi-step]').forEach(function (b) {
        b.addEventListener('click', function () { qty.value = Math.max(1, (+qty.value || 1) + (+b.dataset.piStep)); });
      });

      var submit = function (e, button) {
        if (e) e.preventDefault();
        var v = findVariant();
        if (!v || !v.available) return;
        busy(button, true);
        addToCart([{ id: v.id, quantity: Math.max(1, +(qty && qty.value) || 1) }], { message: data.title + ' — ' + v.title, image: v.image || data.image })
          .catch(function () {})
          .then(function () { busy(button, false); refresh(null); });
      };
      if (form) form.addEventListener('submit', function (e) { submit(e, btn); });
      if (sticky) {
        sticky.querySelector('button').addEventListener('click', function () { submit(null, sticky.querySelector('button')); });
        if ('IntersectionObserver' in window && btn) {
          new IntersectionObserver(function (es) {
            var below = es[0].boundingClientRect.top < 0;
            sticky.classList.toggle('is-on', !es[0].isIntersecting && below);
          }).observe(btn);
        }
      }
      refresh(null);
    });
  }

  /* ---------- shop the look ---------- */
  function initLook(root) {
    $$(root, '[data-pi-look]').forEach(function (sec) {
      if (!once(sec, 'piLook')) return;
      var spots = $$(sec, '.pi-spot');
      var items = $$(sec, '.pi-look__item');
      var stage = sec.querySelector('.pi-look__stage');
      // i = index in the product list; a spot names its item with data-item
      // (items that aren't in the photo have no spot)
      var pick = function (i) {
        var spot = null;
        spots.forEach(function (s) {
          var on = +s.dataset.item === i;
          if (on) spot = s;
          s.classList.toggle('is-on', on); s.setAttribute('aria-expanded', on);
        });
        items.forEach(function (it, j) { it.classList.toggle('is-on', j === i); });
        if (stage) stage.classList.toggle('is-focus', !!spot);
        var img = stage && stage.querySelector('img');
        if (spot && img) img.style.transformOrigin = spot.style.left + ' ' + spot.style.top;
        if (spot && window.innerWidth < 990) items[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
      };
      spots.forEach(function (s) {
        var i = +s.dataset.item;
        s.addEventListener('click', function () { pick(s.classList.contains('is-on') ? -1 : i); });
        if (finePointer) s.addEventListener('pointerenter', function () { pick(i); });
      });
      items.forEach(function (it, i) {
        it.addEventListener('pointerenter', function () { pick(i); });
        var b = it.querySelector('[data-pi-look-add]');
        var sel = it.querySelector('select');
        if (b) b.addEventListener('click', function () {
          var id = sel ? +sel.value : +b.dataset.variant;
          busy(b, true);
          addToCart([{ id: id, quantity: 1 }], { message: it.querySelector('h3').textContent, image: it.querySelector('img') && it.querySelector('img').src })
            .catch(function () {})
            .then(function () { busy(b, false); });
        });
      });
      var all = sec.querySelector('[data-pi-look-all]');
      if (all) all.addEventListener('click', function () {
        var lines = items.map(function (it) {
          var sel = it.querySelector('select'); var b = it.querySelector('[data-pi-look-add]');
          return b && !b.disabled ? { id: sel ? +sel.value : +b.dataset.variant, quantity: 1 } : null;
        }).filter(Boolean);
        if (!lines.length) return;
        busy(all, true);
        addToCart(lines, { message: lines.length + ' items added' }).catch(function () {}).then(function () { busy(all, false); });
      });
    });
  }

  /* ---------- team kit builder ---------- */
  function confetti(x, y) {
    if (reduce) return;
    var colors = ['#e11d2a', '#ffffff', '#0b0b0c', '#1d2740'];
    for (var i = 0; i < 28; i++) {
      var c = document.createElement('span');
      c.className = 'pi-confetti';
      var a = Math.random() * Math.PI * 2, r = 80 + Math.random() * 220;
      c.style.cssText = 'left:' + x + 'px;top:' + y + 'px;background:' + colors[i % colors.length] + ';--x:' + Math.cos(a) * r + 'px;--y:' + (Math.sin(a) * r - 80) + 'px;--r:' + (Math.random() * 720 - 360) + 'deg';
      document.body.appendChild(c);
      setTimeout(function (n) { n.remove(); }.bind(null, c), 1400);
    }
  }

  function initKit(root) {
    $$(root, '[data-pi-kit]').forEach(function (sec) {
      if (!once(sec, 'piKit')) return;
      var cfg = readJSON(sec.querySelector('[data-pi-kit-config]')) || {};
      var products = $$(sec, '.pi-kit__item').map(function (el) {
        return { el: el, d: readJSON(el.querySelector('[data-pi-kit-product]')), color: null, qty: {} };
      }).filter(function (p) { return p.d; });
      var range = sec.querySelector('[data-pi-people]');
      var out = sec.querySelector('[data-pi-people-out]');
      var lines = sec.querySelector('.pi-kit__lines');
      var totalEl = sec.querySelector('[data-pi-kit-total]');
      var piecesEl = sec.querySelector('[data-pi-kit-pieces]');
      var tierEl = sec.querySelector('.pi-kit__tier');
      var meter = sec.querySelector('.pi-kit__meter i');
      var msg = sec.querySelector('.pi-kit__msg');
      var addBtn = sec.querySelector('[data-pi-kit-add]');
      var people = function () { return +(range && range.value) || 10; };

      var variantsFor = function (p) {
        return p.d.variants.filter(function (v) { return p.d.ci == null || v.o[p.d.ci] === p.color; });
      };
      var sizeKey = function (p, v) { return p.d.si == null ? '__one' : v.o[p.d.si]; };

      products.forEach(function (p) {
        var firstAvail = p.d.variants.filter(function (v) { return v.a; })[0] || p.d.variants[0];
        p.color = p.d.ci == null ? null : firstAvail.o[p.d.ci];
        var lbl = p.el.querySelector('[data-pi-kit-color]');
        if (lbl && p.color) lbl.textContent = p.color;
        var sw = $$(p.el, '.pi-swatch');
        sw.forEach(function (b) {
          b.classList.toggle('is-on', b.dataset.value === p.color);
          b.addEventListener('click', function () {
            p.color = b.dataset.value;
            sw.forEach(function (x) { x.classList.toggle('is-on', x === b); });
            b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop');
            var img = p.el.querySelector('.pi-kit__img img');
            if (b.dataset.image && img) {
              var fr = p.el.querySelector('.pi-kit__img');
              paintSwapSimple(fr, img, b.dataset.image, b.dataset.hex);
            }
            if (lbl) lbl.textContent = p.color;
            buildSizes(p);
            render();
          });
        });
        var fill = p.el.querySelector('.pi-kit__fill');
        if (fill) fill.addEventListener('click', function () { autoFill(p); });
        buildSizes(p);
      });

      // simple version of the splash for the small kit images
      function paintSwapSimple(frame, img, src, hex) {
        if (reduce || !hex) { img.src = src; return; }
        frame.style.setProperty('--ox', '50%'); frame.style.setProperty('--oy', '100%'); frame.style.setProperty('--ink', hex);
        var wave = document.createElement('span'); wave.className = 'pi-ink-wave';
        frame.appendChild(wave);
        setTimeout(function () { img.src = src; }, 300);
        setTimeout(function () { wave.remove(); }, 900);
      }

      function buildSizes(p) {
        var box = p.el.querySelector('.pi-kit__sizes');
        var prev = p.qty;
        p.qty = {};
        box.innerHTML = '';
        variantsFor(p).forEach(function (v) {
          var key = sizeKey(p, v);
          var wrap = document.createElement('div');
          wrap.className = 'pi-kit__size';
          var id = 'pi-k-' + v.id;
          wrap.innerHTML = '<label for="' + id + '"></label><input id="' + id + '" type="number" inputmode="numeric" min="0" max="999" placeholder="0">';
          wrap.querySelector('label').textContent = key === '__one' ? (cfg.qtyLabel || 'Qty') : key;
          var input = wrap.querySelector('input');
          input.disabled = !v.a;
          input.value = v.a && prev[key] ? prev[key].n : '';
          if (v.a && prev[key]) p.qty[key] = { v: v, n: prev[key].n };
          input.addEventListener('input', function () {
            var n = Math.max(0, Math.min(999, parseInt(input.value, 10) || 0));
            if (n) p.qty[key] = { v: v, n: n }; else delete p.qty[key];
            render();
          });
          box.appendChild(wrap);
        });
      }

      // one tap: a size for everyone, in a typical team spread
      function autoFill(p) {
        var vs = variantsFor(p).filter(function (v) { return v.a; });
        if (!vs.length) return;
        var pref = ['M', 'L', 'XL', 'S', '2XL', 'XXL', 'XS', '3XL'];
        var order = vs.slice().sort(function (a, b) {
          var ia = pref.indexOf(sizeKey(p, a)), ib = pref.indexOf(sizeKey(p, b));
          return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        }).slice(0, 5);
        var split = [0.3, 0.35, 0.2, 0.1, 0.05];
        var left = people(), q = {};
        order.forEach(function (v, k) {
          var n = k === order.length - 1 ? left : Math.min(left, Math.round(people() * split[k]));
          q[sizeKey(p, v)] = { v: v, n: n }; left -= n;
        });
        if (left > 0) q[sizeKey(p, order[0])].n += left;
        Object.keys(q).forEach(function (k) { if (!q[k].n) delete q[k]; });
        p.qty = q;
        $$(p.el, '.pi-kit__size').forEach(function (w) {
          var key = w.querySelector('label').textContent;
          var k = p.d.si == null ? '__one' : key;
          w.querySelector('input').value = q[k] ? q[k].n : '';
        });
        render();
      }

      function render() {
        var total = 0, pieces = 0;
        lines.innerHTML = '';
        products.forEach(function (p) {
          var n = 0, sub = 0;
          Object.keys(p.qty).forEach(function (k) { n += p.qty[k].n; sub += p.qty[k].n * p.qty[k].v.p; });
          p.el.classList.toggle('is-filled', n > 0);
          total += sub; pieces += n;
          if (n) {
            var row = document.createElement('div');
            row.innerHTML = '<span></span><b></b>';
            row.firstChild.textContent = n + ' × ' + p.d.t + (p.color ? ' (' + p.color + ')' : '');
            row.lastChild.textContent = money(sub);
            lines.appendChild(row);
          }
        });
        if (!pieces) lines.innerHTML = '<div><span style="opacity:.6">' + (cfg.emptyLabel || 'Add sizes to build your kit') + '</span></div>';
        totalEl.textContent = money(total);
        piecesEl.textContent = pieces;
        var goal = +cfg.goal || 0;
        if (goal && tierEl) {
          var leftN = Math.max(0, goal - pieces);
          tierEl.textContent = leftN ? (cfg.tierTodo || '[n] more pieces to unlock team pricing').replace('[n]', leftN) : (cfg.tierDone || 'Team pricing unlocked at checkout');
          if (meter) meter.style.width = Math.min(100, pieces / goal * 100) + '%';
        }
        addBtn.disabled = !pieces;
      }

      if (range) range.addEventListener('input', function () { out.textContent = range.value; });
      var fillAll = sec.querySelector('[data-pi-kit-fill-all]');
      if (fillAll) fillAll.addEventListener('click', function () { products.forEach(autoFill); });

      addBtn.addEventListener('click', function () {
        msg.textContent = '';
        var items = [];
        var kitId = 'KIT-' + Date.now().toString(36).toUpperCase().slice(-6);
        products.forEach(function (p) {
          Object.keys(p.qty).forEach(function (k) {
            var it = { id: p.qty[k].v.id, quantity: p.qty[k].n };
            if (cfg.tagLines) it.properties = { Kit: (cfg.kitName || 'Team kit') + ' ' + kitId };
            items.push(it);
          });
        });
        if (!items.length) { msg.textContent = cfg.emptyLabel || 'Add sizes first'; return; }
        busy(addBtn, true);
        addToCart(items, { message: (cfg.kitName || 'Team kit') + ' added' })
          .then(function () {
            var r = addBtn.getBoundingClientRect();
            confetti(r.left + r.width / 2, r.top);
          })
          .catch(function (e) { msg.textContent = (e && e.description) || 'Something went wrong.'; })
          .then(function () { busy(addBtn, false); });
      });
      render();
    });
  }

  /* ---------- page-transition race bar (full page loads) ---------- */
  function initRace() {
    var bar = document.querySelector('.pi-race');
    if (!bar || bar.dataset.on) return;
    bar.dataset.on = '1';
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      if (/\/(cart|checkout)/.test(url.pathname) && a.closest('cart-drawer')) return;
      bar.classList.remove('is-on'); void bar.offsetWidth; bar.classList.add('is-on');
    });
    window.addEventListener('pageshow', function () { bar.classList.remove('is-on'); });
  }

  /* ---------- boot ---------- */
  function init(root) {
    root = root || document;
    initReveal(root); initCount(root); initMagnet(root); initHero(root); initGallery(root);
    initCards(root); initTabs(root); initPdp(root); initLook(root); initKit(root);
  }
  document.documentElement.classList.remove('no-js');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); initRace(); });
  else { init(); initRace(); }
  document.addEventListener('shopify:section:load', function (e) { init(e.target); });
})();
