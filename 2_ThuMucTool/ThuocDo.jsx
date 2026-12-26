#target photoshop
/*
  @name: Thước đo
  @group: Đo đạc
  @desc: Kéo Ruler hoặc chấm Pen rồi bấm tool: vẽ đường đo kèm số theo tỷ lệ, 4 kiểu thể hiện.
  @version: 1.0.0
  @date: 2026-12-26
  @icon: ruler

  ThuocDo.jsx – Thước đo
  - Lấy điểm từ thước Ruler (1 đoạn) hoặc Work Path của Pen (nhiều điểm = chuỗi đoạn).
  - Nét vẽ là các layer tô màu có vector mask, số là layer chữ; tất cả trong 1 group.
  - Mỗi lần "Đặt số đo" là 1 bước History. Layer có sẵn không bị sửa.
*/

var TOOL_VERSION = '1.0.0';
var c = function (x) { return charIDToTypeID(x); };
var s = function (x) { return stringIDToTypeID(x); };
var XMP_NS = 'http://ns.botoolphotoshop/thuocdo/1.0/';
var UNIT_MM = { m: 1000, cm: 10, mm: 1, px: 1 };
var UNIT_DEC = { m: 2, cm: 1, mm: 0, px: 0 };
var UNITS = ['m', 'cm', 'mm', 'px'];
var MODES = ['scale', 'known', 'paper', 'px'];
var COLORS = ['auto', 'den', 'trang'];
var AUTO_THRESHOLD = 140;

// ===========================================================================
// Hàm thuần (không gọi Photoshop)
// ===========================================================================
function toPx(v, isPixel, res) { return isPixel ? v : v * res / 72; }
// mm thật ứng với 1 px
function mmPerPx(mode, dpi, n, lockedMmPx) {
    if (mode == 'known') return lockedMmPx;
    if (mode == 'paper') return 25.4 / dpi;
    if (mode == 'px') return 1;
    return 25.4 / dpi * n;
}
function fmtLen(lenPx, opt, withUnit) {
    var unit = opt.mode == 'px' ? 'px' : opt.unit;
    var v = unit == 'px' ? lenPx : lenPx * opt.mmpx / UNIT_MM[unit];
    return v.toFixed(opt.dec) + (withUnit ? ' ' + unit : '');
}
function dist(a, b) { var x = b[0] - a[0], y = b[1] - a[1]; return Math.sqrt(x * x + y * y); }
// Bỏ các đoạn ngắn hơn 1 px
function cleanPts(pts) {
    var out = [], i;
    for (i = 0; i < pts.length; i++)
        if (!out.length || dist(out[out.length - 1], pts[i]) >= 1) out.push(pts[i]);
    return out;
}
function totalLen(pts) {
    var t = 0, i;
    for (i = 1; i < pts.length; i++) t += dist(pts[i - 1], pts[i]);
    return t;
}
// Góc chữ (độ, chiều kim đồng hồ trên màn hình), trong [-90, 90) để không ngược đầu; đoạn đứng đọc từ dưới lên như bản vẽ
function textAngle(dx, dy) {
    var a = Math.atan2(dy, dx) * 180 / Math.PI;
    if (a >= 90 - 1e-6) a -= 180;
    else if (a < -90 - 1e-6) a += 180;
    return a;
}
// Nhiều điểm thẳng hàng và đi một chiều
function isCollinear(pts) {
    if (pts.length < 3) return false;
    var a = pts[0], b = pts[pts.length - 1], L = dist(a, b), total = totalLen(pts), i, prev = 0;
    if (L < 1) return false;
    var ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    for (i = 1; i < pts.length; i++) {
        var x = pts[i][0] - a[0], y = pts[i][1] - a[1], t = x * ux + y * uy;
        if (Math.abs(x * uy - y * ux) > total * 0.005 || t <= prev) return false;
        prev = t;
    }
    return true;
}
// Bước vạch đẹp 1-2-5: tối đa 20 vạch, cách nhau ít nhất minGap px
function niceStep(len, lenPx, minGap) {
    var k, i, m = [1, 2, 5];
    for (k = -6; k <= 12; k++) for (i = 0; i < 3; i++) {
        var st = m[i] * Math.pow(10, k);
        if (len / st <= 20 + 1e-9 && lenPx * st / len >= minGap) return st;
    }
    return len;
}
function trimNum(v) { return String(Math.round(v * 1000000) / 1000000); }

// Hệ trục của một đoạn: u dọc đoạn, n vuông góc hướng "lên" theo chiều đọc chữ
function frame(a, b) {
    var L = dist(a, b), ang = textAngle(b[0] - a[0], b[1] - a[1]), r = ang * Math.PI / 180;
    return { a: a, L: L, ux: (b[0] - a[0]) / L, uy: (b[1] - a[1]) / L, nx: Math.sin(r), ny: -Math.cos(r), ang: ang };
}
// Điểm cách đầu đoạn t px dọc đoạn, v px về phía trên
function at(f, t, v) { return [f.a[0] + f.ux * t + f.nx * v, f.a[1] + f.uy * t + f.ny * v]; }
function bar(p, q, w) {
    var L = dist(p, q);
    if (L < 0.01) return null;
    var x = -(q[1] - p[1]) / L * w / 2, y = (q[0] - p[0]) / L * w / 2;
    return [[p[0] + x, p[1] + y], [q[0] + x, q[1] + y], [q[0] - x, q[1] - y], [p[0] - x, p[1] - y]];
}
function circle(p, r) {
    var out = [], i;
    for (i = 0; i < 32; i++) out.push([p[0] + r * Math.cos(i * Math.PI / 16), p[1] + r * Math.sin(i * Math.PI / 16)]);
    return out;
}
// Nhãn bo tròn hai đầu, tâm (t, v) trên hệ trục của đoạn
function pill(f, t, v, w, h) {
    var out = [], i, r = h / 2, half = Math.max(0, w / 2 - r);
    for (i = 0; i <= 16; i++) { var q = -Math.PI / 2 + i * Math.PI / 16; out.push(at(f, t + half + r * Math.cos(q), v + r * Math.sin(q))); }
    for (i = 0; i <= 16; i++) { var q2 = Math.PI / 2 + i * Math.PI / 16; out.push(at(f, t - half + r * Math.cos(q2), v + r * Math.sin(q2))); }
    return out;
}

