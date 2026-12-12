#target photoshop
/*
  @name: Rải cây mặt bằng
  @group: Diễn họa
  @desc: Khoanh mảng xanh rồi bấm: rải tán cây, cụm lá mờ và nền cỏ chấm caro kiểu bản vẽ.
  @version: 1.0.0
  @date: 2026-12-12
  @icon: tree-pine
*/
// ===== Phần tính toán (không đụng Photoshop) =====
var SEED = 1;
function rnd() { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; }

function inside(polys, x, y) {
    var c = false, k, i, j, p;
    for (k = 0; k < polys.length; k++) {
        p = polys[k];
        for (i = 0, j = p.length - 1; i < p.length; j = i++) {
            if ((p[i][1] > y) != (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
        }
    }
    return c;
}
function boxOf(polys) {
    var b = [1e9, 1e9, -1e9, -1e9], k, i, p;
    for (k = 0; k < polys.length; k++) for (i = 0; i < polys[k].length; i++) {
        p = polys[k][i];
        b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]);
        b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]);
    }
    return b;
}
function areaOf(polys) {
    var b = boxOf(polys), n = 0, i, j;
    for (i = 0; i < 60; i++) for (j = 0; j < 60; j++)
        if (inside(polys, b[0] + (b[2] - b[0]) * (i + 0.5) / 60, b[1] + (b[3] - b[1]) * (j + 0.5) / 60)) n++;
    return (b[2] - b[0]) * (b[3] - b[1]) * n / 3600;
}
function blob(x, y, r, n) {
    var p = [], i, a, k, turn = rnd() * 6.28;
    for (i = 0; i < n; i++) {
        a = turn + i * 6.2832 / n; k = r * (0.8 + rnd() * 0.4);
        p.push([x + Math.cos(a) * k, y + Math.sin(a) * k]);
    }
    return p;
}
// Một tán: viền lượn (vành giữa 2 đường) + vài chùm lá nhỏ sát mép.
function crown(x, y, R, out) {
    var n = 64, outer = [], innerRing = [], i, a, k, w = Math.max(1.2, R * 0.045), p1 = rnd() * 6.28, p2 = rnd() * 6.28;
    for (i = 0; i < n; i++) {
        a = i * 6.2832 / n;
        k = R * (1 + 0.035 * Math.sin(7 * a + p1) + 0.02 * Math.sin(13 * a + p2));
        outer.push([x + Math.cos(a) * k, y + Math.sin(a) * k]);
        innerRing.push([x + Math.cos(a) * (k - w), y + Math.sin(a) * (k - w)]);
    }
    out.push(outer); out.push(innerRing);
    var clumps = 5 + Math.floor(rnd() * 4), c, d, ca, cr, m;
    for (c = 0; c < clumps; c++) {
        ca = c * 6.2832 / clumps + rnd() * 0.6; cr = R * (0.68 + rnd() * 0.14);
        m = 2 + Math.floor(rnd() * 3);
        for (d = 0; d < m; d++)
            out.push(blob(x + Math.cos(ca) * cr + (rnd() - 0.5) * R * 0.18, y + Math.sin(ca) * cr + (rnd() - 0.5) * R * 0.18, R * 0.045, 7));
    }
}
function pick(polys, b) {
    var i, x, y;
    for (i = 0; i < 40; i++) {
        x = b[0] + rnd() * (b[2] - b[0]); y = b[1] + rnd() * (b[3] - b[1]);
        if (inside(polys, x, y)) return [x, y];
    }
    return null;
}
// opts: size (đường kính tán, px), density (10..100), seed
function buildScene(polys, opts) {
    SEED = opts.seed * 7919 + 13; rnd(); rnd();
    var b = boxOf(polys), area = areaOf(polys), R = opts.size / 2;
    var want = Math.min(150, Math.max(1, Math.round(area / (3.1416 * R * R) * opts.density / 100 * 0.9)));
    var placed = [], trees = [], leaves = [], tries, i, j, p, r, ok;
    for (tries = 0; tries < want * 60 && placed.length < want; tries++) {
        p = pick(polys, b);
        if (!p) break;
        r = R * (0.55 + rnd() * 0.6);
        ok = true;
        for (i = 0; i < placed.length; i++) {
            var dx = placed[i][0] - p[0], dy = placed[i][1] - p[1], lim = (placed[i][2] + r) * 0.82;
            if (dx * dx + dy * dy < lim * lim) { ok = false; break; }
        }
        if (ok) { placed.push([p[0], p[1], r]); crown(p[0], p[1], r, trees); }
    }
    var patches = Math.min(90, Math.max(1, Math.round(want * 1.2)));
    var perPatch = Math.max(30, Math.min(90, Math.floor(6000 / patches)));
    for (j = 0; j < patches; j++) {
        p = pick(polys, b);
        if (!p) break;
        r = R * (0.5 + rnd() * 0.45);
        for (i = 0; i < perPatch; i++) {
            var a = rnd() * 6.2832, d = r * (rnd() + rnd()) / 2 * 1.25;
            leaves.push(blob(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, r * (0.05 + rnd() * 0.05), 5));
        }
    }
    return { trees: trees, leaves: leaves, count: placed.length };
}
function grassBlock(x, y, s, n) {
    var out = [], i, j, q = s * 0.27;
    function dot(cx, cy) { out.push([[cx - q, cy], [cx, cy - q], [cx + q, cy], [cx, cy + q]]); }
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
        dot(x + (i + 0.25) * s, y + (j + 0.25) * s);
        dot(x + (i + 0.75) * s, y + (j + 0.75) * s);
    }
    return out;
}

