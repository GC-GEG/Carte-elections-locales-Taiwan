<script>
  import D from './data.json';
  import G from './globe.json';
  import { T } from './textes.js';

  /* Projection : identique au script donnees/prep.mjs (Mercator, 1° de longitude = K unités) */
  const merc = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180 / Math.PI;
  const P = (lon, lat) => [(lon - D.LON0) * D.K, (merc(D.LAT0) - merc(lat)) * D.K];
  const boite = (lonO, lonE, latS, latN) => {
    const [x0, y1] = P(lonO, latS), [x1, y0] = P(lonE, latN);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  // cadre fixe : Taïwan, Penghu, Kinmen et Matsu dans la même vue
  const CADRE_LARGE = boite(117.9, 123.3, 21.8, 26.5);
  const CADRE_ETROIT = boite(118.15, 123.05, 21.75, 26.45);
  const KM = D.K / (111.32 * Math.cos((24 * Math.PI) / 180)); // unités carte par km vers 24° N

  const COUL = { kmt: '#6b6be4', pdp: '#76bc89', tpp: '#80ced4', ind: '#9d9d9d' };

  let cw = 0;
  $: etroit = cw > 0 && cw < 600;
  $: compact = cw > 0 && cw < 960; // encadrés courts : la mer à l'est du cadre ne laisse pas la place aux textes longs
  $: ratio = etroit ? 7 / 10 : 7 / 5;
  function cadrer(b, r) {
    let { x, y, w, h } = b;
    if (w / h < r) { const nw = h * r; x -= (nw - w) / 2; w = nw; }
    else { const nh = w / r; y -= (nh - h) / 2; h = nh; }
    return { x, y, w, h };
  }
  $: vb = cadrer(etroit ? CADRE_ETROIT : CADRE_LARGE, ratio);
  $: u = cw > 0 ? vb.w / cw : 1; // unités carte par pixel
  $: vbTxt = `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`;

  const VISEES = ['Taipei City', 'New Taipei City', 'Taichung City'].map((k) => D.C[k].d);

  /* Étiquettes */
  const PAYS = [{ t: T.pays[0], p: [117.35, 25.45], e: [118.95, 26.25] }];
  const MERS = [
    { t: T.mers[0], p: [118.75, 23.15], e: [118.85, 23.05] },
    { t: T.mers[1], p: [123.15, 22.75], e: [122.5, 22.2] },
    { t: T.mers[2], p: [118.6, 22.25], large: true }
  ];
  const VILLES = [
    { t: T.villes.kaohsiung, p: [120.3, 22.63], a: 'g' },
    { t: T.villes.tainan, p: [120.2, 23.0], a: 'g' },
    { t: T.villes.hualien, p: [121.6, 23.98], a: 'g' },
    { t: T.villes.taitung, p: [121.14, 22.76], a: 'g' }
  ];
  const ILES = [
    { t: T.iles.kinmen, p: [118.36, 24.44], a: 'b', ae: 'd' },
    { t: T.iles.matsu, p: [119.95, 26.16], a: 'd' },
    { t: T.iles.penghu, p: [119.58, 23.57], a: 'g' }
  ];
  const TAIPEI = P(121.52, 25.05), TAICHUNG = P(120.68, 24.15);

  /* Encadrés : position du texte (lon/lat, selon le format) et point visé */
  const NOTES = [
    { k: 'taipei', large: [122.2, 25.62, 'start'], moyen: [122.45, 25.95, 'start'], etroit: [122.95, 25.92, 'end'], cible: [121.58, 25.08] },
    { k: 'newtaipei', large: [122.2, 24.78, 'start'], moyen: [122.45, 24.65, 'start'], etroit: [122.95, 23.2, 'end'], cible: [121.68, 24.93] },
    { k: 'taichung', large: [120.0, 25.08, 'end'], etroit: [120.15, 25.1, 'end'], cible: [120.95, 24.22] }
  ];
  let boites = {};
  function mesure(node, opt) {
    let { k, cle } = opt, prec = '';
    const lire = () => {
      try {
        const b = node.getBBox(); if (!b.width) return;
        const s = [b.x, b.y, b.width, b.height].map((v) => v.toFixed(2)).join();
        if (s !== prec) { prec = s; boites = { ...boites, [k]: { x: b.x, y: b.y, w: b.width, h: b.height } }; }
      } catch (e) {}
    };
    requestAnimationFrame(lire); if (document.fonts) document.fonts.ready.then(lire);
    return { update(n) { if (n.cle !== cle) { cle = n.cle; requestAnimationFrame(lire); } } };
  }
  // filet coudé : part du milieu du bloc de texte, descend (ou monte) puis rejoint la cible à l'horizontale
  function filet(b, cible, u) {
    if (!b) return '';
    // cible à la hauteur du bloc : filet droit depuis le bord le plus proche
    if (cible[1] >= b.y - 2 * u && cible[1] <= b.y + b.h + 2 * u) {
      const bord = cible[0] < b.x ? b.x - 5 * u : b.x + b.w + 5 * u;
      return `${bord},${cible[1]} ${cible[0]},${cible[1]}`;
    }
    const mx = b.x + b.w / 2;
    const bas = cible[1] > b.y + b.h;
    const y0 = bas ? b.y + b.h + 4 * u : b.y - 4 * u;
    return `${mx},${y0} ${mx},${cible[1]} ${cible[0]},${cible[1]}`;
  }
  // décalage pour garder chaque encadré dans le cadre, à 14 px des bords, et sous le globe
  function decale(b, u, vb) {
    if (!b) return { dx: 0, dy: 0 };
    const m = 14 * u, droite = vb.x + vb.w - m, gauche = vb.x + m;
    let dx = 0, dy = 0;
    if (b.x + b.w > droite) dx = droite - (b.x + b.w);
    if (b.x + dx < gauche) dx = gauche - b.x;
    const gb = (etroit ? 70 : 86) + 22; // globe + marge, en px
    if (b.x + dx + b.w > vb.x + vb.w - gb * u && b.y < vb.y + gb * u) dy = vb.y + gb * u - b.y;
    return { dx, dy };
  }
  $: notes = NOTES.map((n) => {
    const [lon, lat, ancre] = etroit ? n.etroit : compact && n.moyen ? n.moyen : n.large;
    const [x, y] = P(lon, lat);
    const b = boites[n.k], d = decale(b, u, vb);
    const bd = b ? { x: b.x + d.dx, y: b.y + d.dy, w: b.w, h: b.h } : null;
    return { ...n, x, y, ancre, c: P(...n.cible), txt: T.notes[n.k], d, bd };
  });

  const etoile = (r) => {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; d += (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(3) + ',' + (Math.sin(a) * q).toFixed(3); }
    return d + 'Z';
  };
  const NS = 'non-scaling-stroke';
</script>

<main class="bloc">
  <header class="tete">
    <h1>{T.titre}</h1>
    <p class="chapo">{T.chapo}</p>
  </header>

  <ul class="cle" aria-label="Clé de lecture">
    {#each ['kmt', 'pdp', 'tpp', 'ind'] as p}
      <li><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><rect x="1.5" y="1.5" width="15" height="11" rx="2" fill={COUL[p]} /></svg>{T.cle[p]}</li>
    {/each}
    <li><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><rect x="1.5" y="1.5" width="15" height="11" rx="2" fill="none" stroke="#dd203c" stroke-width="1.6" /><rect x="1.5" y="1.5" width="15" height="11" rx="2" fill="none" stroke="#dd203c" stroke-opacity=".14" stroke-width="4.5" /></svg>{T.cle.suivie}</li>
  </ul>

  <div class="scene" bind:clientWidth={cw} style="aspect-ratio:{etroit ? '7 / 10' : '7 / 5'}">
    {#if cw > 0}
      <svg class="couche" viewBox={vbTxt} preserveAspectRatio="xMidYMid slice" role="img" aria-label={T.carte}>
        <defs>
          <filter id="rivage" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={(11 * u).toFixed(3)} /></filter>
        </defs>
        <!-- rivage estompé, terres blanches, zones urbaines -->
        <path d={D.terres + D.taiwan} fill="#b9d6d3" filter="url(#rivage)" />
        <path d={D.terres} fill="#fff" />
        <path d={D.urbain} fill="#e9e3dc" />
        <!-- comtés, par parti -->
        {#each Object.keys(COUL) as p}
          <path d={D.parti[p]} fill={COUL[p]} />
        {/each}
        <path d={D.urbain} fill="#fff" fill-opacity=".1" />
        <path d={D.interieur} fill="none" stroke="#fff" stroke-width=".9" vector-effect={NS} stroke-linejoin="round" />
        <path d={D.taiwan} fill="none" stroke="#5a5a8a" stroke-opacity=".25" stroke-width=".6" vector-effect={NS} />
        <!-- courses les plus suivies : liseré rouge doublé de deux halos -->
        {#each VISEES as d}
          <path {d} fill="none" stroke="#dd203c" stroke-opacity=".06" stroke-width="9" vector-effect={NS} stroke-linejoin="round" />
          <path {d} fill="none" stroke="#dd203c" stroke-opacity=".14" stroke-width="5" vector-effect={NS} stroke-linejoin="round" />
        {/each}
        {#each VISEES as d}
          <path {d} fill="none" stroke="#dd203c" stroke-width="1.5" vector-effect={NS} stroke-linejoin="round" />
        {/each}
      </svg>
      <div class="voile"></div>

      <svg class="couche textes" viewBox={vbTxt} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {#each PAYS as e}
          {@const xy = P(...(etroit ? e.e : e.p))}
          <text class="pays" x={xy[0]} y={xy[1]} font-size={(10.5 * u).toFixed(3)} letter-spacing={(2.4 * u).toFixed(3)} text-anchor="middle">{e.t.toUpperCase()}</text>
        {/each}
        {#each MERS as e}
          {#if !e.large || !etroit}
            {@const xy = P(...(etroit && e.e ? e.e : e.p))}
            <text class="mer" font-size={(12.5 * u).toFixed(3)} text-anchor="middle">
              {#each e.t as ligne, j}<tspan x={xy[0]} y={xy[1] + j * 15 * u}>{ligne}</tspan>{/each}
            </text>
          {/if}
        {/each}

        {#each [...VILLES, ...ILES] as e}
          {@const xy = P(...e.p)}
          {@const ile = ILES.includes(e)}
          {@const a = etroit && e.ae ? e.ae : e.a}
          <g transform="translate({xy[0].toFixed(2)} {xy[1].toFixed(2)})">
            {#if !ile}<circle r={2.4 * u} class="point" />{/if}
            <text class="ville" class:ile font-size={((ile ? 12 : 13) * u).toFixed(3)} stroke-width={(3.2 * u).toFixed(3)}
                  text-anchor={a === 'd' ? 'start' : a === 'g' ? 'end' : 'middle'}
                  x={(a === 'd' ? (ile ? 10 : 6) : a === 'g' ? (ile ? -12 : -6) : 0) * u} y={(a === 'b' ? 17 : 4.3) * u}>{e.t}</text>
          </g>
        {/each}
        <path transform="translate({TAIPEI[0].toFixed(2)} {TAIPEI[1].toFixed(2)})" d={etoile(5 * u)} class="point etoile" stroke-width={0.9 * u} />
        <circle cx={TAICHUNG[0]} cy={TAICHUNG[1]} r={2.4 * u} class="point" />

        <!-- encadrés -->
        {#each notes as n (n.k)}
          {@const pts = filet(n.bd, n.c, u)}
          <polyline class="filet fond" points={pts} /><polyline class="filet" points={pts} />
          <circle class="bout" cx={n.c[0]} cy={n.c[1]} r={2.3 * u} />
          <g transform="translate({n.d.dx.toFixed(3)} {n.d.dy.toFixed(3)})"><g use:mesure={{ k: n.k, cle: u + '' + etroit + compact }}>
            <text class="note-titre" text-anchor={n.ancre} x={n.x} y={n.y} font-size={(14 * u).toFixed(3)} stroke-width={(3.4 * u).toFixed(3)}>{n.txt.titre}</text>
            <text class="note-duel" text-anchor={n.ancre} x={n.x} y={n.y + 17 * u} font-size={(12.5 * u).toFixed(3)} stroke-width={(3.2 * u).toFixed(3)}>{compact ? n.txt.court : n.txt.duel}</text>
            {#if !compact}<text class="note-texte" text-anchor={n.ancre} x={n.x} y={n.y + 32 * u} font-size={(12 * u).toFixed(3)} stroke-width={(3.2 * u).toFixed(3)}>{n.txt.texte}</text>{/if}
          </g></g>
        {/each}
      </svg>

      <div class="globe" aria-hidden="true"><svg viewBox="-102 -102 204 204">
        <circle r="100" class="g-mer" /><path d={G.land} class="g-terre" /><path d={G.grille} class="g-grille" /><path d={G.cadre} class="g-cadre" />
      </svg></div>
      <div class="echelle" aria-hidden="true"><span>{T.echelle}</span><i style="width:{(50 * KM / u).toFixed(1)}px"></i></div>
    {/if}
  </div>

  <p class="source">{T.source}</p>
</main>

<style>
  .bloc{max-width:1040px;margin:0 auto;padding:6px var(--marge) 10px;display:flex;flex-direction:column;gap:14px}
  .tete{display:flex;flex-direction:column;gap:6px}
  h1{font-family:var(--titre);font-weight:700;font-size:clamp(21px,3.3vw,28px);line-height:1.16}
  .chapo{font-size:15px;line-height:1.4;color:var(--gris);max-width:70ch}
  .cle{list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12.5px;line-height:1.3;color:#3b3b40}
  .cle li{display:flex;align-items:center;gap:6px;white-space:nowrap}
  .cle svg{flex:none;display:block}

  .scene{position:relative;line-height:0;overflow:hidden;background:#e7f1f0}
  .voile{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 18px 10px #fff}
  .couche{position:absolute;inset:0;display:block;width:100%;height:100%}

  .textes text{font-family:var(--texte);fill:var(--encre)}
  text.pays{font-weight:500;fill:#2a2a2d}
  text.mer{font-style:italic;fill:#86aeab}
  text.ville{font-weight:400;paint-order:stroke;stroke:#fff;stroke-opacity:.85;stroke-linejoin:round}
  text.ville.ile{fill:#45454a}
  .point{fill:#141414}
  .etoile{stroke:#fff}
  .filet{fill:none;stroke:#141414;stroke-width:.8;vector-effect:non-scaling-stroke;stroke-linejoin:round}
  .filet.fond{stroke:#fff;stroke-opacity:.85;stroke-width:3}
  .bout{fill:#141414;stroke:#fff;stroke-width:1.2;vector-effect:non-scaling-stroke}
  .textes text.note-titre{font-family:var(--titre);font-weight:700;paint-order:stroke;stroke:#fff;stroke-opacity:.9;stroke-linejoin:round}
  text.note-duel{font-weight:600;fill:var(--rouge);paint-order:stroke;stroke:#fff;stroke-opacity:.9;stroke-linejoin:round}
  text.note-texte{font-weight:400;fill:#3b3b40;paint-order:stroke;stroke:#fff;stroke-opacity:.9;stroke-linejoin:round}

  .globe{position:absolute;top:12px;right:12px;width:86px;height:86px;border-radius:50%;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.22)}
  .globe svg{display:block;width:100%;height:100%}
  .g-mer{fill:#fff}
  .g-terre{fill:#d9d9d9}
  .g-grille{fill:none;stroke:#fff;stroke-width:1.1;stroke-opacity:.9}
  .g-cadre{fill:none;stroke:#dd203c;stroke-width:4.5;stroke-linejoin:miter}
  .echelle{position:absolute;left:12px;bottom:12px;display:flex;flex-direction:column;gap:3px;font-size:11.5px;line-height:1;color:#5a5a5e}
  .echelle i{display:block;height:1px;background:#5a5a5e}

  .source{font-size:12px;line-height:1.45;color:var(--gris);border-top:1px solid var(--filet);padding-top:10px}

  @media (max-width:600px){
    .bloc{gap:12px}
    .chapo{font-size:14px}
    .cle{gap:5px 14px;font-size:12px}
    .globe{width:70px;height:70px;top:10px;right:10px}
  }
</style>
