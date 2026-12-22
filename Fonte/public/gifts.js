(() => {
  let serial = 0;
  const papers = [
    ['#e57576', '#ca414e', '#ad2d3e', '#82203a', '#55192c'],
    ['#a9c5e0', '#749cca', '#5c81b3', '#466694', '#293d61'],
    ['#ffd4c9', '#f5b7af', '#e8a09c', '#c97b81', '#8b4b62']
  ];
  const cream = ['#fffdf2','#fff2d7','#f1dabc','#d7b997','#a67967'];
  const ruby = ['#ff8577','#df3645','#b61834','#931329','#6f132a'];
  window.giftArt = (i = 0) => {
    const id = 'ribbon-' + (++serial) + '-';
    const p = papers[i], r = i === 1 ? ruby : cream;
    const url = key => 'url(#' + id + key + ')';
    const gradient = (key, colors, axis = 'x2="1" y2=".1"') =>
      '<linearGradient id="' + id + key + '" ' + axis + '>' +
      colors.map((color, n) => '<stop offset="' + n / (colors.length - 1) + '" stop-color="' + color + '"/>').join('') +
      '</linearGradient>';
    const motifs = [
      '<pattern id="' + id + 'print" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-5)"><path fill="#fff7e5" fill-opacity=".78" d="M3 1.2c2.7.1 2.3 4.1 0 3.9-2.3 0-2.6-4 0-3.9M12 10c2.8 0 2.4 4.3 0 4s-2.4-4.1 0-4"/></pattern>',
      '<pattern id="' + id + 'print" width="22" height="26" patternUnits="userSpaceOnUse"><path fill="none" stroke="#fffaff" stroke-width="1.5" stroke-opacity=".66" d="M-1 27.2L23 -1.2M-1 14.2L12 -1.2M10 27.2L23 11.8"/></pattern>',
      '<pattern id="' + id + 'print" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-9)"><path fill="#ad4b60" opacity=".57" d="M4 1l1 2.2 2.4.2-1.8 1.7.5 2.4L4 6.2 1.9 7.5l.5-2.4L.6 3.4 3 3.2z M15 12l.9 2.3 2.4.2-1.9 1.7.6 2.4-2-1.2-2 1.2.5-2.4-1.9-1.7 2.4-.2z"/><path stroke="#fff0d7" stroke-width=".8" d="M15 3v4m-2-2h4M4 13v4m-2-2h4"/></pattern>'
    ];
    // A broken wash of pigment, clipped to the paper and kept separate from the bow.
    let seed = i + 1;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let flecks = '';
    for (let n = 0; n < 48; n++) {
      flecks += 'M' + (4 + 92 * random()).toFixed(1) + ' ' + (18 + 85 * random()).toFixed(1) +
        'l' + (3 * random()).toFixed(1) + ' -1 1 2 -2.7 .7z';
    }
    const box = 'M6.4 30.3L92.9 30l.5 35.6-.2 33L49 99l-42.3-.4-.4-35.9z';
    const lid = 'M3 19.1L43 19l54-.4-.2 15.7-44 .2-49.6-.3z';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" overflow="visible" aria-hidden="true" focusable="false">
    <defs>
      ${gradient('paper',[p[2],p[1],p[1],p[2],p[1],p[2]],'x2=".96" y2=".37"')}
      ${gradient('hem',[p[1],p[2],p[1],p[2],p[3]])}
      ${gradient('satin',[r[2],r[1],r[0],r[1],r[1],r[2]],'x2="1" y2="0"')}
      ${gradient('fold',[r[1],r[2],r[3]],'x2=".14" y2="1"')}
      ${gradient('loop',[r[1],r[2],r[1],r[2],r[3]],'x2=".4" y2="1"')}
      ${gradient('knot',[r[3],r[2],r[1],r[2],r[3]],'x2=".97" y2=".46"')}
      ${motifs[i]}
      <clipPath id="${id}clip"><path d="${box}"/></clipPath>
      <clipPath id="${id}edge"><path d="${lid}"/></clipPath>
    </defs>
    <g clip-path="${url('clip')}">
      <path fill="${url('paper')}" d="${box}"/>
      <path fill="${url('print')}" d="${box}"/>
      <path fill="${p[0]}" opacity=".3" d="M3 32l19 2-8 20 8 7-6 23-1 17-13-2zM59 38l18-5-9 26 10 12-10 34-15-2z"/>
      <path fill="${p[3]}" opacity=".17" d="M6 96l10-11 5 5 13-5 4 17-31 2zM93 32l-9 13 1 30-6 6 9 23h6zM7 31l5 10-3 29-4 16z"/>
      <path fill="#fff6e7" opacity=".2" d="${flecks}"/>
      <path fill="${p[4]}" opacity=".32" d="M39.6 31H62l-1 70-21-.2z"/>
      <path fill="${url('satin')}" d="M39.7 29l19.8.1-.2 35.5.6 35.2-20-.1.4-39z"/>
      <path fill="${r[3]}" opacity=".18" d="M43 32l5-3-2 24-1 38-2-16zM57 32l3-1v68h-2l-2-32z"/>
      <path fill="${r[0]}" opacity=".33" d="M42 72l.3 27h-1.7zM53 37h1.1l-1.5 43z"/>
      <path fill="${p[4]}" opacity=".2" d="M6 95l32 2 19-.3 14 1 23-1.9 1 4H5z"/>
      <path fill="${p[4]}" d="M5 30h90v6.2l-41 .5L6 36z"/>
      <path fill="${p[3]}" d="M5 30h90v2H5z"/>
    </g>
    ${i === 1 ? `<g>
      <path d="M53 32Q54 40 69 46" stroke="#924738" stroke-width="1.25" fill="none"/>
      <g transform="rotate(12 69 45)">
        <path fill="${p[4]}" opacity=".23" d="M61.7 48l5-5.5h8l5.4 5.5v20H62z"/>
        <path fill="#fff2d5" d="M61 48l4.6-6h7.5l5.3 6-.4 18.5-17.4-.3z"/>
        <path fill="#e8d5aa" opacity=".51" d="M61 48l6.2 18-6.6.2zM78 48v18.5l-3-.1z"/>
        <path fill="#c33043" d="M69.5 62.6C67 59.8 62.6 58 62.7 54c.2-3.6 4.4-4.8 6.6-1.3 2.4-3.3 6.7-2.1 6.6 1.5-.1 3.5-4 6.4-6.4 8.4Z"/>
        <path fill="#ec7165" d="M64 55Q64 51 67 52l-1.7 1.6z"/>
        <circle cx="69" cy="45.6" r="1.35" fill="#784730" stroke="#dfb05c" stroke-width="1"/>
      </g>
    </g>` : ''}
    <g class="lid">
      <path fill="${url('hem')}" d="${lid}"/>
      <path fill="${url('print')}" opacity=".83" d="${lid}"/>
      <g clip-path="${url('edge')}">
        <path fill="#fff6e1" opacity=".19" d="${flecks}"/>
        <path fill="${p[0]}" opacity=".4" d="M1 18h98v1.9l-33 .3-37-.1-27 1z"/>
        <path fill="${p[4]}" opacity=".23" d="M1 34l9-2 42 .5 24 .1 23-1v4H2z"/>
        <path fill="${p[4]}" opacity=".32" d="M39 18h23l-1 17H39z"/>
        <path fill="${url('satin')}" d="M39.4 18h20.7l-.1 16.8-20.6-.4Z"/>
        <path fill="${r[4]}" opacity=".3" d="M38 18h22l-6 3-8 4-6-.4z"/>
      </g>
      <path fill="${url('fold')}" d="M51 17C42 18 38 23 30 31l7-1 1 5c3-7 7-10 14-15zM52 16c10 1 14 9 20 15l-7-1-.1 4c-4-6-8-11-15-14z"/>
      <path fill="${r[1]}" opacity=".71" d="M45 20q-7 3-13 10l5-1zM56 19l12 10-5-1z"/>
      <path fill="${url('loop')}" d="M50 17C42 7 34-1 28 3 21 7 22 17 29 19q9 3 21 0z"/>
      <path fill="${r[4]}" opacity=".86" d="M46 18c-8-5-16-7-18-4-2 4 7 6 18 4z"/>
      <path fill="${r[0]}" opacity=".5" d="M25 10C28 1 33 2 39 8c-6-4-9-4-14 2zM31 19l15-1q-8 4-15 1Z"/>
      <path fill="${url('loop')}" d="M51 16C59 1 66-2 72 4c7 6 6 14-2 16-6 2-12 0-19-1z"/>
      <path fill="${r[4]}" opacity=".82" d="M54 18c6-6 16-7 18-4 1 4-8 7-18 4z"/>
      <path fill="${r[0]}" opacity=".5" d="M57 10Q68-6 74 9C67 0 63 5 57 10zM56 18l14 1q-7 3-14-1z"/>
      <path fill="${url('knot')}" d="M45 16c0-4 9-5 11 0l-1 6q-5 2-10-.6Z"/>
      <path fill="${r[0]}" opacity=".4" d="M46 16q4-4 8-1l-6 1-1 4z"/>
    </g>
    </svg>`;
  };
})();