// ===== Phần Photoshop =====
var CAL = { k: 1, dx: 0, dy: 0 };
function c2t(s) { return charIDToTypeID(s); }
function s2t(s) { return stringIDToTypeID(s); }

function writePath(polys) {
    var d = new ActionDescriptor(), ref = new ActionReference();
    ref.putProperty(c2t('Path'), c2t('WrPt'));
    d.putReference(c2t('null'), ref);
    var comps = new ActionList(), comp = new ActionDescriptor(), subs = new ActionList(), i, j;
    comp.putEnumerated(s2t('shapeOperation'), s2t('shapeOperation'), s2t('xor'));
    for (i = 0; i < polys.length; i++) {
        var sub = new ActionDescriptor(), pts = new ActionList();
        sub.putBoolean(c2t('Clsp'), true);
        for (j = 0; j < polys[i].length; j++) {
            var pt = new ActionDescriptor(), a = new ActionDescriptor();
            a.putUnitDouble(c2t('Hrzn'), c2t('#Rlt'), (polys[i][j][0] - CAL.dx) * CAL.k);
            a.putUnitDouble(c2t('Vrtc'), c2t('#Rlt'), (polys[i][j][1] - CAL.dy) * CAL.k);
            pt.putObject(c2t('Anch'), c2t('Pnt '), a);
            pts.putObject(c2t('Pthp'), pt);
        }
        sub.putList(c2t('Pts '), pts);
        subs.putObject(c2t('Sbpl'), sub);
    }
    comp.putList(c2t('SbpL'), subs);
    comps.putObject(c2t('PaCm'), comp);
    d.putList(c2t('T   '), comps);
    executeAction(c2t('setd'), d, DialogModes.NO);
}
function workPath(doc) {
    for (var i = 0; i < doc.pathItems.length; i++)
        if (doc.pathItems[i].kind == PathKind.WORKPATH) return doc.pathItems[i];
    return null;
}
function px(v) { return v.as('px'); }
function selBox(doc) { var b = doc.selection.bounds; return [px(b[0]), px(b[1]), px(b[2]), px(b[3])]; }

