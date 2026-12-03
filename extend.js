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
    var minS = parseFloat($('minDur').value), maxS = parseFloat($('maxDur').value), cps = parseFloat($('cps').value), gap = parseFloat($('gap').value);
    if (!(minS >= 0 && minS <= 10)) { $('status').textContent = 'Minimum duration must be between 0 and 10 seconds.'; return; }
    if (!(maxS >= 1 && maxS <= 20)) { $('status').textContent = 'Maximum duration must be between 1 and 20 seconds.'; return; }
    if (!(cps >= 0 && cps <= 40)) { $('status').textContent = 'Reading speed must be between 0 (off) and 40 characters per second.'; return; }
    if (!(gap >= 0 && gap <= 1000)) { $('status').textContent = 'Gap must be between 0 and 1000 ms.'; return; }
    var p = S.parse(text);
    ext = p.format === 'vtt' ? 'vtt' : 'srt';
    var r = S.extendDurations(p.cues, { minMs: Math.round(minS * 1000), maxMs: Math.round(maxS * 1000), cps: cps, gapMs: gap });
    out = S.serialize(r.cues, ext);
    $('output').value = out;
    $('status').textContent = r.cues.length + ' cues, ' + r.extended + ' extended.' +
      (r.blocked ? ' ' + r.blocked + ' cue(s) could not reach the target because the next cue starts too soon.' : '') +
      (p.errors.length ? ' ' + p.errors.length + ' problem(s) skipped.' : '');
  }

  function save() {
    run();
    if (!out) return;
    var blob = new Blob([out], { type: ext === 'vtt' ? 'text/vtt;charset=utf-8' : 'application/x-subrip;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name + '.extended.' + ext;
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