// opt: style 1..4, F, W, offset, mode, mmpx, unit, dec, textW(text, size)
function buildDim(pts, opt) {
    var F = opt.F, W = opt.W, style = opt.style, off = opt.offset || 0;
    var lines = [], rings = [], tops = [], labels = [];
    function add(list, p) { if (p) list.push(p); }
    function line(p, q, w) { add(lines, bar(p, q, w || W)); }
    function label(f, t, v, text, size, ink) {
        var p = at(f, t, v);
        labels.push({ text: text, x: p[0], y: p[1], angle: f.ang, ink: ink || 'main', size: size || F, anchor: 'middle' });
    }
    function above() { return 0.71 * F + W / 2; }
    // Một đường đo từ đầu đến cuối đoạn f, dời v px; text = null thì không ghi số
    function dim(f, v, text) {
        var L = f.L, tw = text ? opt.textW(text, F) : 0, i, ends = [0, L];
        if (style == 1) {
            line(at(f, -0.5 * F, v), at(f, L + 0.5 * F, v));
            var h = 0.7 * F / 2 / Math.SQRT2;
            for (i = 0; i < 2; i++) {
                var p = at(f, ends[i], v), dx = (f.ux + f.nx) * h, dy = (f.uy + f.ny) * h;
                line([p[0] - dx, p[1] - dy], [p[0] + dx, p[1] + dy], W * 2);
            }
            // Đoạn quá ngắn: đưa số lên khỏi hai nét dóng
            if (text) label(f, L / 2, v + (L < tw + 0.4 * F ? 2.3 * F : above()), text);
        } else if (style == 2) {
            var al = Math.min(0.7 * F, L / 2), aw = 0.45 * F / 2 * al / (0.7 * F);
            for (i = 0; i < 2; i++) {
                var e = ends[i], inw = i == 0 ? al : -al;
                line(at(f, e, v - 0.65 * F), at(f, e, v + 0.65 * F));
                add(lines, [at(f, e, v), at(f, e + inw, v + aw), at(f, e + inw, v - aw)]);
            }
            var gap = tw + 0.9 * F, inside = text && L >= gap + 2 * al + 0.4 * F;
            if (inside) {
                line(at(f, al / 2, v), at(f, (L - gap) / 2, v));
                line(at(f, (L + gap) / 2, v), at(f, L - al / 2, v));
                label(f, L / 2, v, text);
            } else {
                line(at(f, al / 2, v), at(f, L - al / 2, v));
                if (text) label(f, L / 2, v + above() + 0.2 * F, text);
            }
        } else if (style == 3) {
            line(at(f, 0, v), at(f, L, v));
            for (i = 0; i < 2; i++) {
                add(rings, circle(at(f, ends[i], v), 0.25 * F + Math.max(1, W)));
                add(tops, circle(at(f, ends[i], v), 0.25 * F));
            }
            if (text) {
                var pw = tw + 1.6 * F, lv = v;
                if (L < pw + 0.8 * F) lv = v + 1.25 * F;
                add(tops, pill(f, L / 2, lv, pw, 1.6 * F));
                label(f, L / 2, lv, text, F, 'contrast');
            }
        } else {
            line(at(f, 0, v), at(f, L, v));
            line(at(f, 0, v), at(f, 0, v + 0.8 * F));
            line(at(f, L, v), at(f, L, v + 0.8 * F));
        }
    }
    // Thước vạch: vạch nhỏ / vạch lớn mỗi 5 bước; nums = ghi số dưới vạch lớn
    function ticks(f, v, nums, totalW) {
        var unit = opt.mode == 'px' ? 'px' : opt.unit;
        var len = unit == 'px' ? f.L : f.L * opt.mmpx / UNIT_MM[unit];
        var step = niceStep(len, f.L, 0.3 * F), ppu = f.L / len, k, lastEnd = -1e9;
        for (k = 0; k * step <= len + 1e-9; k++) {
            var t = k * step * ppu, major = k % 5 == 0;
            line(at(f, t, v), at(f, t, v + (major ? 0.8 : 0.4) * F), major ? W : Math.max(1, W * 0.7));
            if (!nums || !major) continue;
            var text = trimNum(k * step), tw = opt.textW(text, F * 0.75);
            if (t - tw / 2 < lastEnd + 0.3 * F || t + tw / 2 > f.L - totalW / 2 - 0.3 * F) continue;
            label(f, t, v - 0.75 * F, text, F * 0.75);
            lastEnd = t + tw / 2;
        }
    }

    var n = pts.length, i, chain = n > 2, col = isCollinear(pts);
    var out = off > 0 ? 1 : -1, totalV = off + out * 1.8 * F;
    for (i = 1; i < n; i++) {
        var f = frame(pts[i - 1], pts[i]);
        var text = fmtLen(f.L, opt, !chain);
        if (style == 4) {
            dim(f, off, null);
            if (chain) {
                ticks(f, off, false, 0);
                label(f, f.L / 2, off - 0.75 * F, text);
            } else {
                ticks(f, off, true, opt.textW(text, F));
                label(f, f.L, off - 0.75 * F, text);
            }
        } else dim(f, off, text);
        // Nét dóng từ điểm gốc
        // chỉ hai đầu của cả chuỗi mới kéo tới đường tổng
        var ends = [0, f.L], k;
        for (k = 0; k < 2; k++) {
            if (k == 0 && i > 1 && col) continue;
            var lo = null, hi = null, outer = col && ((i == 1 && k == 0) || (i == n - 1 && k == 1));
            var reach = outer ? totalV : off;
            if (off != 0) {
                var far = Math.abs(reach) > Math.abs(off) ? reach : off;
                lo = 0; hi = far + (far > 0 ? 0.5 : -0.5) * F;
            } else if (style == 1) {
                lo = outer ? totalV - 0.5 * F : -0.5 * F; hi = 1.7 * F;
            }
            if (lo !== null) line(at(f, ends[k], lo), at(f, ends[k], hi), W);
        }
    }
    if (col) {
        var tf = frame(pts[0], pts[n - 1]), tt = fmtLen(totalLen(pts), opt, true);
        dim(tf, totalV, tt);
        if (style == 4) label(tf, tf.L / 2, totalV + out * 0.75 * F, tt);
    }
    var shapes = [];
    if (lines.length) shapes.push({ name: 'Nét', ink: 'main', polys: lines });
    if (rings.length) shapes.push({ name: 'Viền chấm', ink: 'contrast', polys: rings });
    if (tops.length) shapes.push({ name: 'Chấm và nhãn', ink: 'main', polys: tops });
    return { shapes: shapes, labels: labels };
}
function parseNum(t) { var v = parseFloat(String(t).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? null : v; }

// ===========================================================================
// Nhớ lựa chọn: trong file (XMP), dự phòng customOptions cho file mới
// ===========================================================================
// F, W = 0 nghĩa là tự tính theo cỡ file
function defaults() { return { style: 3, mode: 'scale', n: 100, mmpx: 0, lockDpi: 0, unit: 'm', dec: 2, F: 0, W: 0, offset: 0, color: 'auto' }; }
function prefsToString(o, skip) {
    var a = [], k;
    for (k in o) if (o.hasOwnProperty(k) && !(skip && skip[k])) a.push(k + '=' + encodeURIComponent(String(o[k])));
    return a.join('&');
}
function prefsFromString(str, o) {
    var parts = String(str || '').split('&'), i;
    for (i = 0; i < parts.length; i++) {
        var p = parts[i].split('=');
        if (p.length < 2 || !o.hasOwnProperty(p[0])) continue;
        var v = decodeURIComponent(p[1]);
        o[p[0]] = typeof o[p[0]] == 'number' ? (parseFloat(v) || 0) : v;
    }
    return o;
}
function xmpReady() {
    try {
        if (!ExternalObject.AdobeXMPScript) ExternalObject.AdobeXMPScript = new ExternalObject('lib:AdobeXMPScript');
        XMPMeta.registerNamespace(XMP_NS, 'botoolthuocdo');
        return true;
    } catch (e) { return false; }
}
function loadPrefs(doc) {
    var o = defaults();
    try { prefsFromString(app.getCustomOptions('ThuocDo_prefs').getString(s('v')), o); } catch (e) { }
    if (xmpReady()) {
        try {
            var p = new XMPMeta(doc.xmpMetadata.rawData).getProperty(XMP_NS, 'style');
            if (p) prefsFromString(String(p.value), o);
        } catch (e) { }
    }
    return o;
}
function saveDocPrefs(doc, o) {
    if (!xmpReady()) return;
    try {
        var x = new XMPMeta(doc.xmpMetadata.rawData);
        x.setProperty(XMP_NS, 'style', prefsToString(o));
        doc.xmpMetadata.rawData = x.serialize();
    } catch (e) { }
}
// Cỡ chữ, nét, tỷ lệ đã khóa là riêng của từng file nên không chép sang file khác
function saveLastPrefs(o) {
    try {
        var d = new ActionDescriptor();
        d.putString(s('v'), prefsToString(o, { F: 1, W: 1, mmpx: 1, lockDpi: 1, offset: 1 }));
        app.putCustomOptions('ThuocDo_prefs', d, true);
    } catch (e) { }
}

// ===========================================================================
// Đọc điểm đo
// ===========================================================================
// Đơn vị khoảng cách (1/72 inch); còn lại (pixel, không đơn vị) giữ nguyên
function isPhysUnit(u) { return u == c('#Rlt') || u == c('#Pnt'); }
function unitPx(desc, key, res) { return toPx(desc.getUnitDoubleValue(key), !isPhysUnit(desc.getUnitDoubleType(key)), res); }
function rulerPts(res) {
    try {
        var r = new ActionReference();
        r.putProperty(c('Prpr'), s('rulerPoints'));
        r.putEnumerated(c('Dcmn'), c('Ordn'), c('Trgt'));
        var d = executeActionGet(r), k = s('rulerPoints');
        if (d.hasKey(k) && d.getType(k) == DescValueType.OBJECTTYPE) d = d.getObjectValue(k);
        var list = d.getList(d.hasKey(s('points')) ? s('points') : k);
        var out = [], idx = [0, 2], i;
        for (i = 0; i < 2; i++) {
            var p = list.getObjectValue(idx[i]);
            out.push([unitPx(p, s('x'), res), unitPx(p, s('y'), res)]);
        }
        out = cleanPts(out);
        return out.length > 1 ? out : null;
    } catch (e) { return null; }
}
function workPath(doc) {
    for (var i = 0; i < doc.pathItems.length; i++)
        if (doc.pathItems[i].kind == PathKind.WORKPATH) return doc.pathItems[i];
    return null;
}
function pathComponents() {
    var r = new ActionReference();
    r.putProperty(c('Path'), c('WrPt'));
    return executeActionGet(r).getObjectValue(s('pathContents')).getList(s('pathComponents'));
}
// Lấy đường con được vẽ sau cùng có từ 2 điểm
function penPts(doc, res) {
    try {
        if (!workPath(doc)) return null;
        var comps = pathComponents(), i, j, k;
        for (i = comps.count - 1; i >= 0; i--) {
            var subs = comps.getObjectValue(i).getList(s('subpathListKey'));
            for (j = subs.count - 1; j >= 0; j--) {
                var pts = subs.getObjectValue(j).getList(s('points')), out = [];
                for (k = 0; k < pts.count; k++) {
                    var a = pts.getObjectValue(k).getObjectValue(s('anchor'));
                    out.push([unitPx(a, s('horizontal'), res), unitPx(a, s('vertical'), res)]);
                }
                out = cleanPts(out);
                if (out.length > 1) return out;
            }
        }
        return null;
    } catch (e) { return null; }
}

// ===========================================================================
// Vẽ trong Photoshop
// ===========================================================================
var CAL = { k: 1, dx: 0, dy: 0 };
// Mỗi đa giác là 1 thành phần "add" để chỗ chồng nhau hợp lại, không thủng
function writePath(polys) {
    var d = new ActionDescriptor(), ref = new ActionReference();
    ref.putProperty(c('Path'), c('WrPt'));
    d.putReference(c('null'), ref);
    var comps = new ActionList(), i, j;
    for (i = 0; i < polys.length; i++) {
        var comp = new ActionDescriptor(), subs = new ActionList(), sub = new ActionDescriptor(), pts = new ActionList();
        comp.putEnumerated(s('shapeOperation'), s('shapeOperation'), s('add'));
        sub.putBoolean(c('Clsp'), true);
        for (j = 0; j < polys[i].length; j++) {
            var pt = new ActionDescriptor(), a = new ActionDescriptor();
            a.putUnitDouble(c('Hrzn'), c('#Rlt'), (polys[i][j][0] - CAL.dx) * CAL.k);
            a.putUnitDouble(c('Vrtc'), c('#Rlt'), (polys[i][j][1] - CAL.dy) * CAL.k);
            pt.putObject(c('Anch'), c('Pnt '), a);
            pts.putObject(c('Pthp'), pt);
        }
        sub.putList(c('Pts '), pts);
        subs.putObject(c('Sbpl'), sub);
        comp.putList(c('SbpL'), subs);
        comps.putObject(c('PaCm'), comp);
    }
    d.putList(c('T   '), comps);
    executeAction(c('setd'), d, DialogModes.NO);
}
function restorePath(comps) {
    var d = new ActionDescriptor(), ref = new ActionReference();
    ref.putProperty(c('Path'), c('WrPt'));
    d.putReference(c('null'), ref);
    d.putList(c('T   '), comps);
    executeAction(c('setd'), d, DialogModes.NO);
    try { workPath(app.activeDocument).deselect(); } catch (e) { }
}
function removeWorkPath(doc) { var w = workPath(doc); if (w) w.remove(); }
function px(v) { return typeof v == 'number' ? v : v.as('px'); }
// Dò hệ số đơn vị của đường path bằng một ô vuông thử
function calibrate(doc) {
    var base = 72 / doc.resolution;
    CAL = { k: base, dx: 0, dy: 0 };
    var x0 = Math.round(px(doc.width) * 0.25), y0 = Math.round(px(doc.height) * 0.25);
    var side = Math.max(20, Math.round(Math.min(px(doc.width), px(doc.height)) * 0.2));
    writePath([[[x0, y0], [x0 + side, y0], [x0 + side, y0 + side], [x0, y0 + side]]]);
    try {
        workPath(doc).makeSelection(0, false);
        var b = doc.selection.bounds, f = (px(b[2]) - px(b[0])) / side;
        if (f > 0.01 && (Math.abs(f - 1) > 0.02 || Math.abs(px(b[0]) - x0) > 2 || Math.abs(px(b[1]) - y0) > 2)) {
            CAL.k = base / f;
            CAL.dx = px(b[0]) - x0 * f;
            CAL.dy = px(b[1]) - y0 * f;
        }
    } catch (e) { }
    try { doc.selection.deselect(); } catch (e) { }
    removeWorkPath(doc);
}
function getArtboards() {
    var list = [];
    try {
        var ref = new ActionReference();
        ref.putProperty(c('Prpr'), c('NmbL'));
        ref.putEnumerated(c('Dcmn'), c('Ordn'), c('Trgt'));
        var count = executeActionGet(ref).getInteger(c('NmbL'));
        for (var i = 1; i <= count; i++) {
            try {
                var r = new ActionReference();
                r.putIndex(c('Lyr '), i);
                var d = executeActionGet(r);
                if (!d.hasKey(s('artboardEnabled')) || !d.getBoolean(s('artboardEnabled'))) continue;
                var rect = d.getObjectValue(s('artboard')).getObjectValue(s('artboardRect'));
                var top = rect.getDouble(s('top')), left = rect.getDouble(s('left'));
                list.push({ id: d.getInteger(s('layerID')), top: top, left: left, h: rect.getDouble(s('bottom')) - top, w: rect.getDouble(s('right')) - left });
            } catch (e) { }
        }
    } catch (e) { }
    return list;
}
// Artboard chứa trung điểm của cả đường đo
function artboardFor(arts, pts) {
    var half = totalLen(pts) / 2, i, m = pts[0];
    for (i = 1; i < pts.length; i++) {
        var L = dist(pts[i - 1], pts[i]);
        if (half <= L) { m = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * half / L, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * half / L]; break; }
        half -= L;
    }
    for (i = 0; i < arts.length; i++) {
        var a = arts[i];
        if (m[0] >= a.left && m[0] <= a.left + a.w && m[1] >= a.top && m[1] <= a.top + a.h) return a;
    }
    return null;
}
function layerSetById(doc, id) {
    for (var i = 0; i < doc.layerSets.length; i++) {
        try { if (doc.layerSets[i].id == id) return doc.layerSets[i]; } catch (e) { }
    }
    return null;
}
function selectById(id, add) {
    var d = new ActionDescriptor(), r = new ActionReference();
    r.putIdentifier(c('Lyr '), id);
    d.putReference(c('null'), r);
    if (add) d.putEnumerated(s('selectionModifier'), s('selectionModifierType'), s('addToSelection'));
    d.putBoolean(c('MkVs'), false);
    executeAction(c('slct'), d, DialogModes.NO);
}
function fontExists(ps) { try { app.fonts.getByName(ps); return true; } catch (e) { return false; } }
function pickStyleFont(style) {
    var list = ['Montserrat-Regular', 'Montserrat-Medium', 'ArialMT'], i;
    if (style == 2) list = ['CourierNewPSMT', 'Courier', 'Montserrat-Regular', 'ArialMT'];
    else if (style == 3) list = ['Montserrat-Bold', 'Montserrat-SemiBold', 'Arial-BoldMT'];
    for (i = 0; i < list.length; i++) if (fontExists(list[i])) return list[i];
    return 'ArialMT';
}
function solidColor(hex) { var col = new SolidColor(); col.rgb.hexValue = hex; return col; }
// Đưa layer mới về đúng chỗ: trên cùng artboard, hoặc ngoài cùng file
function placeLayer(doc, set, lyr, made) {
    try {
        if (set) { if (!(lyr.parent.typename == 'LayerSet' && lyr.parent.id == set.id)) lyr.move(set, ElementPlacement.PLACEATBEGINNING); }
        else if (lyr.parent.typename != 'Document') lyr.move(doc.layers[0], ElementPlacement.PLACEBEFORE);
    } catch (e) { }
    made.push(lyr.id);
}
// Chọn layer làm chỗ đứng trước khi tạo layer mới
function anchorLayer(doc, set, made) {
    try {
        if (made.length) selectById(made[made.length - 1]);
        else if (set) doc.activeLayer = set.layers.length ? set.layers[0] : set;
        else doc.activeLayer = doc.layers[0];
    } catch (e) { }
}
function hasVectorMask(id) {
    var r = new ActionReference();
    r.putIdentifier(c('Lyr '), id);
    var d = executeActionGet(r);
    return !d.hasKey(s('hasVectorMask')) || d.getBoolean(s('hasVectorMask'));
}
// Layer tô màu có vector mask lấy từ Work Path
function makeFillLayer(doc, set, shape, hex, made) {
    anchorLayer(doc, set, made);
    writePath(shape.polys);
    workPath(doc).select();
    var d = new ActionDescriptor(), r = new ActionReference();
    r.putClass(s('contentLayer'));
    d.putReference(c('null'), r);
    var col = new ActionDescriptor(), fill = new ActionDescriptor(), lay = new ActionDescriptor();
    col.putDouble(c('Rd  '), parseInt(hex.substr(0, 2), 16));
    col.putDouble(c('Grn '), parseInt(hex.substr(2, 2), 16));
    col.putDouble(c('Bl  '), parseInt(hex.substr(4, 2), 16));
    fill.putObject(c('Clr '), c('RGBC'), col);
    lay.putObject(c('Type'), s('solidColorLayer'), fill);
    d.putObject(c('Usng'), s('contentLayer'), lay);
    executeAction(c('Mk  '), d, DialogModes.NO);
    var lyr = doc.activeLayer;
    if (!hasVectorMask(lyr.id)) throw new Error('Không tạo được vector mask cho layer nét.');
    lyr.name = shape.name;
    placeLayer(doc, set, lyr, made);
    removeWorkPath(doc);
}
// Layer chữ tạo bằng Action Manager (trong artboard DOM không tạo được)
function makeTextLayer(doc, set, txt, x, y, size, font, hex, made) {
    anchorLayer(doc, set, made);
    var d = new ActionDescriptor(), r = new ActionReference();
    r.putClass(c('TxLr'));
    d.putReference(c('null'), r);
    var t = new ActionDescriptor();
    t.putString(c('Txt '), txt);
    var p = new ActionDescriptor();
    p.putUnitDouble(c('Hrzn'), c('#Prc'), x / px(doc.width) * 100);
    p.putUnitDouble(c('Vrtc'), c('#Prc'), y / px(doc.height) * 100);
    t.putObject(c('TxtC'), c('Pnt '), p);
    var ps = new ActionDescriptor();
    ps.putEnumerated(c('Algn'), c('Alg '), c('Cntr'));
    var pr = new ActionDescriptor();
    pr.putInteger(c('From'), 0); pr.putInteger(c('T   '), txt.length + 1);
    pr.putObject(s('paragraphStyle'), s('paragraphStyle'), ps);
    var pl = new ActionList(); pl.putObject(s('paragraphStyleRange'), pr);
    t.putList(s('paragraphStyleRange'), pl);
    var sty = new ActionDescriptor();
    sty.putUnitDouble(c('Sz  '), c('#Pnt'), size * 72 / doc.resolution);
    var rng = new ActionDescriptor();
    rng.putInteger(c('From'), 0); rng.putInteger(c('T   '), txt.length);
    rng.putObject(c('TxtS'), c('TxtS'), sty);
    var lst = new ActionList(); lst.putObject(c('Txtt'), rng);
    t.putList(c('Txtt'), lst);
    d.putObject(c('Usng'), c('TxLr'), t);
    var lyr = null;
    try { executeAction(c('Mk  '), d, DialogModes.NO); lyr = doc.activeLayer; } catch (e) { lyr = null; }
    if (!lyr || lyr.typename != 'ArtLayer' || lyr.kind != LayerKind.TEXT) {
        lyr = doc.artLayers.add();
        lyr.kind = LayerKind.TEXT;
        lyr.textItem.contents = txt;
        lyr.textItem.size = new UnitValue(size * 72 / doc.resolution, 'pt');
    }
    lyr.textItem.font = font;
    lyr.textItem.color = solidColor(hex);
    placeLayer(doc, set, lyr, made);
    return lyr;
}
function measureLayer(lyr) {
    try {
        var r = new ActionReference();
        r.putIdentifier(c('Lyr '), lyr.id);
        var d = executeActionGet(r);
        var key = d.hasKey(s('boundsNoEffects')) ? s('boundsNoEffects') : s('bounds');
        var o = d.getObjectValue(key);
        return { L: o.getUnitDoubleValue(s('left')), T: o.getUnitDoubleValue(s('top')), R: o.getUnitDoubleValue(s('right')), B: o.getUnitDoubleValue(s('bottom')) };
    } catch (e) {
        var b = lyr.boundsNoEffects || lyr.bounds;
        return { L: px(b[0]), T: px(b[1]), R: px(b[2]), B: px(b[3]) };
    }
}
function moveLayerBy(lyr, dx, dy) {
    try {
        selectById(lyr.id);
        var d = new ActionDescriptor(), r = new ActionReference();
        r.putEnumerated(c('Lyr '), c('Ordn'), c('Trgt'));
        d.putReference(c('null'), r);
        var o = new ActionDescriptor();
        o.putUnitDouble(c('Hrzn'), c('#Pxl'), dx);
        o.putUnitDouble(c('Vrtc'), c('#Pxl'), dy);
        d.putObject(c('T   '), c('Ofst'), o);
        executeAction(c('move'), d, DialogModes.NO);
    } catch (e) {
        lyr.translate(new UnitValue(dx, 'px'), new UnitValue(dy, 'px'));
    }
}
// Dời tới khi tâm chữ đúng (x, y)
function centerAt(lyr, x, y) {
    for (var i = 0; i < 3; i++) {
        var b = measureLayer(lyr), dx = x - (b.L + b.R) / 2, dy = y - (b.T + b.B) / 2;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        moveLayerBy(lyr, dx, dy);
    }
}
// Độ sáng trung bình của nền quanh các nhãn, 0..255; null nếu không đo được
function bgLuminance(doc, labels, textW) {
    var sum = 0, n = 0, i, j;
    for (i = 0; i < labels.length; i++) {
        var l = labels[i], w = textW(l.text, l.size) / 2 + l.size / 2, h = l.size;
        var a = l.angle * Math.PI / 180, co = Math.abs(Math.cos(a)), si = Math.abs(Math.sin(a));
        var hw = w * co + h * si, hh = w * si + h * co;
        try {
            doc.selection.select([[l.x - hw, l.y - hh], [l.x + hw, l.y - hh], [l.x + hw, l.y + hh], [l.x - hw, l.y + hh]]);
            var hist = doc.histogram, t = 0, m = 0;
            for (j = 0; j < hist.length; j++) { t += j * hist[j]; m += hist[j]; }
            if (m > 0) { sum += t / m; n++; }
        } catch (e) { }
        try { doc.selection.deselect(); } catch (e) { }
    }
    return n ? sum / n : null;
}
function groupLayers(doc, ids, name) {
    var i;
    for (i = 0; i < ids.length; i++) selectById(ids[i], i > 0);
    var d = new ActionDescriptor(), r = new ActionReference(), from = new ActionReference(), o = new ActionDescriptor();
    r.putClass(s('layerSection'));
    d.putReference(c('null'), r);
    from.putEnumerated(c('Lyr '), c('Ordn'), c('Trgt'));
    d.putReference(c('From'), from);
    o.putString(c('Nm  '), name);
    d.putObject(c('Usng'), s('layerSection'), o);
    executeAction(c('Mk  '), d, DialogModes.NO);
}
// Vẽ toàn bộ; opt đã có F, W, mmpx
function draw(doc, pts, opt) {
    var made = [], temp = [], widths = {}, i;
    // Vùng đang chọn sẽ thành mask của layer mới, nên cất tạm rồi trả lại
    var channel = null, hasSel = false;
    try { hasSel = !!doc.selection.bounds; } catch (e) { hasSel = false; }
    if (hasSel) {
        channel = doc.channels.add();
        doc.selection.store(channel);
        doc.selection.deselect();
        doc.activeChannels = doc.componentChannels;
    }
    var saved = workPath(doc) ? pathComponents() : null;
    calibrate(doc);

    var ab = artboardFor(getArtboards(), pts);
    var set = ab ? layerSetById(doc, ab.id) : null;
    var font = pickStyleFont(opt.style);

    // Lượt 1: biết có những chữ nào rồi đo bề rộng thật
    opt.textW = function (text, size) { return text.length * size * 0.6; };
    var first = buildDim(pts, opt).labels;
    function key(text, size) { return text + '|' + Math.round(size * 100); }
    function measure(text, size) {
        var k = key(text, size);
        if (widths[k] === undefined) {
            var lyr = makeTextLayer(doc, set, text, px(doc.width) / 2, px(doc.height) / 2, size, font, '000000', temp);
            var b = measureLayer(lyr);
            widths[k] = b.R - b.L;
            lyr.remove();
            temp.length = 0;
        }
        return widths[k];
    }
    for (i = 0; i < first.length; i++) measure(first[i].text, first[i].size);
    opt.textW = measure;
    var dim = buildDim(pts, opt);

    var ink = opt.color == 'trang' ? 'FFFFFF' : '000000';
    if (opt.color == 'auto') {
        var lum = bgLuminance(doc, dim.labels, measure);
        if (lum !== null && lum < AUTO_THRESHOLD) ink = 'FFFFFF';
    }
    var contrast = ink == '000000' ? 'FFFFFF' : '000000';

    for (i = 0; i < dim.shapes.length; i++)
        makeFillLayer(doc, set, dim.shapes[i], dim.shapes[i].ink == 'main' ? ink : contrast, made);
    for (i = 0; i < dim.labels.length; i++) {
        var l = dim.labels[i];
        var t = makeTextLayer(doc, set, l.text, l.x, l.y, l.size, font, l.ink == 'main' ? ink : contrast, made);
        if (Math.abs(l.angle) > 0.05) t.rotate(l.angle, AnchorPosition.MIDDLECENTER);
        centerAt(t, l.x, l.y);
    }
    groupLayers(doc, made, 'Đo ' + fmtLen(totalLen(pts), opt, true));
    // Không trả lại được đường Pen thì vẫn giữ số đo
    if (saved) { try { restorePath(saved); } catch (e) { } }
    if (channel) {
        doc.selection.load(channel);
        channel.remove();
    }
}
// Chạy trong suspendHistory (1 bước History)
function runOp(doc, pts, opt, prefs) {
    $.global.__TD = { doc: doc, pts: pts, opt: opt, prefs: prefs, err: '' };
    try { doc.suspendHistory('Thước đo', '__TD_run()'); }
    catch (e) { if (!$.global.__TD.err) $.global.__TD.err = e.message; }
    return $.global.__TD.err;
}
function __TD_run() {
    var g = $.global.__TD;
    try { draw(g.doc, g.pts, g.opt); saveDocPrefs(g.doc, g.prefs); }
    catch (e) { g.err = e.message + (e.line ? ' (dòng ' + e.line + ')' : ''); }
}