// Dò hệ số đơn vị của đường path bằng một ô vuông thử.
function calibrate(doc) {
    var base = 72 / doc.resolution;
    CAL = { k: base, dx: 0, dy: 0 };
    var x0 = Math.round(px(doc.width) * 0.25), y0 = Math.round(px(doc.height) * 0.25);
    var side = Math.max(20, Math.round(Math.min(px(doc.width), px(doc.height)) * 0.2));
    writePath([[[x0, y0], [x0 + side, y0], [x0 + side, y0 + side], [x0, y0 + side]]]);
    workPath(doc).makeSelection(0, false);
    var b = selBox(doc), f = (b[2] - b[0]) / side;
    if (f > 0.01 && (Math.abs(f - 1) > 0.02 || Math.abs(b[0] - x0) > 2 || Math.abs(b[1] - y0) > 2)) {
        CAL.k = base / f;
        CAL.dx = b[0] - x0 * f;
        CAL.dy = b[1] - y0 * f;
    }
    doc.selection.deselect();
    workPath(doc).remove();
}
// Đọc vùng đang chọn thành đa giác (px).
function selectionPolys(doc) {
    var target = selBox(doc);
    doc.selection.makeWorkPath(1.5);
    var w = workPath(doc), polys = [], i, j, t;
    for (i = 0; i < w.subPathItems.length; i++) {
        var pp = w.subPathItems[i].pathPoints, poly = [];
        for (j = 0; j < pp.length; j++) {
            var a = pp[j], n = pp[(j + 1) % pp.length];
            for (t = 0; t < 1; t += 0.125) {
                var u = 1 - t;
                poly.push([
                    u * u * u * a.anchor[0] + 3 * u * u * t * a.leftDirection[0] + 3 * u * t * t * n.rightDirection[0] + t * t * t * n.anchor[0],
                    u * u * u * a.anchor[1] + 3 * u * u * t * a.leftDirection[1] + 3 * u * t * t * n.rightDirection[1] + t * t * t * n.anchor[1]]);
            }
        }
        polys.push(poly);
    }
    w.remove();
    var src = boxOf(polys), sx = (target[2] - target[0]) / (src[2] - src[0]), sy = (target[3] - target[1]) / (src[3] - src[1]);
    for (i = 0; i < polys.length; i++) for (j = 0; j < polys[i].length; j++) {
        polys[i][j][0] = target[0] + (polys[i][j][0] - src[0]) * sx;
        polys[i][j][1] = target[1] + (polys[i][j][1] - src[1]) * sy;
    }
    return polys;
}
function rgb(r, g, b) { var c = new SolidColor(); c.rgb.red = r; c.rgb.green = g; c.rgb.blue = b; return c; }
function fillShapes(doc, layer, polys, color) {
    doc.activeLayer = layer;
    writePath(polys);
    workPath(doc).makeSelection(0, true);
    doc.selection.fill(color);
    doc.selection.deselect();
    workPath(doc).remove();
}
function newLayer(doc, group, name) {
    var l = group.artLayers.add();
    l.name = name;
    return l;
}
function maskFromSelection() {
    var d = new ActionDescriptor(), ref = new ActionReference();
    d.putClass(c2t('Nw  '), c2t('Chnl'));
    ref.putEnumerated(c2t('Chnl'), c2t('Chnl'), c2t('Msk '));
    d.putReference(c2t('At  '), ref);
    d.putEnumerated(c2t('Usng'), c2t('UsrM'), c2t('RvlS'));
    executeAction(c2t('Mk  '), d, DialogModes.NO);
}
function run(doc, polys, opts) {
    var channel = doc.channels.add();
    doc.selection.store(channel);
    doc.activeChannels = doc.componentChannels;
    doc.selection.deselect();
    calibrate(doc);
    var scene = buildScene(polys, opts);
    // tạo group bằng lệnh Photoshop để nằm cùng artboard với layer đang chọn
    var mk = new ActionDescriptor(), mr = new ActionReference();
    mr.putClass(s2t('layerSection'));
    mk.putReference(c2t('null'), mr);
    executeAction(c2t('Mk  '), mk, DialogModes.NO);
    var group = doc.activeLayer;
    group.name = 'Rải cây';
    var masked = [];
    if (opts.grass) {
        var s = Math.max(5, Math.round(opts.size / 14)), n = 12, box = boxOf(polys);
        var grass = newLayer(doc, group, 'Nền cỏ chấm');
        fillShapes(doc, grass, grassBlock(box[0], box[1], s, n), rgb(170, 192, 160));
        var done = n * s, copy;
        while (done < box[2] - box[0]) { copy = grass.duplicate(); copy.translate(done, 0); grass = copy.merge(); done *= 2; }
        done = n * s;
        while (done < box[3] - box[1]) { copy = grass.duplicate(); copy.translate(0, done); grass = copy.merge(); done *= 2; }
        grass.name = 'Nền cỏ chấm';
        masked.push(grass);
    }
    if (opts.leaves && scene.leaves.length) {
        var lv = newLayer(doc, group, 'Cụm lá mờ');
        fillShapes(doc, lv, scene.leaves, rgb(146, 172, 134));
        lv.opacity = 60;
        masked.push(lv);
    }
    if (opts.trees && scene.trees.length) fillShapes(doc, newLayer(doc, group, 'Tán cây'), scene.trees, rgb(132, 160, 118));
    for (var i = 0; i < masked.length; i++) {
        doc.activeLayer = masked[i];
        doc.selection.load(channel);
        maskFromSelection();
        doc.selection.deselect();
    }
    doc.selection.load(channel);
    channel.remove();
    doc.activeChannels = doc.componentChannels;
}

