/*
 * 上帝模拟器 离线版 · 开发者模式面板
 * 原版依赖 B 站 App 容器（window.toy），离线版无 SDK；
 * 本脚本提供纯前端调试面板，不修改游戏核心逻辑，仅操作运行时状态。
 * 快捷操作：F2 开关面板 / F3 无限神力 / F8 导出存档
 * 悬浮球可拖动，位置保存在 localStorage，双击或面板内按钮可复位。
 */
(function () {
  'use strict';
  if (window.__DEV_PANEL__) return;
  window.__DEV_PANEL__ = 1;

  var SAVE_KEY = 'guciv_v1';
  var POS_KEY = 'guciv_dev_btn';
  var BTN = 36;
  var PANEL_W = 272;
  var PANEL_H_EST = 360;

  function getWorld() {
    try { if (typeof world !== 'undefined') return world; } catch (e) {}
    return (typeof window.world !== 'undefined') ? window.world : null;
  }
  function getSt() {
    try { if (typeof st !== 'undefined') return st; } catch (e) {}
    return (typeof window.st !== 'undefined') ? window.st : null;
  }
  function getSim() {
    try { if (typeof Sim !== 'undefined' && Sim) return Sim; } catch (e) {}
    return window.Sim || null;
  }

  var flag = { mana: false, fps: 0, frames: 0, last: performance.now() };
  var btnPos = null;
  try { btnPos = JSON.parse(localStorage.getItem(POS_KEY) || 'null'); } catch (e) { btnPos = null; }
  if (btnPos && (typeof btnPos.left !== 'number' || typeof btnPos.top !== 'number')) btnPos = null;

  /* ---------- 运行时扰动 ---------- */
  function tick() {
    var w = getWorld(), sim = getSim();
    if (flag.mana && w && sim && sim.C && sim.C.manaMax) {
      w.mana = sim.C.manaMax;
      if (typeof w.rmana === 'number') w.rmana = sim.C.manaMax;
    }
    flag.frames++;
    var now = performance.now();
    if (now - flag.last >= 500) {
      flag.fps = Math.round(flag.frames * 1000 / (now - flag.last));
      flag.frames = 0;
      flag.last = now;
      paint();
    }
    requestAnimationFrame(tick);
  }

  /* ---------- UI ---------- */
  var toggle, panel, statusEl;

  function css() {
    var s = document.createElement('style');
    s.textContent = [
      '#dev-toggle{position:fixed;right:12px;top:12px;z-index:2147483000;width:36px;height:36px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(20,24,20,.72);color:#ffe28a;font-size:16px;cursor:grab;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(6px);touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 2px 10px rgba(0,0,0,.35)}',
      '#dev-toggle.dragging{cursor:grabbing;opacity:.85}',
      '#dev-panel{display:none;position:fixed;z-index:2147482999;width:246px;background:rgba(16,20,16,.93);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:10px 12px;backdrop-filter:blur(8px);box-shadow:0 8px 26px rgba(0,0,0,.45);font:12px/1.6 -apple-system,"Segoe UI",Roboto,"PingFang SC","Microsoft YaHei",sans-serif;color:#e8e3d4;user-select:none;-webkit-user-select:none}',
      '#dev-panel.on{display:block}',
      '#dev-panel h4{margin:0 0 6px;font-size:12px;letter-spacing:.5px;color:#ffe28a;font-weight:700;display:flex;justify-content:space-between;align-items:center}',
      '#dev-panel .st{font-family:ui-monospace,Consolas,monospace;font-size:11px;color:#9fb59f;border-top:1px dashed rgba(255,255,255,.14);border-bottom:1px dashed rgba(255,255,255,.14);padding:6px 0;margin:6px 0 8px;white-space:pre-line}',
      '#dev-panel button{display:block;width:100%;margin:4px 0;padding:6px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#e8e3d4;font-size:12px;cursor:pointer;text-align:left}',
      '#dev-panel button:hover{background:rgba(255,255,255,.14)}',
      '#dev-panel button.on{background:rgba(127,208,90,.22);border-color:rgba(127,208,90,.55);color:#cdf0b6}',
      '#dev-panel .row{display:flex;gap:4px}',
      '#dev-panel .row button{text-align:center}',
      '#dev-panel .hint{font-size:10px;color:#8a9a8a;margin-top:6px;line-height:1.5}'
    ].join('');
    document.head.appendChild(s);
  }

  function el(tag, attrs, html) {
    var d = document.createElement(tag);
    if (attrs) for (var k in attrs) d.setAttribute(k, attrs[k]);
    if (html != null) d.innerHTML = html;
    return d;
  }

  function paint() {
    if (!statusEl) return;
    var w = getWorld(), stt = getSt(), sim = getSim();
    var lines = [];
    lines.push('FPS ' + flag.fps + '   单位 ' + (w && w.units ? w.units.length : 0));
    lines.push('模拟时间 ' + (w && typeof w.t === 'number' ? w.t.toFixed(0) + 's' : '—') +
               '   速度 ' + (stt && stt.speed != null ? stt.speed + '×' : '—'));
    lines.push('神力 ' + (w && typeof w.mana === 'number' ? w.mana.toFixed(1) : '—') +
               ' / ' + (sim && sim.C && sim.C.manaMax ? sim.C.manaMax : '—') +
               '   沙盒 ' + (w && w.sandbox ? '是' : '否'));
    lines.push('B4FX ' + (typeof B4FX !== 'undefined' ? (B4FX ? '开' : '关') : '?'));
    statusEl.textContent = lines.join('\n');
  }

  /* ---------- 位置 ---------- */
  function clampPos() {
    if (!btnPos) return;
    btnPos.left = Math.max(0, Math.min(btnPos.left, window.innerWidth - BTN));
    btnPos.top = Math.max(0, Math.min(btnPos.top, window.innerHeight - BTN));
  }

  function applyPos() {
    if (!toggle || !panel) return;
    if (!btnPos) {
      toggle.style.left = 'auto'; toggle.style.top = '12px';
      toggle.style.right = '12px';
      panel.style.left = 'auto'; panel.style.right = '12px';
      panel.style.top = '56px'; panel.style.bottom = 'auto';
      return;
    }
    clampPos();
    var l = btnPos.left, t = btnPos.top;
    toggle.style.right = 'auto';
    toggle.style.left = l + 'px';
    toggle.style.top = t + 'px';

    var onRight = (l + BTN / 2) >= window.innerWidth / 2;
    var pw = Math.min(PANEL_W, window.innerWidth - 16);
    var pl = onRight ? (l + BTN - pw) : l;
    pl = Math.max(8, Math.min(pl, window.innerWidth - pw - 8));
    panel.style.right = 'auto';
    panel.style.left = pl + 'px';
    panel.style.width = Math.min(246, pw - 24) + 'px';

    var openUp = (t > window.innerHeight * 0.55);
    if (openUp) {
      panel.style.top = 'auto';
      panel.style.bottom = Math.max(8, window.innerHeight - t + 6) + 'px';
    } else {
      panel.style.bottom = 'auto';
      panel.style.top = Math.min(t + BTN + 6, window.innerHeight - PANEL_H_EST - 8) + 'px';
    }
  }

  function resetPos() {
    btnPos = null;
    try { localStorage.removeItem(POS_KEY); } catch (e) {}
    applyPos();
  }

  function togglePanel() {
    panel.classList.toggle('on');
    applyPos();
    paint();
  }

  function bindDrag() {
    var drag = null;
    toggle.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button !== 0) return;
      var r = toggle.getBoundingClientRect();
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, moved: false, lp: 0 };
      try { toggle.setPointerCapture(e.pointerId); } catch (err) {}
      toggle.classList.add('dragging');
      e.preventDefault();
    });

    toggle.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && (Math.abs(e.clientX - drag.sx) > 4 || Math.abs(e.clientY - drag.sy) > 4)) drag.moved = true;
      if (!drag.moved) return;
      if (e.timeStamp - drag.lp < 16) return;
      drag.lp = e.timeStamp;
      btnPos = { left: e.clientX - drag.ox, top: e.clientY - drag.oy };
      applyPos();
      e.preventDefault();
    });

    function end(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var moved = drag.moved;
      drag = null;
      toggle.classList.remove('dragging');
      try { toggle.releasePointerCapture(e.pointerId); } catch (err) {}
      if (moved) {
        try { localStorage.setItem(POS_KEY, JSON.stringify(btnPos)); } catch (err) {}
      } else {
        togglePanel();
      }
    }
    toggle.addEventListener('pointerup', end);
    toggle.addEventListener('pointercancel', end);

    // 双击复位
    toggle.addEventListener('dblclick', function (e) { e.preventDefault(); resetPos(); });

    window.addEventListener('resize', applyPos);
    window.addEventListener('orientationchange', function () { setTimeout(applyPos, 120); });
  }

  function btn(label, onClick) {
    var b = el('button', {}, label);
    b.addEventListener('click', onClick);
    return b;
  }

  function download(name, text) {
    var blob = new Blob([text], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function build() {
    css();

    toggle = el('div', { id: 'dev-toggle', title: '开发者模式 (F2)｜可拖动，双击复位' }, '🛠');
    panel = el('div', { id: 'dev-panel' });

    var head = el('h4', {}, '开发者模式 <span style="color:#8a9a8a;font-weight:400">F2 收起</span>');
    statusEl = el('div', { class: 'st' }, '初始化…');
    panel.appendChild(head);
    panel.appendChild(statusEl);

    var bMana = btn('无限神力：关', function () { setMana(!flag.mana); });
    function setMana(on) {
      flag.mana = on;
      bMana.textContent = '无限神力：' + (on ? '开' : '关');
      bMana.classList.toggle('on', on);
    }
    panel.appendChild(bMana);

    var speedBox = el('div', { class: 'row' });
    [1, 2, 4, 8].forEach(function (v) {
      var b = btn(v + '×', function () {
        var stt = getSt();
        if (stt) stt.speed = v;
        [].forEach.call(speedBox.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
      });
      b.style.flex = '1';
      speedBox.appendChild(b);
    });
    panel.appendChild(speedBox);

    panel.appendChild(btn('导出存档 JSON (F8)', function () {
      var raw = null;
      try { raw = localStorage.getItem(SAVE_KEY); } catch (e) {}
      download('guciv_save_' + Date.now() + '.json', raw || '{}');
    }));

    var fileInput = el('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
    fileInput.addEventListener('change', function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          JSON.parse(String(fr.result));
          localStorage.setItem(SAVE_KEY, String(fr.result));
          alert('存档已导入，刷新页面后生效。');
        } catch (e) { alert('导入失败：不是合法 JSON'); }
      };
      fr.readAsText(f);
      fileInput.value = '';
    });
    panel.appendChild(fileInput);
    panel.appendChild(btn('导入存档 JSON', function () { fileInput.click(); }));

    panel.appendChild(btn('清空本地存档', function () {
      if (!confirm('清空后本地进度（含关注/三连解锁状态）将重置，确定？')) return;
      try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
      alert('已清空，刷新页面生效。');
    }));

    panel.appendChild(btn('复位按钮位置', function () { resetPos(); }));
    panel.appendChild(btn('刷新页面', function () { location.reload(); }));

    panel.appendChild(el('div', { class: 'hint' },
      '离线版已解除关注/三连限制。<br>拖动 🛠 可换位置，双击复位。<br>F3 无限神力 · F8 导出存档 · ?dev 参数启用原版调试模式（无限神力 + 解除神迹 60 秒时间锁）'));

    document.body.appendChild(panel);
    document.body.appendChild(toggle);

    applyPos();
    bindDrag();

    window.addEventListener('keydown', function (e) {
      if (e.key === 'F2') { e.preventDefault(); togglePanel(); }
      else if (e.key === 'F3') { e.preventDefault(); setMana(!flag.mana); }
      else if (e.key === 'F8') { e.preventDefault(); try { var raw = localStorage.getItem(SAVE_KEY); download('guciv_save_' + Date.now() + '.json', raw || '{}'); } catch (err) {} }
    });
  }

  function boot() {
    if (!document.body) { setTimeout(boot, 60); return; }
    build();
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
