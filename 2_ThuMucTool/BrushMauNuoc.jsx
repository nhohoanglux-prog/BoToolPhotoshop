#target photoshop
/*
  @name: Brush màu nước & mây
  @group: Diễn họa
  @desc: Bấm vào hình là chọn ngay brush đó (20 màu nước, 16 mây).
  @version: 1.0.1
  @date: 2026-12-14
  @icon: brush
*/
// File .abr và ảnh xem trước: thư mục "_Brush" cạnh tool, hoặc Documents\Adobe\BoToolBrush.

(function () {
    var SETS = [{"file": "MauNuoc.abr", "pre": "mn", "title": "Màu nước", "names": ["Watercolor 1", "Watercolor  2", "Watercolor  3", "Watercolor  4", "Watercolor 5", "Watercolor 6", "Watercolor 7", "Watercolor 8", "Watercolor 9", "Watercolor 10", "Watercolor 11", "Watercolor 12", "Watercolor 13", "Watercolor 14", "Watercolor 15", "Watercolor 16", "Watercolor 17", "Watercolor 18", "Watercolor 19", "Watercolor 20"]}, {"file": "May.abr", "pre": "may", "title": "Mây", "names": ["Clouds 2", "Clouds 3", "Clouds 4", "Storm Clouds", "Clouds 1", "Clouds 2", "Clouds 3", "Clouds 4", "Clouds 5", "Clouds 6", "Clouds 8", "Clouds 7", "Clouds 9", "Clouds 10", "Clouds 11", "Clouds 12"]}];
    var dir = new Folder(new File($.fileName).parent.fsName + '/_Brush');
    if (!dir.exists) dir = new Folder(Folder.myDocuments.fsName + '/Adobe/BoToolBrush');

    // Tên mọi brush đang có trong Photoshop, đúng thứ tự bảng Brushes.
    function loadedNames() {
        var ref = new ActionReference();
        ref.putProperty(charIDToTypeID('Prpr'), stringIDToTypeID('presetManager'));
        ref.putEnumerated(charIDToTypeID('capp'), charIDToTypeID('Ordn'), charIDToTypeID('Trgt'));
        var list = executeActionGet(ref).getList(stringIDToTypeID('presetManager'));
        var names = list.getObjectValue(0).getList(charIDToTypeID('Nm  '));
        var out = [];
        for (var i = 0; i < names.count; i++) out.push(names.getString(i));
        return out;
    }

    // Vị trí bộ brush (đủ tên, đúng thứ tự) trong danh sách; -1 nếu chưa nạp.
    function findSet(all, set) {
        for (var s = all.length - set.length; s >= 0; s--) {
            var i = 0;
            while (i < set.length && all[s + i] === set[i]) i++;
            if (i === set.length) return s;
        }
        return -1;
    }

    function selectBrush(set, i) {
        var base = findSet(loadedNames(), set.names);
        if (base < 0) {
            var abr = new File(dir.fsName + '/' + set.file);
            if (!abr.exists) throw new Error('Thiếu file ' + abr.fsName);
            app.load(abr);
            base = findSet(loadedNames(), set.names);
        }
        app.currentTool = 'paintbrushTool';
        var ref = new ActionReference();
        if (base >= 0) ref.putIndex(charIDToTypeID('Brsh'), base + i + 1);
        else ref.putName(charIDToTypeID('Brsh'), set.names[i]);
        var desc = new ActionDescriptor();
        desc.putReference(charIDToTypeID('null'), ref);
        executeAction(charIDToTypeID('slct'), desc, DialogModes.NO);
    }

    if (!dir.exists) {
        alert('Chưa có thư mục brush:\n' + dir.fsName + '\n\nNhờ Claude chép brush vào thư mục này rồi bấm lại.');
        return;
    }

    var picked = null;
    var win = new Window('dialog', 'Brush màu nước & mây');
    var tabs = win.add('tabbedpanel');
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function addCell(row, set, i) {
        var cell = row.add('group');
        cell.orientation = 'column';
        cell.spacing = 2;
        var img = new File(dir.fsName + '/' + set.pre + pad(i + 1) + '.png');
        var btn = img.exists ? cell.add('iconbutton', undefined, img, { style: 'toolbutton' })
                             : cell.add('button', undefined, String(i + 1));
        btn.preferredSize = [88, 88];
        var label = set.title + ' ' + (i + 1);
        cell.add('statictext', undefined, label);
        btn.helpTip = set.names[i];
        btn.onClick = function () { picked = { set: set, i: i }; win.close(); };
    }
    for (var t = 0; t < SETS.length; t++) {
        var set = SETS[t];
        var tab = tabs.add('tab', undefined, set.title + ' (' + set.names.length + ')');
        tab.alignChildren = 'left';
        tab.spacing = 4;
        var row = null;
        for (var i = 0; i < set.names.length; i++) {
            if (i % 5 === 0) row = tab.add('group');
            addCell(row, set, i);
        }
    }
    tabs.selection = 0;
    win.add('button', undefined, 'Đóng', { name: 'cancel' });
    win.show();

    if (picked) {
        try { selectBrush(picked.set, picked.i); }
        catch (e) { alert('Chưa chọn được brush: ' + e.message); }
    }
})();