function main() {
    if (!app.documents.length) { alert('Chưa mở file nào.'); return; }
    var doc = app.activeDocument, oldUnits = app.preferences.rulerUnits;
    app.preferences.rulerUnits = Units.PIXELS;
    try {
        var box;
        try { box = selBox(doc); } catch (e) { alert('Hãy khoanh mảng cần trồng cây (Lasso, hoặc Pen rồi Ctrl+Enter), sau đó bấm lại.'); return; }
        var mine = workPath(doc);
        if (mine) mine.name = 'Path của bạn (đã giữ)';
        var start = doc.activeHistoryState;
        var polys = selectionPolys(doc);
        doc.activeHistoryState = start;
        var opts = { size: Math.max(20, Math.round(Math.sqrt(areaOf(polys)) / 4)), density: 50, seed: 1, grass: true, leaves: true, trees: true };

        var w = new Window('dialog', 'Rải cây mặt bằng');
        w.alignChildren = 'fill';
        function slider(label, value, lo, hi) {
            var g = w.add('group');
            g.add('statictext', undefined, label).preferredSize.width = 110;
            var sl = g.add('slider', undefined, value, lo, hi); sl.preferredSize.width = 220;
            var t = g.add('edittext', undefined, String(value)); t.characters = 5;
            sl.onChanging = function () { t.text = String(Math.round(sl.value)); };
            t.onChange = function () { var v = parseFloat(t.text); if (v > 0) sl.value = v; };
            return t;
        }
        var tSize = slider('Cỡ tán (px)', opts.size, 10, Math.max(opts.size * 4, 100));
        var tDen = slider('Mật độ (10-100)', opts.density, 10, 100);
        var g = w.add('group');
        var cTree = g.add('checkbox', undefined, 'Tán cây'), cLeaf = g.add('checkbox', undefined, 'Cụm lá mờ'), cGrass = g.add('checkbox', undefined, 'Nền cỏ chấm');
        cTree.value = cLeaf.value = cGrass.value = true;
        var bar = w.add('group');
        bar.alignment = 'right';
        var bShuffle = bar.add('button', undefined, 'Đổi cách rải'), bPrev = bar.add('button', undefined, 'Xem trước');
        var bOk = bar.add('button', undefined, 'Xong', { name: 'ok' });
        bar.add('button', undefined, 'Hủy', { name: 'cancel' });
        var shown = '';
        function read() {
            opts.size = Math.max(10, parseFloat(tSize.text) || opts.size);
            opts.density = Math.min(100, Math.max(10, parseFloat(tDen.text) || 50));
            opts.trees = cTree.value; opts.leaves = cLeaf.value; opts.grass = cGrass.value;
            return [opts.size, opts.density, opts.seed, opts.trees, opts.leaves, opts.grass].join('|');
        }
        function draw() {
            var key = read();
            doc.activeHistoryState = start;
            $.global.__raiCay = function () { run(doc, polys, opts); };
            doc.suspendHistory('Rải cây', '$.global.__raiCay()');
            shown = key;
            app.refresh();
        }
        bPrev.onClick = function () { try { draw(); } catch (e) { alert('Lỗi: ' + e.message + ' (dòng ' + e.line + ')'); } };
        bShuffle.onClick = function () { opts.seed++; bPrev.onClick(); };
        bOk.onClick = function () { try { if (read() != shown) draw(); w.close(1); } catch (e) { alert('Lỗi: ' + e.message + ' (dòng ' + e.line + ')'); } };
        if (w.show() != 1) doc.activeHistoryState = start;
    } catch (err) {
        alert('Lỗi: ' + err.message + ' (dòng ' + err.line + ')');
    } finally {
        app.preferences.rulerUnits = oldUnits;
    }
}
if (typeof app != 'undefined') main();