// ===========================================================================
// Bảng
// ===========================================================================
function placeWindow(w) {
    try {
        var fb = w.frameBounds, fw = fb.right - fb.left, fh = fb.bottom - fb.top;
        var x = null, y = null;
        try { var d = app.getCustomOptions('ThuocDo_win'); x = d.getInteger(s('x')); y = d.getInteger(s('y')); } catch (e) { }
        var scr = $.screens[0];
        if (x != null) for (var i = 0; i < $.screens.length; i++) {
            var sc = $.screens[i];
            if (x + 40 >= sc.left && x < sc.right - 40 && y >= sc.top && y < sc.bottom - 40) { scr = sc; break; }
        }
        if (x == null) { x = scr.right - fw - 40; y = scr.top + 90; }
        x = Math.max(scr.left, Math.min(x, scr.right - fw));
        y = Math.min(y, scr.bottom - fh - 50);
        y = Math.max(y, scr.top + 10);
        w.frameLocation = [x, y];
    } catch (e2) { }
}
function indexOfItem(a, v) { for (var i = 0; i < a.length; i++) if (a[i] == v) return i; return 0; }
function showDialog(doc, sources, firstSource) {
    var res = doc.resolution, startState = doc.activeHistoryState;
    var st = loadPrefs(doc), source = firstSource, dirty = false, lastKey = '';
    var arts = getArtboards();
    function autoF() {
        var ab = artboardFor(arts, sources[source]);
        var side = ab ? Math.max(ab.w, ab.h) : Math.max(px(doc.width), px(doc.height));
        return Math.max(6, Math.round(side * 0.011));
    }
    function autoW(F) { return Math.max(1, Math.round(F / 12 * 10) / 10); }

    var w = new Window('dialog', 'Thước đo  v' + TOOL_VERSION);
    w.orientation = 'column'; w.alignChildren = 'left'; w.margins = [10, 8, 10, 8]; w.spacing = 5;
    function row(label) {
        var g = w.add('group'); g.alignChildren = 'center'; g.spacing = 5;
        var t = g.add('statictext', undefined, label); t.preferredSize.width = 60;
        return g;
    }
    function field(g, val, chars, tip) { var e = g.add('edittext', undefined, String(val)); e.characters = chars; if (tip) e.helpTip = tip; return e; }

    var r0 = row('Đo được');
    var measured = r0.add('statictext', undefined, ' '); measured.preferredSize.width = 320;

    var r1 = row('Kiểu');
    var names = ['Nét kiến trúc', 'Mũi tên', 'Chấm và nhãn', 'Thước vạch'], radios = [], i;
    for (i = 0; i < names.length; i++) radios.push(r1.add('radiobutton', undefined, names[i]));
    radios[Math.max(0, Math.min(3, st.style - 1))].value = true;

    var r2 = row('Lấy từ');
    var srcKeys = [], srcNames = [];
    if (sources.ruler) { srcKeys.push('ruler'); srcNames.push('Thước Ruler'); }
    if (sources.pen) { srcKeys.push('pen'); srcNames.push('Đường Pen'); }
    var ddSrc = r2.add('dropdownlist', undefined, srcNames); ddSrc.selection = indexOfItem(srcKeys, source);

    var r3 = row('Tỷ lệ');
    var ddMode = r3.add('dropdownlist', undefined, ['Tỷ lệ 1/N', 'Theo đoạn đã biết', 'Cỡ giấy', 'Đếm pixel']);
    ddMode.selection = indexOfItem(MODES, st.mode);
    var gN = r3.add('group'); gN.spacing = 3;
    var ddN = gN.add('dropdownlist', undefined, ['1/50', '1/100', '1/200', '1/500', 'Tự gõ']);
    gN.add('statictext', undefined, '1/');
    var eN = field(gN, st.n, 5, 'Mẫu số tỷ lệ, ví dụ 150');
    var r3b = row('');
    var eKnown = field(r3b, '', 7, 'Chiều dài thật của đoạn đang đo (đoạn đầu tiên nếu nhiều đoạn), theo đơn vị đang chọn');
    var bLock = r3b.add('button', undefined, 'Khóa tỷ lệ');
    var lockInfo = r3b.add('statictext', undefined, ' '); lockInfo.preferredSize.width = 190;

    var r4 = row('Đơn vị');
    var ddUnit = r4.add('dropdownlist', undefined, UNITS); ddUnit.selection = indexOfItem(UNITS, st.unit);
    r4.add('statictext', undefined, 'Số lẻ');
    var eDec = field(r4, st.dec, 2);

    var r5 = row('Chữ');
    var eF = field(r5, st.F || autoF(), 4, 'Cỡ chữ (px)');
    r5.add('statictext', undefined, 'Nét');
    var eW = field(r5, st.W || autoW(st.F || autoF()), 4, 'Bề dày nét (px)');
    r5.add('statictext', undefined, 'Dời ra');
    var eOff = field(r5, st.offset, 4, 'Dời đường đo vuông góc với đoạn (px), số âm để dời sang phía kia');
    r5.add('statictext', undefined, 'Màu');
    var ddCol = r5.add('dropdownlist', undefined, ['Tự động', 'Đen', 'Trắng']); ddCol.selection = indexOfItem(COLORS, st.color);

    var status = w.add('statictext', undefined, ' ', { multiline: true }); status.preferredSize = [420, 32];
    var rb = w.add('group'); rb.alignment = 'right';
    var bCancel = rb.add('button', undefined, 'Hủy', { name: 'cancel' });
    var bOK = rb.add('button', undefined, 'Đặt số đo', { name: 'ok' });

    function read() {
        var n = parseNum(eN.text), dec = parseNum(eDec.text), F = parseNum(eF.text), W = parseNum(eW.text), off = parseNum(eOff.text);
        for (var k = 0; k < 4; k++) if (radios[k].value) st.style = k + 1;
        st.mode = MODES[ddMode.selection.index];
        if (n !== null && n > 0) st.n = n;
        st.unit = UNITS[ddUnit.selection.index];
        if (dec !== null) st.dec = Math.max(0, Math.min(4, Math.round(dec)));
        // Trùng cỡ tự tính thì lưu 0 để lần sau vẫn tự tính
        st.F = (F !== null && F >= 1 && F != autoF()) ? F : 0;
        st.W = (W !== null && W > 0 && W != autoW(st.F || autoF())) ? W : 0;
        st.offset = off === null ? 0 : off;
        st.color = COLORS[ddCol.selection.index];
    }
    function optNow() {
        var F = st.F || autoF();
        return { style: st.style, F: F, W: st.W || autoW(F), offset: st.offset, mode: st.mode, unit: st.unit, dec: st.dec, color: st.color,
            mmpx: mmPerPx(st.mode, res, st.n, st.mmpx) };
    }
    function syncUI() {
        gN.enabled = st.mode == 'scale';
        eKnown.enabled = bLock.enabled = st.mode == 'known';
        ddUnit.enabled = st.mode != 'px';
        var presets = [50, 100, 200, 500], k, idx = 4;
        for (k = 0; k < 4; k++) if (presets[k] == st.n) idx = k;
        var h = ddN.onChange; ddN.onChange = null; ddN.selection = idx; ddN.onChange = h;
        eF.text = String(st.F || autoF());
        eW.text = String(st.W || autoW(st.F || autoF()));
        var note = ' ';
        if (st.mmpx) note = (st.lockDpi && st.lockDpi != res) ? 'DPI đã đổi, nên khóa lại' : 'Đã khóa: ' + st.mmpx.toFixed(3) + ' mm/px';
        lockInfo.text = note;
    }
    function revert() {
        if (dirty) { doc.activeHistoryState = startState; dirty = false; lastKey = ''; }
    }
    // Vẽ lại từ trạng thái lúc mở bảng; trả về true nếu đã có số đo đúng thiết lập
    function redraw() {
        try {
            read(); syncUI();
            var pts = sources[source], total = totalLen(pts);
            if (st.mode == 'known' && !st.mmpx) {
                revert();
                measured.text = Math.round(total) + ' px';
                status.text = 'Gõ chiều dài thật của đoạn đang đo rồi bấm "Khóa tỷ lệ".';
                return false;
            }
            var opt = optNow();
            measured.text = fmtLen(total, opt, true) + '  (' + Math.round(total) + ' px)' + (pts.length > 2 ? ', ' + (pts.length - 1) + ' đoạn' : '');
            var key = source + '&' + prefsToString(st);
            if (dirty && key == lastKey) return true;
            revert();
            dirty = true;
            var err = runOp(doc, pts, opt, st);
            if (err) { revert(); status.text = 'Lỗi: ' + err; return false; }
            lastKey = key;
            status.text = ' ';
            app.refresh();
            return true;
        } catch (e) {
            try { revert(); } catch (e2) { }
            status.text = 'Lỗi: ' + e.message;
            return false;
        }
    }

    for (i = 0; i < radios.length; i++) radios[i].onClick = redraw;
    ddSrc.onChange = function () { source = srcKeys[ddSrc.selection.index]; redraw(); };
    ddMode.onChange = ddCol.onChange = eN.onChange = eDec.onChange = eF.onChange = eW.onChange = eOff.onChange = redraw;
    ddN.onChange = function () {
        if (ddN.selection.index < 4) { eN.text = String([50, 100, 200, 500][ddN.selection.index]); redraw(); }
        else eN.active = true;
    };
    ddUnit.onChange = function () { eDec.text = String(UNIT_DEC[UNITS[ddUnit.selection.index]]); redraw(); };
    bLock.onClick = function () {
        read();
        var v = parseNum(eKnown.text), pts = sources[source];
        if (st.unit == 'px') { status.text = 'Chọn đơn vị m, cm hoặc mm trước khi khóa tỷ lệ.'; return; }
        if (v === null || v <= 0) { status.text = 'Gõ chiều dài thật (số lớn hơn 0).'; return; }
        st.mmpx = v * UNIT_MM[st.unit] / dist(pts[0], pts[1]);
        st.lockDpi = res;
        redraw();
    };
    bOK.onClick = function () { if (redraw()) { dirty = false; w.close(1); } };
    bCancel.onClick = function () { w.close(2); };
    w.onClose = function () {
        try { revert(); } catch (e) { alert('Không trả được file về như cũ: ' + e.message + '\nMở bảng History để quay lại.'); }
        saveLastPrefs(st);
        try { var fl = w.frameLocation, d = new ActionDescriptor(); d.putInteger(s('x'), fl[0]); d.putInteger(s('y'), fl[1]); app.putCustomOptions('ThuocDo_win', d, true); } catch (e) { }
    };
    w.onShow = function () { placeWindow(w); redraw(); };
    w.show();
}

// ===========================================================================
function main() {
    if (!app.documents.length) { alert('Hãy mở file trước.'); return; }
    var doc = app.activeDocument, units = app.preferences.rulerUnits;
    try {
        app.preferences.rulerUnits = Units.PIXELS;
        var sources = { ruler: rulerPts(doc.resolution), pen: penPts(doc, doc.resolution) };
        if (!sources.ruler && !sources.pen) {
            app.currentTool = 'rulerTool';
            alert('Chưa có đoạn để đo.\nKéo một đoạn bằng thước Ruler (đã chọn sẵn), hoặc chấm điểm bằng Pen, rồi bấm tool lại.');
            return;
        }
        var penTool = /pen/i.test(String(app.currentTool));
        var source = sources.ruler ? 'ruler' : 'pen';
        if (penTool && sources.pen) source = 'pen';
        showDialog(doc, sources, source);
    } catch (e) {
        alert('Lỗi Thước đo: ' + e.message + (e.line ? ' (dòng ' + e.line + ')' : ''));
    } finally {
        app.preferences.rulerUnits = units;
    }
}

if (typeof app != 'undefined') main();
