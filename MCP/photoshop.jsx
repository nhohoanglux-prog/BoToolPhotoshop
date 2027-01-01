// Lệnh tắt cho Photoshop (ExtendScript ES3). Cầu nối MCP gọi botool(dòng) qua COM DoJavaScript.
// Lưu ý ExtendScript: ?: lồng nhau PHẢI có ngoặc.
function botool(text) {
  var out = [], doc;

  function tok(line) {
    var a = [], re = /"([^"]*)"|(\S+)/g, m;
    while ((m = re.exec(line)) !== null) a.push(m[1] !== undefined && m[1] !== null && m[0].charAt(0) === '"' ? m[1] : m[0]);
    return a;
  }
  function each(set, fn) {
    for (var i = 0; i < set.layers.length; i++) {
      var l = set.layers[i];
      fn(l);
      if (l.typename === 'LayerSet') each(l, fn);
    }
  }
  function layer(name) {
    if (name === 'sel') return doc.activeLayer;
    var found = null;
    each(doc, function (l) { if (!found && l.name === name) found = l; });
    if (!found) throw new Error('không có layer ' + name);
    return found;
  }
  function px(v) { return Math.round(v.as('px')); }
  function info(l) {
    var b = l.bounds;
    return l.name + (l.visible ? '' : ' (ẩn)') + ' ' + px(b[0]) + ',' + px(b[1]) + ' ' + (px(b[2]) - px(b[0])) + 'x' + (px(b[3]) - px(b[1]));
  }

  function step(a) {
    var verb = a[0];
    if (verb === 'tom') {
      var names = [];
      each(doc, function (l) { if (names.length < 40) names.push(l.name + (l.visible ? '' : ' (ẩn)')); });
      out.push(doc.name + ' ' + px(doc.width) + 'x' + px(doc.height) + ' px, ' + doc.resolution + ' dpi');
      out.push('Layer: ' + names.join(' | '));
    } else if (verb === 'chon') {
      out.push(info(doc.activeLayer));
    } else if (verb === 'chu') { // chu x y cỡ nội dung
      var l = doc.artLayers.add();
      l.kind = LayerKind.TEXT;
      l.textItem.contents = a.slice(4).join(' ');
      l.textItem.size = new UnitValue(Number(a[3]), 'px');
      l.textItem.position = [new UnitValue(Number(a[1]), 'px'), new UnitValue(Number(a[2]), 'px')];
      out.push('ok "' + l.name + '"');
    } else if (verb === 'an' || verb === 'hien') {
      layer(a[1]).visible = verb === 'hien';
    } else if (verb === 'ten') {
      layer(a[1]).name = a[2];
    } else if (verb === 'mo') {
      layer(a[1]).opacity = Number(a[2]);
    } else if (verb === 'doi') {
      layer(a[1]).translate(new UnitValue(Number(a[2]), 'px'), new UnitValue(Number(a[3]), 'px'));
    } else if (verb === 'co') {
      layer(a[1]).resize(Number(a[2]), Number(a[2]), AnchorPosition.MIDDLECENTER);
    } else if (verb === 'xoa') {
      layer(a[1]).remove();
    } else if (verb === 'luu') { // luu đường_dẫn.jpg|png (bản sao, không đè file gốc)
      var f = new File(a[1]), opt;
      if (f.exists) throw new Error('đã có file ' + a[1] + ', đặt tên khác');
      if (/\.png$/i.test(a[1])) opt = new PNGSaveOptions();
      else { opt = new JPEGSaveOptions(); opt.quality = 10; }
      doc.saveAs(f, opt, true);
      out.push('đã lưu ' + a[1]);
    } else {
      throw new Error('không hiểu lệnh ' + verb);
    }
  }

  $.global.__botool = function () {
    var rows = text.split('\n'), i;
    for (i = 0; i < rows.length; i++) {
      var line = rows[i].replace(/^\s+|\s+$/g, '');
      if (!line || line.charAt(0) === '#') continue;
      try { step(tok(line)); } catch (e) { throw new Error('dòng ' + (i + 1) + ' (' + line + '): ' + e.message); }
    }
  };
  try {
    if (!app.documents.length) return 'LỖI: chưa mở file nào trong Photoshop';
    doc = app.activeDocument;
    app.displayDialogs = DialogModes.NO;
    // một bước History: Ctrl+Z một lần là lùi cả lệnh
    doc.suspendHistory('MCP', '$.global.__botool()');
    return out.join('\n') || 'ok';
  } catch (e) {
    return 'LỖI: ' + e.message;
  }
}
