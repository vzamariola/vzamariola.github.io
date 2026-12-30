/* ==========================================================
   tools.js — ferramentas estatísticas da aba "Ferramentas".
   Tudo roda no navegador: nada é enviado a servidor algum.
   Regressão linear simples, correlação, regressão logística
   e estatística descritiva com boxplot.
   ========================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EN = false;
  function T(pt, en) { return EN ? en : pt; }
  function LOC() { return EN ? 'en-US' : 'pt-BR'; }

  /* ---------- Formatação (pt-BR) ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(x, digits) {
    if (x === null || x === undefined || !isFinite(x)) { return '—'; }
    if (x === 0) { return '0'; }
    var a = Math.abs(x);
    if (a < 1e-4 || a >= 1e9) { var ex = x.toExponential(3).replace('e', ' × 10^').replace('+', ''); return EN ? ex : ex.replace('.', ','); }
    return Number(x.toPrecision(digits || 6)).toLocaleString(LOC(), { maximumFractionDigits: 10 });
  }
  function pfmt(p) {
    if (p === null || !isFinite(p)) { return '—'; }
    return p < 0.0001 ? T('< 0,0001', '< 0.0001') : p.toLocaleString(LOC(), { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  }

  /* ---------- Leitura da tabela colada ---------- */
  var NUM = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;

  function parseTable(text) {
    var lines = text.replace(/\r/g, '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) { return null; }
    var mode = /\t/.test(text) ? 'tab' : /;/.test(text) ? 'semi' : /\s/.test(lines[0]) ? 'space' : 'comma';
    var split = {
      tab: function (l) { return l.split('\t'); },
      semi: function (l) { return l.split(';'); },
      space: function (l) { return l.split(/\s+/); },
      comma: function (l) { return l.split(','); }
    }[mode];
    var cells = lines.map(function (l) { return split(l).map(function (t) { return t.trim(); }); });
    var toNum = function (t) { var s = mode === 'comma' ? t : t.replace(',', '.'); return NUM.test(s) ? parseFloat(s) : NaN; };

    var header = null;
    if (cells[0].some(function (t) { return t !== '' && isNaN(toNum(t)); })) { header = cells.shift(); }
    var k = cells.length ? cells[0].length : (header ? header.length : 0);
    var rows = [], skipped = 0;
    cells.forEach(function (r) {
      var nums = r.map(toNum);
      if (nums.length !== k || nums.some(isNaN)) { skipped += 1; } else { rows.push(nums); }
    });
    var names = [];
    for (var j = 0; j < k; j++) { names.push(header && header[j] ? header[j] : 'col' + (j + 1)); }
    return { names: names, rows: rows, k: k, skipped: skipped, hasHeader: !!header };
  }

  function column(t, j) { return t.rows.map(function (r) { return r[j]; }); }

  /* ---------- Estatística básica ---------- */
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) { s += a[i]; } return s; }
  function mean(a) { return sum(a) / a.length; }
  function variance(a, pop) {
    var m = mean(a), s = 0;
    for (var i = 0; i < a.length; i++) { s += (a[i] - m) * (a[i] - m); }
    return s / (a.length - (pop ? 0 : 1));
  }
  function quantile(sorted, p) {
    var h = (sorted.length - 1) * p, lo = Math.floor(h), hi = Math.ceil(h);
    return sorted[lo] + (h - lo) * (sorted[hi] - sorted[lo]);
  }
  function ranks(a) {
    var idx = a.map(function (v, i) { return i; }).sort(function (i, j) { return a[i] - a[j]; });
    var r = new Array(a.length), i = 0;
    while (i < idx.length) {
      var j = i;
      while (j + 1 < idx.length && a[idx[j + 1]] === a[idx[i]]) { j++; }
      var avg = (i + j) / 2 + 1;
      for (var q = i; q <= j; q++) { r[idx[q]] = avg; }
      i = j + 1;
    }
    return r;
  }
  function pearson(x, y) {
    var mx = mean(x), my = mean(y), sxy = 0, sxx = 0, syy = 0;
    for (var i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) * (x[i] - mx); syy += (y[i] - my) * (y[i] - my); }
    return { r: sxy / Math.sqrt(sxx * syy), sxx: sxx, syy: syy, sxy: sxy, mx: mx, my: my };
  }

  /* ---------- Distribuições (p-valores) ---------- */
  function lgamma(x) {
    var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, t = x + 5.5, s = 1.000000000190015;
    t -= (x + 0.5) * Math.log(t);
    for (var j = 0; j < 6; j++) { y += 1; s += c[j] / y; }
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function betacf(a, b, x) {
    var FPMIN = 1e-300, qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FPMIN) { d = FPMIN; }
    d = 1 / d;
    var h = d;
    for (var m = 1; m <= 300; m++) {
      var m2 = 2 * m, aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) { d = FPMIN; }
      c = 1 + aa / c; if (Math.abs(c) < FPMIN) { c = FPMIN; }
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) { d = FPMIN; }
      c = 1 + aa / c; if (Math.abs(c) < FPMIN) { c = FPMIN; }
      d = 1 / d;
      var del = d * c; h *= del;
      if (Math.abs(del - 1) < 3e-12) { break; }
    }
    return h;
  }
  function betai(a, b, x) {
    if (x <= 0) { return 0; }
    if (x >= 1) { return 1; }
    var bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  function pT(t, df) { return isFinite(t) ? betai(df / 2, 0.5, df / (df + t * t)) : 0; }
  function erfc(x) {
    var z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  function pZ(z) { return erfc(Math.abs(z) / Math.SQRT2); }

  /* ---------- Álgebra linear mínima ---------- */
  function inverse(M) {
    var n = M.length, A = M.map(function (r, i) { var row = r.slice(); for (var j = 0; j < n; j++) { row.push(i === j ? 1 : 0); } return row; });
    for (var c = 0; c < n; c++) {
      var piv = c;
      for (var r = c + 1; r < n; r++) { if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) { piv = r; } }
      if (Math.abs(A[piv][c]) < 1e-12) { return null; }
      var tmp = A[c]; A[c] = A[piv]; A[piv] = tmp;
      var d = A[c][c];
      for (var j = 0; j < 2 * n; j++) { A[c][j] /= d; }
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 !== c) { var f = A[r2][c]; if (f) { for (var j2 = 0; j2 < 2 * n; j2++) { A[r2][j2] -= f * A[c][j2]; } } }
      }
    }
    return A.map(function (r) { return r.slice(n); });
  }
  function matVec(M, v) { return M.map(function (r) { var s = 0; for (var i = 0; i < r.length; i++) { s += r[i] * v[i]; } return s; }); }

  /* ---------- Gráficos em SVG ---------- */
  function niceTicks(min, max, count) {
    if (min === max) { min -= 1; max += 1; }
    var raw = (max - min) / count, mag = Math.pow(10, Math.floor(Math.log10(raw))), norm = raw / mag;
    var step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
    var ticks = [];
    for (var v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) { ticks.push(Math.round(v / step) * step); }
    return ticks;
  }
  function tickLabel(v) { return Number(v.toPrecision(6)).toLocaleString(LOC(), { maximumFractionDigits: 8 }); }

  var chartId = 0;
  function scatter(xs, ys, o) {
    var W = 520, H = 320, L = 52, R = 14, T = 12, B = 36;
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    var y0 = o.ymin !== undefined ? o.ymin : Math.min.apply(null, ys), y1 = o.ymax !== undefined ? o.ymax : Math.max.apply(null, ys);
    var px = (x1 - x0 || 1) * 0.05, py = o.ymin !== undefined ? 0.04 : (y1 - y0 || 1) * 0.06;
    if (o.ymin !== undefined) { y0 -= py; y1 += py; } else { y0 -= py; y1 += py; }
    x0 -= px; x1 += px;
    var sx = function (v) { return L + (v - x0) / (x1 - x0) * (W - L - R); };
    var sy = function (v) { return H - B - (v - y0) / (y1 - y0) * (H - T - B); };
    var cid = 'cp' + (++chartId);
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label) + '"><clipPath id="' + cid + '"><rect x="' + L + '" y="' + T + '" width="' + (W - L - R) + '" height="' + (H - T - B) + '"/></clipPath>';
    niceTicks(x0, x1, 6).forEach(function (t) { s += '<line class="grid" x1="' + sx(t) + '" x2="' + sx(t) + '" y1="' + T + '" y2="' + (H - B) + '"/><text x="' + sx(t) + '" y="' + (H - B + 16) + '" text-anchor="middle">' + tickLabel(t) + '</text>'; });
    niceTicks(y0, y1, 5).forEach(function (t) { s += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + sy(t) + '" y2="' + sy(t) + '"/><text x="' + (L - 6) + '" y="' + (sy(t) + 4) + '" text-anchor="end">' + tickLabel(t) + '</text>'; });
    s += '<rect class="frame" x="' + L + '" y="' + T + '" width="' + (W - L - R) + '" height="' + (H - T - B) + '"/>';
    if (o.line) {
      s += '<line class="fit" clip-path="url(#' + cid + ')" x1="' + sx(x0) + '" y1="' + sy(o.line.a + o.line.b * x0) + '" x2="' + sx(x1) + '" y2="' + sy(o.line.a + o.line.b * x1) + '"/>';
    }
    if (o.curve) {
      var d = '';
      for (var i = 0; i <= 120; i++) { var xv = x0 + (x1 - x0) * i / 120; d += (i ? 'L' : 'M') + sx(xv).toFixed(1) + ' ' + sy(o.curve(xv)).toFixed(1); }
      s += '<path class="fit" clip-path="url(#' + cid + ')" d="' + d + '"/>';
    }
    for (var k = 0; k < xs.length; k++) { s += '<circle class="pt" cx="' + sx(xs[k]).toFixed(1) + '" cy="' + sy(ys[k]).toFixed(1) + '" r="3.6"/>'; }
    s += '<text class="ax" x="' + ((L + W - R) / 2) + '" y="' + (H - 4) + '" text-anchor="middle">' + esc(o.xl) + '</text>';
    s += '<text class="ax" transform="translate(12 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle">' + esc(o.yl) + '</text>';
    return s + '</svg>';
  }

  function boxplot(series) {
    var W = 520, L = 90, R = 16, rowH = 54, T = 10, B = 30, H = T + B + rowH * series.length;
    var lo = Math.min.apply(null, series.map(function (s) { return s.min; })), hi = Math.max.apply(null, series.map(function (s) { return s.max; }));
    var pad = (hi - lo || 1) * 0.05; lo -= pad; hi += pad;
    var sx = function (v) { return L + (v - lo) / (hi - lo) * (W - L - R); };
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Boxplot">';
    niceTicks(lo, hi, 6).forEach(function (t) { s += '<line class="grid" x1="' + sx(t) + '" x2="' + sx(t) + '" y1="' + T + '" y2="' + (H - B) + '"/><text x="' + sx(t) + '" y="' + (H - B + 16) + '" text-anchor="middle">' + tickLabel(t) + '</text>'; });
    series.forEach(function (d, i) {
      var cy = T + rowH * i + rowH / 2, h = 24;
      s += '<text x="' + (L - 8) + '" y="' + (cy + 4) + '" text-anchor="end">' + esc(d.name) + '</text>';
      s += '<line class="whisk" x1="' + sx(d.lo) + '" x2="' + sx(d.q1) + '" y1="' + cy + '" y2="' + cy + '"/><line class="whisk" x1="' + sx(d.q3) + '" x2="' + sx(d.hi) + '" y1="' + cy + '" y2="' + cy + '"/>';
      s += '<line class="whisk" x1="' + sx(d.lo) + '" x2="' + sx(d.lo) + '" y1="' + (cy - 7) + '" y2="' + (cy + 7) + '"/><line class="whisk" x1="' + sx(d.hi) + '" x2="' + sx(d.hi) + '" y1="' + (cy - 7) + '" y2="' + (cy + 7) + '"/>';
      s += '<rect class="box" x="' + sx(d.q1) + '" y="' + (cy - h / 2) + '" width="' + Math.max(1, sx(d.q3) - sx(d.q1)) + '" height="' + h + '"/>';
      s += '<line class="med" x1="' + sx(d.med) + '" x2="' + sx(d.med) + '" y1="' + (cy - h / 2) + '" y2="' + (cy + h / 2) + '"/>';
      s += '<path class="avg" d="M' + (sx(d.mean) - 4) + ' ' + cy + 'h8M' + sx(d.mean) + ' ' + (cy - 4) + 'v8"/>';
      d.out.forEach(function (v) { s += '<circle class="out" cx="' + sx(v) + '" cy="' + cy + '" r="3.4"/>'; });
    });
    s += '<line class="frame-b" x1="' + L + '" x2="' + (W - R) + '" y1="' + (H - B) + '" y2="' + (H - B) + '"/>';
    return s + '</svg>';
  }

  /* ---------- Ferramentas ---------- */
  function kv(rows) {
    return '<table class="res"><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function warn(t) { return t.skipped ? '<p class="small">' + t.skipped + T(t.skipped === 1 ? ' linha ignorada' : ' linhas ignoradas', t.skipped === 1 ? ' row ignored' : ' rows ignored') + T(' (valores ausentes ou inválidos).', ' (missing or invalid values).') + '</p>' : ''; }
  function need(t, minCols, minRows, what) {
    if (!t) { return what; }
    if (t.k < minCols) { return T('Preciso de pelo menos ' + minCols + ' colunas.', 'At least ' + minCols + ' columns are needed.'); }
    if (t.rows.length < minRows) { return T('Preciso de pelo menos ' + minRows + ' linhas com números.', 'At least ' + minRows + ' rows with numbers are needed.'); }
    return null;
  }

  var TOOLS = {};

  /* --- Regressão linear simples --- */
  TOOLS.reglin = function (text, panel) {
    var t = parseTable(text), msg = need(t, 2, 3, T('Cole duas colunas: x e y.', 'Paste two columns: x and y.'));
    if (msg) { return { msg: msg }; }
    var x = column(t, 0), y = column(t, 1), n = x.length, p = pearson(x, y);
    if (!p.sxx) { return { msg: T('Todos os valores de x são iguais.', 'All x values are equal.') }; }
    var b = p.sxy / p.sxx, a = p.my - b * p.mx, r2 = p.syy ? p.sxy * p.sxy / (p.sxx * p.syy) : 1;
    var sse = Math.max(0, p.syy - b * p.sxy), df = n - 2, s = Math.sqrt(sse / df), seB = s / Math.sqrt(p.sxx);
    var seA = s * Math.sqrt(1 / n + p.mx * p.mx / p.sxx), tB = seB ? b / seB : Infinity;
    var pB = pT(tB, df);
    var predIn = $('[data-pred]', panel), pred = '';
    if (predIn && predIn.value.trim() !== '') {
      var xv = parseFloat(predIn.value.replace(',', '.'));
      if (isFinite(xv)) { pred = '<p class="callout">ŷ(' + fmt(xv) + ') = <b>' + fmt(a + b * xv) + '</b></p>'; }
    }
    var sign = b < 0 ? '−' : '+';
    return {
      html: '<p class="callout">' + esc(t.names[1]) + ' = <b>' + fmt(a) + '</b> ' + sign + ' <b>' + fmt(Math.abs(b)) + '</b> · ' + esc(t.names[0]) + '</p>' + pred +
        kv([
          ['n', n],
          [T('a (intercepto)', 'a (intercept)'), fmt(a) + ' <span class="small">' + T('EP ', 'SE ') + fmt(seA, 4) + '</span>'],
          [T('b (inclinação)', 'b (slope)'), fmt(b) + ' <span class="small">' + T('EP ', 'SE ') + fmt(seB, 4) + '</span>'],
          ['r²', fmt(r2)],
          ['r', fmt(p.r)],
          [T('Erro padrão residual', 'Residual standard error'), fmt(s)],
          [T('p de b (bilateral)', 'p of b (two-sided)'), pfmt(pB)]
        ]) + warn(t) +
        scatter(x, y, { line: { a: a, b: b }, xl: t.names[0], yl: t.names[1], label: T('Dispersão com reta de regressão', 'Scatter plot with regression line') })
    };
  };

  /* --- Correlação --- */
  TOOLS.correl = function (text) {
    var t = parseTable(text), msg = need(t, 2, 3, T('Cole duas colunas: x e y.', 'Paste two columns: x and y.'));
    if (msg) { return { msg: msg }; }
    var x = column(t, 0), y = column(t, 1), n = x.length, p = pearson(x, y);
    if (!p.sxx || !p.syy) { return { msg: T('Uma das colunas é constante: não há correlação a calcular.', 'One column is constant: there is no correlation to compute.') }; }
    var r = p.r, tt = r * Math.sqrt((n - 2) / Math.max(1e-300, 1 - r * r)), pv = Math.abs(r) >= 1 ? 0 : pT(tt, n - 2);
    var rho = pearson(ranks(x), ranks(y)).r, ci = '—';
    if (n > 3 && Math.abs(r) < 1) {
      var z = Math.atanh(r), se = 1 / Math.sqrt(n - 3);
      ci = '[' + fmt(Math.tanh(z - 1.959964 * se), 4) + '; ' + fmt(Math.tanh(z + 1.959964 * se), 4) + ']';
    }
    var a = Math.abs(r), idx = a < 0.1 ? 0 : a < 0.3 ? 1 : a < 0.5 ? 2 : a < 0.8 ? 3 : 4,
      força = T(['muito fraca', 'fraca', 'moderada', 'forte', 'muito forte'][idx], ['very weak', 'weak', 'moderate', 'strong', 'very strong'][idx]);
    return {
      html: '<p class="callout">' + T('r de Pearson', 'Pearson r') + ' = <b>' + fmt(r, 4) + '</b> (' + T(r < 0 ? 'negativa' : 'positiva', r < 0 ? 'negative' : 'positive') + ', ' + força + ')</p>' +
        kv([
          ['n', n],
          ['Pearson r', fmt(r)],
          ['r²', fmt(r * r)],
          [T('IC 95% de r', '95% CI of r'), ci],
          [T('p (bilateral)', 'p (two-sided)'), pfmt(pv)],
          ['Spearman ρ', fmt(rho)]
        ]) + warn(t) +
        scatter(x, y, { xl: t.names[0], yl: t.names[1], label: T('Gráfico de dispersão', 'Scatter plot') })
    };
  };

  /* --- Regressão logística --- */
  function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }

  TOOLS.logit = function (text, panel) {
    var t = parseTable(text), msg = need(t, 2, 6, T('Cole as variáveis (x) e, na última coluna, o resultado y com 0 e 1.', 'Paste the predictors (x) and, in the last column, the outcome y as 0 and 1.'));
    if (msg) { return { msg: msg }; }
    var k = t.k - 1, n = t.rows.length, y = column(t, k);
    if (y.some(function (v) { return v !== 0 && v !== 1; })) { return { msg: T('A última coluna (y) deve conter só 0 e 1.', 'The last column (y) must contain only 0 and 1.') }; }
    var n1 = sum(y), n0 = n - n1;
    if (!n1 || !n0) { return { msg: T('y precisa ter 0 e 1. Agora só tem um dos dois.', 'y needs both 0 and 1. It currently has only one of them.') }; }
    var cols = [], mu = [], sd = [];
    for (var j = 0; j < k; j++) {
      var c = column(t, j); cols.push(c); mu.push(mean(c)); sd.push(Math.sqrt(variance(c)));
      if (!sd[j]) { return { msg: T('A variável "' + t.names[j] + '" é constante.', 'The variable "' + t.names[j] + '" is constant.') }; }
    }
    var P = k + 1;
    var D = t.rows.map(function (r) { var row = [1]; for (var j = 0; j < k; j++) { row.push((r[j] - mu[j]) / sd[j]); } return row; });
    var beta = new Array(P).fill(0), eps = 1e-12;
    function ll(bv) {
      var s = 0;
      for (var i = 0; i < n; i++) {
        var eta = 0; for (var j = 0; j < P; j++) { eta += D[i][j] * bv[j]; }
        var pr = Math.min(1 - eps, Math.max(eps, sigmoid(eta)));
        s += y[i] ? Math.log(pr) : Math.log(1 - pr);
      }
      return s;
    }
    function hessian(bv) {
      var H = []; for (var a = 0; a < P; a++) { H.push(new Array(P).fill(0)); }
      var g = new Array(P).fill(0);
      for (var i = 0; i < n; i++) {
        var eta = 0; for (var j = 0; j < P; j++) { eta += D[i][j] * bv[j]; }
        var pr = sigmoid(eta), w = pr * (1 - pr);
        for (var a2 = 0; a2 < P; a2++) {
          g[a2] += D[i][a2] * (y[i] - pr);
          for (var b2 = 0; b2 < P; b2++) { H[a2][b2] += w * D[i][a2] * D[i][b2]; }
        }
      }
      return { H: H, g: g };
    }
    var cur = ll(beta), iter = 0, ok = false, Hf = null;
    for (iter = 1; iter <= 100; iter++) {
      var hg = hessian(beta), inv = inverse(hg.H);
      if (!inv) { return { msg: T('As variáveis são colineares (uma é combinação das outras). Remova uma coluna.', 'The variables are collinear (one is a combination of the others). Remove a column.') }; }
      var delta = matVec(inv, hg.g), step = 1, nb, nl;
      for (var h = 0; h < 30; h++) {
        nb = beta.map(function (v, i) { return v + step * delta[i]; }); nl = ll(nb);
        if (nl >= cur - 1e-12) { break; }
        step /= 2;
      }
      var change = Math.max.apply(null, delta.map(function (d) { return Math.abs(d * step); }));
      beta = nb; cur = nl; Hf = hg.H;
      if (change < 1e-9) { ok = true; break; }
      if (Math.max.apply(null, beta.map(Math.abs)) > 30) { break; }
    }
    if (!ok) { return { msg: T('O modelo não convergiu. Costuma ser separação perfeita: algum x divide os 0 e 1 sem sobreposição.', 'The model did not converge. This usually means perfect separation: some x splits the 0s and 1s with no overlap.') }; }
    var covS = inverse(hessian(beta).H);
    if (!covS) { return { msg: T('Não foi possível estimar os erros padrão (variáveis colineares).', 'Could not estimate the standard errors (collinear variables).') }; }
    // volta para a escala original
    var A = []; for (var i0 = 0; i0 < P; i0++) { A.push(new Array(P).fill(0)); }
    A[0][0] = 1; for (var j1 = 1; j1 < P; j1++) { A[0][j1] = -mu[j1 - 1] / sd[j1 - 1]; A[j1][j1] = 1 / sd[j1 - 1]; }
    var b = matVec(A, beta), cov = [];
    for (var r1 = 0; r1 < P; r1++) {
      cov.push([]);
      for (var c1 = 0; c1 < P; c1++) {
        var s2 = 0;
        for (var u = 0; u < P; u++) { for (var v = 0; v < P; v++) { s2 += A[r1][u] * covS[u][v] * A[c1][v]; } }
        cov[r1].push(s2);
      }
    }
    var ll0 = n1 * Math.log(n1 / n) + n0 * Math.log(n0 / n), mcf = 1 - cur / ll0;
    var scores = D.map(function (row) { var e = 0; for (var j = 0; j < P; j++) { e += row[j] * beta[j]; } return e; });
    var rk = ranks(scores), r1sum = 0, hit = 0;
    for (var i2 = 0; i2 < n; i2++) { if (y[i2]) { r1sum += rk[i2]; } if ((scores[i2] >= 0 ? 1 : 0) === y[i2]) { hit++; } }
    var auc = (r1sum - n1 * (n1 + 1) / 2) / (n1 * n0);
    var names = [T('(intercepto)', '(intercept)')].concat(t.names.slice(0, k));
    var body = names.map(function (nm, i) {
      var se = Math.sqrt(cov[i][i]), z = b[i] / se, or = i ? fmt(Math.exp(b[i]), 4) + ' <span class="small">[' + fmt(Math.exp(b[i] - 1.959964 * se), 3) + '; ' + fmt(Math.exp(b[i] + 1.959964 * se), 3) + ']</span>' : '—';
      return '<tr><th scope="row">' + esc(nm) + '</th><td>' + fmt(b[i], 5) + '</td><td>' + fmt(se, 4) + '</td><td>' + fmt(z, 4) + '</td><td>' + pfmt(pZ(z)) + '</td><td>' + or + '</td></tr>';
    }).join('');
    var out = '<table class="res res--grid"><thead><tr><th>' + T('Termo', 'Term') + '</th><th>Coef.</th><th>' + T('EP', 'SE') + '</th><th>z</th><th>p</th><th>' + T('Razão de chances [IC 95%]', 'Odds ratio [95% CI]') + '</th></tr></thead><tbody>' + body + '</tbody></table>' +
      kv([['n (y = 1 / y = 0)', n + ' (' + n1 + ' / ' + n0 + ')'], [T('Log-verossimilhança', 'Log-likelihood'), fmt(cur, 6)], [T('R² de McFadden', 'McFadden R²'), fmt(mcf, 4)], ['AUC', fmt(auc, 4)], [T('Acurácia (corte 0,5)', 'Accuracy (0.5 cutoff)'), fmt(hit / n * 100, 4) + '%'], [T('Iterações', 'Iterations'), iter]]) + warn(t);
    if (k === 1) {
      var predIn = $('[data-pred]', panel);
      if (predIn && predIn.value.trim() !== '') {
        var xv = parseFloat(predIn.value.replace(',', '.'));
        if (isFinite(xv)) { out = '<p class="callout">P(y = 1 | ' + esc(t.names[0]) + ' = ' + fmt(xv) + ') = <b>' + fmt(sigmoid(b[0] + b[1] * xv) * 100, 4) + '%</b></p>' + out; }
      }
      out += scatter(cols[0], y, { curve: function (xv) { return sigmoid(b[0] + b[1] * xv); }, ymin: 0, ymax: 1, xl: t.names[0], yl: 'P(' + t.names[1] + ' = 1)', label: T('Curva logística ajustada', 'Fitted logistic curve') });
    } else {
      out = '<p class="callout">' + T('Modelo com ' + k + ' variáveis. A razão de chances vale para +1 unidade da variável, com as demais fixas.', 'Model with ' + k + ' variables. The odds ratio applies to +1 unit of a variable, holding the others fixed.') + '</p>' + out;
    }
    return { html: out };
  };

  /* --- Estatística descritiva --- */
  TOOLS.descr = function (text) {
    var t = parseTable(text), msg = need(t, 1, 2, T('Cole uma ou mais colunas de números.', 'Paste one or more columns of numbers.'));
    if (msg) { return { msg: msg }; }
    var series = [];
    for (var j = 0; j < t.k; j++) {
      var v = column(t, j), s = v.slice().sort(function (a, b) { return a - b; });
      var q1 = quantile(s, 0.25), q3 = quantile(s, 0.75), iqr = q3 - q1;
      var loF = q1 - 1.5 * iqr, hiF = q3 + 1.5 * iqr;
      var inside = s.filter(function (x) { return x >= loF && x <= hiF; });
      series.push({
        name: t.names[j], n: s.length, mean: mean(v), med: quantile(s, 0.5), q1: q1, q3: q3, iqr: iqr, min: s[0], max: s[s.length - 1],
        sd: Math.sqrt(variance(v)), sdp: Math.sqrt(variance(v, true)), var: variance(v), lo: inside[0], hi: inside[inside.length - 1],
        out: s.filter(function (x) { return x < loF || x > hiF; })
      });
    }
    var rows = [
      ['n', function (d) { return d.n; }], [T('Média', 'Mean'), function (d) { return fmt(d.mean); }], [T('Mediana', 'Median'), function (d) { return fmt(d.med); }],
      ['Q1', function (d) { return fmt(d.q1); }], ['Q3', function (d) { return fmt(d.q3); }], ['IQR', function (d) { return fmt(d.iqr); }],
      [T('Mínimo', 'Minimum'), function (d) { return fmt(d.min); }], [T('Máximo', 'Maximum'), function (d) { return fmt(d.max); }],
      [T('Desvio padrão (amostral)', 'Standard deviation (sample)'), function (d) { return fmt(d.sd); }], [T('Desvio padrão (populacional)', 'Standard deviation (population)'), function (d) { return fmt(d.sdp); }],
      [T('Variância (amostral)', 'Variance (sample)'), function (d) { return fmt(d.var); }],
      [T('Coef. de variação', 'Coefficient of variation'), function (d) { return d.mean ? fmt(Math.abs(d.sd / d.mean) * 100, 4) + '%' : '—'; }],
      [T('Outliers (1,5 × IQR)', 'Outliers (1.5 × IQR)'), function (d) { return d.out.length ? d.out.map(function (x) { return fmt(x); }).join('; ') : T('nenhum', 'none'); }]
    ];
    var table = '<table class="res res--grid"><thead><tr><th></th>' + series.map(function (d) { return '<th>' + esc(d.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th>' + series.map(function (d) { return '<td>' + r[1](d) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    return {
      html: table + warn(t) + boxplot(series) +
        '<p class="small">' + T('Boxplot: caixa de Q1 a Q3, traço da mediana, + na média, hastes até 1,5 × IQR e círculos nos outliers. Quartis por interpolação linear (método 7, o mesmo de R e NumPy).', 'Boxplot: box from Q1 to Q3, line at the median, + at the mean, whiskers up to 1.5 × IQR and circles at outliers. Quartiles by linear interpolation (method 7, same as R and NumPy).') + '</p>'
    };
  };

  /* ---------- Exemplos ---------- */
  var TAB = '\t';
  var EXAMPLES = {
    reglin: ['x', 'y'].join(TAB) + '\n' + [[1, 2.3], [2, 3.1], [3, 6.8], [4, 7.2], [5, 10.9], [6, 11.4], [7, 14.6], [8, 15.2], [9, 19.1], [10, 19.4]].map(function (r) { return r.join(TAB); }).join('\n'),
    correl: ['altura', 'peso'].join(TAB) + '\n' + [[150, 50], [155, 54], [160, 58], [160, 62], [165, 61], [170, 69], [172, 66], [175, 70], [180, 78], [185, 82]].map(function (r) { return r.join(TAB); }).join('\n'),
    logit: ['horas', 'aprovado'].join(TAB) + '\n' + [[0.5, 0], [0.75, 0], [1, 0], [1.25, 0], [1.5, 0], [1.75, 0], [1.75, 1], [2, 0], [2.25, 1], [2.5, 0], [2.75, 1], [3, 0], [3.25, 1], [3.5, 0], [4, 1], [4.25, 1], [4.5, 1], [4.75, 1], [5, 1], [5.5, 1]].map(function (r) { return r.join(TAB); }).join('\n'),
    descr: ['A', 'B'].join(TAB) + '\n' + [[12, 20], [15, 22], [14, 19], [10, 25], [18, 24], [16, 23], [13, 21], [15, 26], [14, 22], [41, 24]].map(function (r) { return r.join(TAB); }).join('\n')
  };

  /* ---------- Ligação com a página ---------- */
  function run(panel) {
    EN = !!(window.VZ && VZ.lang && VZ.lang() === 'en');
    var input = $('textarea', panel), out = $('.out', panel), fn = TOOLS[panel.getAttribute('data-tool')];
    var text = input.value;
    if (!text.trim()) { out.innerHTML = '<p class="small">' + T('Cole os dados acima, ou use “Exemplo”.', 'Paste your data above, or use “Example”.') + '</p>'; return; }
    var res;
    try { res = fn(text, panel); } catch (e) { res = { msg: T('Não consegui calcular com esses dados.', 'Could not compute with this data.') }; }
    out.innerHTML = res.msg ? '<p class="err">' + esc(res.msg) + '</p>' : res.html;
  }

  function init() {
    var panels = $$('.tool-panel');
    if (!panels.length) { return; }
    panels.forEach(function (panel) {
      var input = $('textarea', panel), id = panel.getAttribute('data-tool');
      input.addEventListener('input', function () { run(panel); });
      var pred = $('[data-pred]', panel);
      if (pred) { pred.addEventListener('input', function () { run(panel); }); }
      $('[data-example]', panel).addEventListener('click', function () { input.value = EXAMPLES[id]; run(panel); });
      $('[data-clear]', panel).addEventListener('click', function () { input.value = ''; if (pred) { pred.value = ''; } run(panel); input.focus(); });
      run(panel);
    });

    // Sub-abas: sem JavaScript, todas as ferramentas ficam visíveis em sequência.
    var bar = document.createElement('div');
    bar.className = 'subtabs';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Ferramentas / Tools');
    var tabBtns = [];
    function relabel() { tabBtns.forEach(function (b, i) { b.textContent = (window.VZ && VZ.lang() === 'en' && panels[i].getAttribute('data-label-en')) || panels[i].getAttribute('data-label'); }); }
    panels.forEach(function (panel, i) {
      var b = document.createElement('button');
      b.type = 'button';
      tabBtns.push(b);
      b.addEventListener('click', function () { select(i); });
      bar.appendChild(b);
    });
    panels[0].parentNode.insertBefore(bar, panels[0]);
    function select(i) {
      panels.forEach(function (p, j) { p.hidden = j !== i; });
      $$('button', bar).forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    }
    relabel();
    select(0);
    document.addEventListener('vz:lang', function () { panels.forEach(run); relabel(); });
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
