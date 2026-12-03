(function () {
  'use strict';
  var S = window.Subtitles;
  var $ = function (id) { return document.getElementById(id); };
  var name = 'subtitles';
  var ext = 'srt';
  var out = '';

  function run() {
    var text = $('input').value;
    out = ''; $('output').value = '';
    if (!text.trim()) { $('status').textContent = 'Load or paste a subtitle file first.'; return; }
    var minS = parseFloat($('minDur').value), minC = parseInt($('minChars').value, 10), gapS = parseFloat($('gapMax').value), maxC = parseInt($('maxChars').value, 10);
    if (!(minS >= 0 && minS <= 5)) { $('status').textContent = 'Short threshold must be between 0 and 5 seconds.'; return; }
    if (!(minC >= 0 && minC <= 60)) { $('status').textContent = 'Short text must be between 0 and 60 characters.'; return; }
    if (!(gapS >= 0 && gapS <= 5)) { $('status').textContent = 'Maximum gap must be between 0 and 5 seconds.'; return; }
    if (!(maxC >= 20 && maxC <= 200)) { $('status').textContent = 'Maximum merged length must be between 20 and 200 characters.'; return; }
    var p = S.parse(text);
    ext = p.format === 'vtt' ? 'vtt' : 'srt';
    var r = S.mergeShort(p.cues, { minMs: Math.round(minS * 1000), minChars: minC, maxGapMs: Math.round(gapS * 1000), maxChars: maxC });
    out = S.serialize(r.cues, ext);
    $('output').value = out;
    $('status').textContent = p.cues.length + ' cues in, ' + r.cues.length + ' out, ' + r.merged + ' merged.' +
      (p.errors.length ? ' ' + p.errors.length + ' problem(s) skipped.' : '');
  }

  function save() {
    run();
    if (!out) return;
    var blob = new Blob([out], { type: ext === 'vtt' ? 'text/vtt;charset=utf-8' : 'application/x-subrip;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name + '.merged.' + ext;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  $('file').addEventListener('change', function (e) {
    var f = e.target.files[0];
    if (!f) return;
    name = f.name.replace(/\.[^.]+$/, '') || 'subtitles';
    var fr = new FileReader();
    fr.onload = function () { $('input').value = S.decodeBytes(new Uint8Array(fr.result), $('encoding').value).text; run(); };
    fr.readAsArrayBuffer(f);
  });
  $('apply').addEventListener('click', run);
  $('dl').addEventListener('click', save);
  S.ENCODINGS.forEach(function (e) {
    var o = document.createElement('option');
    o.value = e[0]; o.textContent = e[1];
    $('encoding').appendChild(o);
  });
})();
