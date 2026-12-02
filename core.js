function lum(c) { var v = [c[0], c[1], c[2]].map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
function ratio(a, b) { var x = lum(a), y = lum(b), hi = Math.max(x, y), lo = Math.min(x, y); return (hi + 0.05) / (lo + 0.05); }
function parseColor(s) {
  s = String(s || '').trim().toLowerCase();
  var m = /^#([0-9a-f]{3})$/.exec(s); if (m) return m[1].split('').map(function (h) { return parseInt(h + h, 16); });
  m = /^#([0-9a-f]{6})$/.exec(s); if (m) return [0, 2, 4].map(function (i) { return parseInt(m[1].substr(i, 2), 16); });
  m = /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/.exec(s); if (m) return [+m[1], +m[2], +m[3]];
  var names = { white: [255, 255, 255], black: [0, 0, 0], red: [255, 0, 0], gray: [128, 128, 128], grey: [128, 128, 128] };
  return names[s] || null;
}
function text(s) { return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
function attr(tag, name) { var m = new RegExp('\\b' + name + '=("([^"]*)"|\'([^\']*)\')', 'i').exec(tag); return m ? (m[2] != null ? m[2] : m[3]) : null; }
function scan(html) {
  var out = [], add = function (sev, rule, msg) { out.push({ sev: sev, rule: rule, msg: msg }); };
  if (!/<html[^>]+lang=/i.test(html) && /<html/i.test(html)) add('medium', 'Language', 'The html element has no lang attribute.');
  if (/<html/i.test(html) && !/<main\b|role=["']main["']/i.test(html)) add('low', 'Landmarks', 'No main landmark.');
  (html.match(/<img\b[^>]*>/gi) || []).forEach(function (t) { var a = attr(t, 'alt'); if (a === null) add('high', 'Image alt', 'Image has no alt attribute: ' + (attr(t, 'src') || t.slice(0, 40))); });
  var labels = {}; (html.match(/<label\b[^>]*>/gi) || []).forEach(function (t) { var f = attr(t, 'for'); if (f) labels[f] = true; });
  (html.match(/<(input|select|textarea)\b[^>]*>/gi) || []).forEach(function (t) {
    var type = (attr(t, 'type') || 'text').toLowerCase(); if (['hidden', 'submit', 'button'].indexOf(type) > -1) return;
    var id = attr(t, 'id'); if (!(id && labels[id]) && !attr(t, 'aria-label') && !attr(t, 'aria-labelledby')) add('high', 'Form label', 'A ' + type + ' field has no label: ' + (attr(t, 'name') || id || 'unnamed') + '.');
  });
  var re = /<(button|a)\b([^>]*)>([\s\S]*?)<\/\1>/gi, m;
  while ((m = re.exec(html)) !== null) {
    var name = text(m[3]), aria = attr('<x ' + m[2] + '>', 'aria-label'), hasImgAlt = /<img[^>]+alt=["'][^"']+["']/i.test(m[3]);
    if (!name && !aria && !hasImgAlt) add('high', 'Unnamed control', 'A ' + m[1] + ' has no text or aria-label.');
    else if (m[1] === 'a' && /^(click here|here|read more|more|link)$/i.test(name)) add('medium', 'Link text', 'Link text "' + name + '" says nothing out of context.');
  }
  var hs = (html.match(/<h([1-6])\b/gi) || []).map(function (h) { return +h.charAt(2); }), prev = 0;
  hs.forEach(function (h) { if (prev && h > prev + 1) add('medium', 'Heading order', 'Heading jumps from h' + prev + ' to h' + h + '.'); prev = h; });
  if (hs.filter(function (h) { return h === 1; }).length > 1) add('low', 'Headings', 'More than one h1.');
  (html.match(/tabindex=["']?[1-9]/gi) || []).forEach(function () { add('medium', 'Tab order', 'Positive tabindex found. It breaks natural keyboard order.'); });
  var sre = /style=["']([^"']*)["']/gi;
  while ((m = sre.exec(html)) !== null) {
    var st = m[1], fg = /(?:^|;)\s*color\s*:\s*([^;]+)/i.exec(st), bg = /background(?:-color)?\s*:\s*([^;]+)/i.exec(st);
    if (fg && bg) { var f = parseColor(fg[1]), b = parseColor(bg[1]); if (f && b) { var r = ratio(f, b); if (r < 4.5) add('high', 'Contrast', 'Contrast ' + r.toFixed(2) + ':1 (' + fg[1].trim() + ' on ' + bg[1].trim() + '). Body text needs 4.5:1.'); } }
  }
  var pts = { high: 12, medium: 6, low: 2 }, lost = 0; out.forEach(function (o) { lost += pts[o.sev]; });
  return { findings: out, score: Math.max(0, 100 - lost) };
}
function run(inputs) {
  var r = scan(inputs[0]), c = { high: 0, medium: 0, low: 0 }; r.findings.forEach(function (f) { c[f.sev]++; });
  return { stats: [['score', r.score + '/100'], ['serious', c.high], ['moderate', c.medium], ['minor', c.low]], items: r.findings.length ? r.findings.map(function (f) { return { sev: f.sev, title: f.rule, text: f.msg }; }) : [{ sev: 'ok', title: 'No issues from these checks', text: 'This does not replace testing with a screen reader and the keyboard.' }] };
}
var SAMPLE_INPUTS = ['<html><body><h1>Shop</h1><img src="hero.jpg"><h3>New arrivals</h3><form><input type="email" name="email"><label for="q">Search</label><input id="q" type="text"><button></button></form><a href="/sale">click here</a><p style="color:#999999;background:#ffffff">Free shipping over $50</p><div tabindex="3">Promo</div></body></html>'];
