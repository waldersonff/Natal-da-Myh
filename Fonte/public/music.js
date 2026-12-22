/* "Estrela de dezembro" — pequena valsa original em Ré maior. */
(() => {
  'use strict';
  const Context = window.AudioContext || window.webkitAudioContext;
  const active = new Set();
  let ctx, master, felt, glass, timer, pauseTimer;
  let armed = false, enabled = true, step = 0, next = 0;
  const audible = () => armed && enabled && !document.hidden;

  // Duas lâminas de caixa de música, sintetizadas uma única vez.
  function sample(root, bright) {
    const rate = 22050, length = Math.round(rate * (bright ? 3.8 : 2.65));
    const buffer = ctx.createBuffer(2, length, rate);
    const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
    const omega = Math.PI * 2 * 440 * 2 ** ((root - 69) / 12);
    for (let i = 0; i < length; i++) {
      const t = i / rate, x = omega * t;
      const a = Math.min(1, t / (bright ? .006 : .015), (length - i) / 600);
      const body = (.76 * Math.sin(x) + .14 * Math.sin(1.002 * x)) * Math.exp(-t * (bright ? 1.82 : 2.45));
      const ring = .19 * Math.sin(2.005 * x) * Math.exp(-4.5 * t)
        + (bright ? .135 : .026) * Math.sin(4.17 * x) * Math.exp(-8 * t)
        + .044 * Math.sin(6.02 * x) * Math.exp(-32 * t);
      const dry = a * (body + ring);
      left[i] = dry + .115 * (left[i - 829] || 0) + .067 * (left[i - 2401] || 0);
      right[i] = dry + .115 * (right[i - 997] || 0) + .067 * (right[i - 2693] || 0);
    }
    return {buffer, root};
  }

  function note(instrument, pitch, time, level) {
    if (!pitch) return;
    const sound = ctx.createBufferSource(), gain = ctx.createGain();
    sound.buffer = instrument.buffer;
    sound.playbackRate.value = 2 ** ((pitch - instrument.root) / 12);
    gain.gain.value = level;
    sound.connect(gain);
    gain.connect(master);
    active.add(sound);
    sound.onended = () => { active.delete(sound); sound.disconnect(); gain.disconnect(); };
    sound.start(time);
  }

  // Cada compasso tem seis colcheias. Na melodia, zero deixa o som anterior ressoar.
  const chords = {
    D: [50, 57, 62, 66], A: [45, 57, 61, 64], C: [49, 57, 61, 64],
    B: [47, 54, 57, 62], F: [54, 57, 61, 64], G: [43, 55, 59, 62],
    E: [52, 59, 62, 67], X: [54, 57, 62, 66], Y: [45, 57, 62, 66]
  };
  const verse = [
    ['D', 0, 0, 0,69,74,76], ['C',73, 0, 0, 0,71,69],
    ['B',74, 0,78, 0,76,74], ['F',69, 0, 0, 0, 0, 0],
    ['G',71, 0,74, 0,76,78], ['X',81, 0, 0,78, 0,74],
    ['E',76, 0, 0,71, 0, 0], ['A',73, 0, 0, 0, 0, 0]
  ];
  const score = [
    ...verse,
    ['B',78, 0,81,78, 0,76], ['F',73, 0, 0,69, 0, 0],
    ['G',74, 0,71, 0, 0,74], ['Y',69, 0, 0,66, 0, 0],
    ['E',71, 0,74, 0,71, 0], ['X',69, 0, 0,74, 0,76],
    ['G',74, 0, 0,71, 0, 0], ['A',69, 0, 0, 0, 0, 0],
    ['D',66, 0,69, 0,74,76], ...verse.slice(1, 7), ['A',73, 0, 0,69, 0, 0],
    ['G',71, 0,76,78, 0,81], ['A',79, 0, 0,76, 0,73],
    ['F',78, 0, 0,73, 0, 0], ['B',74, 0, 0, 0, 0,78],
    ['E',76, 0, 0,71, 0,67], ['A',69, 0,73,76, 0, 0],
    ['D',74, 0, 0, 0, 0, 0], ['D', 0, 0, 0, 0, 0, 0]
  ];
  const arpeggio = [[0,1,-1,2,3,-1], [0,-1,1,3,-1,2], [0,1,2,3,-1,1], [0,1,-1,2,-1,-1]];
  function schedule() {
    if (!audible() || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (next < now) next = now + .05;
    while (next < now + .40) {
      const bar = Math.floor(step / 6), beat = step % 6, line = score[bar];
      const index = arpeggio[bar % 4][beat];
      if (index >= 0 && (bar !== 31 || beat < 2)) {
        note(felt, chords[line[0]][index], next, [.26,.145,.12,.16,.12,.10][beat]);
      }
      note(glass, line[beat + 1], next + .017, [.31,.22,.23,.27,.205,.21][beat]);
      next += (bar === 30 ? .458 : .4) + .008 * Math.sin(step * Math.PI / 12);
      step = (step + 1) % (6 * score.length);
    }
  }

  const effects = {
    star:     [ .135, 74, 81, 85, 90 ],
    ornament: [ .095, 86, 90 ],
    gift:     [ .11,  69, 74, 78, 81 ],
    letter:   [ .19,  62, 69, 74, 78 ],
    close:    [ .09,  81, 74 ],
    finish:   [ .155, 62, 69, 74, 78, 81, 86, 90, 93 ]
  };
  function play(name) {
    if (!ctx || !audible() || !Array.isArray(effects[name])) return;
    const [interval, ...notes] = effects[name], when = ctx.currentTime + .018;
    const level = name === 'close' ? .14 : .42;
    notes.forEach((pitch, i) => note(glass, pitch, when + interval * i, level * .94 ** i));
  }

  // O Safari pode interromper o áudio ao alternar de aplicativo.
  function resume() {
    if (ctx && audible() && ctx.state !== 'running' && ctx.state !== 'closed') {
      try { ctx.resume()?.catch(() => {}); } catch {}
    }
  }
  function sync() {
    if (!ctx) return;
    clearTimeout(pauseTimer);
    clearInterval(timer);
    master.gain.setTargetAtTime(audible() ? .19 : 0, ctx.currentTime, .02);
    if (audible()) {
      resume();
      schedule();
      timer = setInterval(schedule, 150);
    } else {
      for (const sound of active) {
        try { sound.stop(ctx.currentTime + .115); } catch {}
      }
      pauseTimer = setTimeout(() => {
        if (!audible()) {
          try { ctx.suspend()?.catch(() => {}); } catch {}
        }
      }, 140);
    }
  }
  function start() {
    armed = true;
    if (!Context || !audible()) return;
    if (ctx) { resume(); return; }
    try {
      ctx = new Context();
      resume();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      const unlock = ctx.createBufferSource();
      unlock.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      unlock.connect(master);
      unlock.start(0);
      felt = sample(54, false);
      glass = sample(76, true);
      next = ctx.currentTime + 1.1;
      sync();
      document.addEventListener('visibilitychange', sync);
      document.addEventListener('pointerdown', resume, {passive: true});
      document.addEventListener('keydown', resume);
      window.addEventListener('pageshow', sync);
    } catch {
      try { ctx?.close()?.catch(() => {}); } catch {}
      ctx = null;
    }
  }
  function setEnabled(value) {
    enabled = !!value;
    if (ctx) sync();
    else if (armed && enabled) start();
  }
  window.chimes = { start, setEnabled, play };
})();
