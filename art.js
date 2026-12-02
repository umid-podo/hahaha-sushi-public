/* 스시! — 손그림 느낌의 SVG 아트 */
window.ART = (() => {
  'use strict';
  const K = '#3a2a1f';
  const ST = `stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;

  // ^ ^ w 얼굴 (기획서의 스시 캐릭터 얼굴)
  function cuteFace(cx, cy, s = 1) {
    const e = 4.6 * s;
    return `<g fill="none" stroke="${K}" stroke-width="${1.4 * s}" stroke-linecap="round" stroke-linejoin="round">
      <path d="M${cx - e - 1.8 * s} ${cy} l${1.8 * s} ${-2 * s} l${1.8 * s} ${2 * s}"/>
      <path d="M${cx + e - 1.8 * s} ${cy} l${1.8 * s} ${-2 * s} l${1.8 * s} ${2 * s}"/>
      <path d="M${cx - 3 * s} ${cy + 2.6 * s} q${1.5 * s} ${2.2 * s} ${3 * s} 0 q${1.5 * s} ${2.2 * s} ${3 * s} 0"/></g>`;
  }

  const rice = `<ellipse cx="20" cy="29" rx="16" ry="8" fill="#fffdf6" ${ST}/>
    <path d="M10 30 q2 -1 4 0 M24 33 q2 -1 4 0 M17 25 q2 -1 4 0" stroke="#e8dcc4" stroke-width="1" fill="none"/>`;
  const fish = (fill) => `<path d="M4 22 C5 13 30 10 37 17 C38 23 31 25.5 20 25.5 C10 25.5 4 25 4 22Z" fill="${fill}" ${ST}/>`;
  const stripes = `<path d="M12 14.2 l2.6 10.8 M19 12.6 l2.8 12.6 M26 12.6 l2.8 12.4" stroke="#fff3e6" stroke-width="1.7" fill="none"/>`;
  const crumbs = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#d8962c"/>`).join('');

  const ITEM = {
    // ── 스시 주사위
    egg: {
      svg: `${rice}<rect x="5" y="13" width="30" height="13" rx="5" fill="#ffd84d" ${ST}/>
        <path d="M9 17 h8" stroke="#fff6bf" stroke-width="1.6"/>
        <rect x="17" y="11.5" width="6" height="16" rx="1.2" fill="#2d3a2e"/>`,
      face: [20, 31.5],
    },
    salmon: { svg: `${rice}${fish('#ff8c5a')}${stripes}`, face: [20, 31.5] },
    shrimp: {
      svg: `${rice}<path d="M34 17 L40 11 L39.5 22 Z" fill="#e8453c" ${ST}/>${fish('#ff9e7a')}${stripes}`,
      face: [20, 31.5],
    },
    tuna: {
      svg: `${rice}${fish('#d8324a')}<path d="M10 17 q8 -4 18 -2" stroke="#f07d8c" stroke-width="1.6" fill="none"/>`,
      face: [20, 31.5],
    },
    // ── 타이거롤 스시 주사위
    cucumber: {
      svg: `<circle cx="20" cy="21" r="15" fill="#22302a" ${ST}/><circle cx="20" cy="21" r="12" fill="#fffdf6"/>
        <circle cx="20" cy="21" r="5" fill="#6cc04a" ${ST}/><circle cx="20" cy="21" r="2" fill="#c5e8a0"/>`,
      face: [20, 33],
    },
    california: {
      svg: `<circle cx="20" cy="21" r="15" fill="#fffdf6" ${ST}/>
        ${[[9, 14], [14, 9], [22, 7.5], [29, 11], [33, 18], [32, 27], [27, 33], [19, 35], [11, 31], [7, 23]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#ff8a3d"/>`).join('')}
        <circle cx="20" cy="21" r="9.5" fill="#22302a"/><circle cx="20" cy="21" r="8" fill="#fffdf6"/>
        <rect x="15" y="17" width="5" height="8" rx="1.5" fill="#ff8f8f"/><rect x="20.5" y="17" width="4.5" height="8" rx="1.5" fill="#7cb342"/>`,
      face: [20, 33],
    },
    tiger: {
      svg: `<circle cx="20" cy="21" r="15" fill="#ff8c3a" ${ST}/>
        <path d="M9 10 l5 5 M17 6.5 l2 6 M26 7 l-1 6 M33 13 l-5 4 M35 22 l-6 0 M31 31 l-5 -4 M9 32 l5 -4 M5 22 l6 0" stroke="#2b1d14" stroke-width="2" fill="none"/>
        <circle cx="20" cy="21" r="9" fill="#fffdf6" ${ST}/><circle cx="20" cy="21" r="4" fill="#ff9e7a" ${ST}/>`,
      face: [20, 33],
    },
    dragon: {
      svg: `<circle cx="20" cy="21" r="15" fill="#7cb342" ${ST}/>
        <path d="M8 13 q4 3 8 -1 q4 3 8 -1 q4 3 8 1 M6 22 q4 3 8 -1 M26 21 q4 3 8 0" stroke="#4e7d24" stroke-width="1.3" fill="none"/>
        <circle cx="20" cy="22" r="8.5" fill="#fffdf6" ${ST}/><circle cx="20" cy="22" r="3.6" fill="#ff8a65" ${ST}/>`,
      face: [20, 33],
    },
    // ── 튀김 주사위
    veggie: {
      svg: `<path d="M6 26 C3 16 14 9 22 12 C32 9 38 20 33 27 C30 34 10 34 6 26Z" fill="#f4c35a" ${ST}/>
        <path d="M12 15 l3 4 l-4 1 Z M27 14 l2 5 l-4 -1 Z" fill="#6cc04a"/>
        <rect x="21" y="22" width="6" height="3" rx="1" fill="#ff8a3d"/>${crumbs([[10, 24], [16, 28], [29, 25], [20, 17], [25, 30]])}`,
      face: [18, 23],
    },
    potato: {
      svg: `<circle cx="14" cy="23" r="10" fill="#f4c35a" stroke="#7b3f8c" stroke-width="2.2"/>
        <circle cx="27" cy="19" r="10" fill="#f6cd6b" stroke="#7b3f8c" stroke-width="2.2"/>
        <circle cx="27" cy="19" r="6" fill="#ffe08a"/>${crumbs([[10, 20], [15, 28], [31, 15], [24, 23]])}`,
      face: [26, 18],
    },
    ebiten: {
      svg: `<path d="M31 11 L38 3 L39 14 Z" fill="#e8453c" ${ST}/>
        <path d="M5 33 C7 17 24 8 34 10 C37 13 25 23 11 35 C8 37 5 36 5 33Z" fill="#f4c35a" ${ST}/>
        ${crumbs([[10, 29], [15, 24], [21, 18], [27, 14], [13, 31], [19, 25]])}`,
      face: [17, 25],
    },
    squid: {
      svg: `<circle cx="14" cy="22" r="10" fill="#f4c35a" ${ST}/><circle cx="14" cy="22" r="4.2" fill="#fffaf0" ${ST}/>
        <circle cx="28" cy="18" r="9" fill="#f6cd6b" ${ST}/><circle cx="28" cy="18" r="3.8" fill="#fffaf0" ${ST}/>
        ${crumbs([[8, 18], [19, 27], [32, 12], [33, 22], [10, 28]])}`,
      face: [20, 33],
    },
    // ── 후식 주사위
    matcha: {
      svg: `<path d="M10 22 L30 22 L27 36 L13 36Z" fill="#c98b5a" ${ST}/>
        <path d="M14 26 l12 6 M14 32 l10 -6" stroke="#a46b3e" stroke-width="1.2"/>
        <circle cx="20" cy="16" r="9.5" fill="#9ccc65" ${ST}/><path d="M15 12 q3 -3 6 -1" stroke="#c5e8a0" stroke-width="1.8" fill="none"/>`,
      face: [20, 17],
    },
    mochi: {
      svg: `<ellipse cx="20" cy="26" rx="15" ry="10.5" fill="#ffd6e0" ${ST}/>
        <ellipse cx="15" cy="21" rx="4" ry="2" fill="#fff0f4"/>
        ${[[12, 30], [27, 28], [22, 20], [30, 23]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.9" fill="#fff"/>`).join('')}`,
      face: [20, 27],
    },
    pudding: {
      svg: `<ellipse cx="20" cy="35" rx="16" ry="3.5" fill="#fff" ${ST}/>
        <path d="M9 34 L13 13 L27 13 L31 34Z" fill="#ffe082" ${ST}/>
        <path d="M13 13 L27 13 L26.2 19 Q20 22 13.8 19Z" fill="#8d5524" ${ST}/>
        <circle cx="20" cy="9.5" r="3" fill="#e8453c" ${ST}/>`,
      face: [20, 27],
    },
    dango: {
      svg: `<path d="M7 37 L34 4" stroke="#b07b4a" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="13" cy="30" r="6.3" fill="#a5d66f" ${ST}/><circle cx="20" cy="21.5" r="6.3" fill="#fffdf6" ${ST}/>
        <circle cx="27" cy="13" r="6.3" fill="#ffb3c7" ${ST}/>`,
      face: [20, 22],
    },
  };

  function item(id, size = 32, faced = false, extraClass = '') {
    const a = ITEM[id];
    if (!a) return '';
    return `<svg class="ico ${extraClass}" viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true">${a.svg}${faced ? cuteFace(a.face[0], a.face[1], 0.8) : ''}</svg>`;
  }

  // ── 손님 (동그란 머리 + 몸통)
  function custFace(mood) {
    const g = (s) => `<g fill="none" stroke="${K}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
    switch (mood) {
      case 'happy':
        return g(`<path d="M21 24 l3 -3 l3 3 M33 24 l3 -3 l3 3"/><path d="M25 29 q2.5 3 5 0 q2.5 3 5 0"/>`) +
          `<ellipse cx="19" cy="29" rx="2.6" ry="1.4" fill="#ffb3b3"/><ellipse cx="41" cy="29" rx="2.6" ry="1.4" fill="#ffb3b3"/>`;
      case 'eat':
        return g(`<path d="M21 23 l3 -2.5 l3 2.5 M33 23 l3 -2.5 l3 2.5"/>`) +
          `<ellipse cx="30" cy="31" rx="3.6" ry="3" fill="#7a2e2e" stroke="${K}" stroke-width="1.5"/>`;
      case 'angry': // 잘못된 음식이 나올 때 표정
        return g(`<path d="M19 17 L27 20.5 M41 17 L33 20.5"/><path d="M21 25 q3 2 6 0 M33 25 q3 2 6 0"/><path d="M25 33 q5 -4.5 10 0"/>`) +
          `<path d="M42 8 l3 3 m0 -3 l-3 3 M44 6 v2" stroke="#e8453c" stroke-width="1.8" stroke-linecap="round"/>`;
      case 'timeout': // 게이지가 다 닳았을 때 표정
        return `<path d="M19 21 h10 v2.5 q-5 3 -10 0Z M31 21 h10 v2.5 q-5 3 -10 0Z" fill="${K}"/>` +
          g(`<path d="M18 21 h24"/><path d="M25 32 h10"/>`);
      case 'worried':
        return g(`<path d="M21 18 L27 16.5 M39 18 L33 16.5"/><path d="M25 32 q2.5 -2 5 0 q2.5 2 5 0"/>`) +
          `<circle cx="24" cy="23" r="1.9" fill="${K}"/><circle cx="36" cy="23" r="1.9" fill="${K}"/>
           <path d="M45 15 q3 4 0 6 q-3 -2 0 -6Z" fill="#7ec8ff" stroke="${K}" stroke-width="1"/>`;
      default:
        return `<circle cx="24" cy="23" r="1.9" fill="${K}"/><circle cx="36" cy="23" r="1.9" fill="${K}"/>` +
          g(`<path d="M26 30 q4 3 8 0"/>`);
    }
  }
  function hair(style, color) {
    switch (style) {
      case 1: return `<path d="M13 19 C13 5 47 5 47 19 C40 14 20 14 13 19Z" fill="${color}" ${ST}/>`;
      case 2: return `<path d="M26 7 q-3 -6 -6 -4 M32 6 q1 -6 5 -5 M29 6 v-5" stroke="${K}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      case 3: return `<circle cx="30" cy="5" r="5" fill="${color}" ${ST}/>`;
      case 4: return `<path d="M14 15 Q30 -2 46 15 L46 11 Q30 0 14 11Z" fill="${color}" ${ST}/><rect x="40" y="10" width="11" height="4" rx="2" fill="${color}" ${ST}/>`;
      default: return '';
    }
  }
  function customer(mood, color = '#8ecae6', hairStyle = 0, hairColor = '#5b3a29') {
    return `<svg viewBox="0 0 60 72" class="cust-svg" aria-hidden="true">
      <path d="M11 72 C11 50 19 42 30 42 C41 42 49 50 49 72Z" fill="${color}" ${ST}/>
      <circle cx="30" cy="23" r="17" fill="#fffaf0" ${ST}/>
      ${hair(hairStyle, hairColor)}${custFace(mood)}</svg>`;
  }

  // ── 안내자
  function guide(expr = 'wave') {
    const arms = {
      wave: `<path d="M84 96 C96 86 102 70 104 56" fill="none" ${ST} stroke-width="3"/><circle cx="104" cy="53" r="5" fill="#fff" ${ST}/>`,
      cheer: `<path d="M84 96 C96 84 102 70 106 54" fill="none" ${ST} stroke-width="3"/><circle cx="106" cy="51" r="5" fill="#fff" ${ST}/>
              <path d="M36 96 C24 84 18 70 14 54" fill="none" ${ST} stroke-width="3"/><circle cx="14" cy="51" r="5" fill="#fff" ${ST}/>`,
      point: `<path d="M84 98 C96 96 108 96 116 95" fill="none" ${ST} stroke-width="3"/><path d="M114 91 l6 4 l-6 4" fill="none" ${ST}/>`,
      chin: `<path d="M82 104 C74 96 70 90 66 84" fill="none" ${ST} stroke-width="3"/><circle cx="65" cy="81" r="5" fill="#fff" ${ST}/>`,
      none: '',
    };
    const faces = {
      wave: `<path d="M47 46 l4 -5 l4 5 M65 46 l4 -5 l4 5" fill="none" ${ST} stroke-width="2.2"/><path d="M52 56 q4 5 8 0 q4 5 8 0" fill="none" ${ST} stroke-width="2.2"/>`,
      grin: `<path d="M44 38 L55 43 M76 38 L65 43" fill="none" ${ST} stroke-width="2.2"/><path d="M48 47 l4 -3 l4 3 M64 47 l4 -3 l4 3" fill="none" ${ST} stroke-width="2.2"/>
             <path d="M48 55 Q60 68 72 55 Q60 60 48 55Z" fill="#fff" ${ST} stroke-width="2"/>`,
      point: `<path d="M49 43 v6 M70 43 v6" ${ST} stroke-width="2.4"/><path d="M53 57 q7 6 14 0" fill="none" ${ST} stroke-width="2.2"/>`,
      smile: `<path d="M48 45 q4 -4 8 0 M64 45 q4 -4 8 0" fill="none" ${ST} stroke-width="2.2"/><path d="M50 55 q10 9 20 0" fill="none" ${ST} stroke-width="2.2"/>`,
      cool: `<rect x="40" y="39" width="18" height="9" rx="3" fill="${K}"/><rect x="62" y="39" width="18" height="9" rx="3" fill="${K}"/><path d="M58 42 h4" ${ST} stroke-width="2"/>
             <path d="M44 41 h6" stroke="#fff" stroke-width="1.5"/><path d="M53 58 q7 3 14 -2" fill="none" ${ST} stroke-width="2.2"/>`,
      think: `<path d="M46 41 L54 44 M74 41 L66 44" fill="none" ${ST} stroke-width="2"/><path d="M50 49 v4 M70 49 v4" ${ST} stroke-width="2.4"/>
              <path d="M56 61 q4 -3 8 0" fill="none" ${ST} stroke-width="2"/>
              <path d="M38 22 q-4 -8 2 -10 M44 16 q-1 -8 5 -8" fill="none" ${ST} stroke-width="1.8"/>`,
      star: `<path d="M51 38 l2 5 l5 1 l-4 3 l1 5 l-4 -3 l-4 3 l1 -5 l-4 -3 l5 -1Z M69 38 l2 5 l5 1 l-4 3 l1 5 l-4 -3 l-4 3 l1 -5 l-4 -3 l5 -1Z" fill="#ffd84d" ${ST} stroke-width="1.4"/>
             <path d="M50 58 Q60 70 70 58Z" fill="#7a2e2e" ${ST} stroke-width="2"/>`,
    };
    const armKey = { wave: 'wave', grin: 'cheer', point: 'point', smile: 'none', cool: 'none', think: 'chin', star: 'cheer' }[expr] || 'none';
    return `<svg viewBox="0 0 124 140" class="guide-svg" aria-hidden="true">
      <path d="M30 140 C28 102 40 84 60 84 C80 84 92 102 90 140Z" fill="#fff" ${ST} stroke-width="2.4"/>
      ${arms[armKey]}
      <circle cx="60" cy="48" r="32" fill="#fff" ${ST} stroke-width="2.4"/>
      ${faces[expr] || faces.wave}</svg>`;
  }

  return { item, customer, guide, cuteFace };
})();
