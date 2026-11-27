// Préparation des géométries : node donnees/prep.mjs <dossier Natural Earth>
// Projection Mercator, 1 degré de longitude = K unités carte, origine (LON0, LAT0).
import fs from 'fs';
import { geoMercator, geoPath, geoOrthographic, geoGraticule, geoBounds } from 'd3-geo';
import { feature, mesh, merge } from 'topojson-client';
import polylabel from 'polylabel';

const NE = process.argv[2];
const K = 100, LON0 = 116, LAT0 = 27.5;
const proj = geoMercator().scale((K * 180) / Math.PI).translate([0, 0]);
const [ox, oy] = proj([LON0, LAT0]);
proj.translate([-ox, -oy]);
const BOITE = [[116, 20], [125, 27.5]];
const [bx0, by0] = proj(BOITE[0] && [BOITE[0][0], BOITE[1][1]]);
const [bx1, by1] = proj([BOITE[1][0], BOITE[0][1]]);
proj.clipExtent([[bx0, by0], [bx1, by1]]);
const path = geoPath(proj).digits(2);

// --- comtés et villes (ministère de l'Intérieur, paquet taiwan-atlas)
const topo = JSON.parse(fs.readFileSync('node_modules/taiwan-atlas/counties-10t.json'));
const comtes = feature(topo, topo.objects.counties).features;
const PARTI = {
  '台北市': 'kmt', '新北市': 'kmt', '桃園市': 'kmt', '台中市': 'kmt', '台南市': 'pdp', '高雄市': 'pdp',
  '基隆市': 'kmt', '新竹市': 'tpp', '嘉義市': 'kmt', '宜蘭縣': 'kmt', '新竹縣': 'kmt', '苗栗縣': 'ind',
  '彰化縣': 'kmt', '南投縣': 'kmt', '雲林縣': 'kmt', '嘉義縣': 'pdp', '屏東縣': 'pdp', '台東縣': 'kmt',
  '花蓮縣': 'kmt', '澎湖縣': 'pdp', '金門縣': 'ind', '連江縣': 'kmt'
};
const parti = { kmt: '', pdp: '', tpp: '', ind: '' };
const C = {};
for (const f of comtes) {
  const nom = f.properties.COUNTYNAME, p = PARTI[nom];
  if (!p) throw new Error('parti manquant ' + nom);
  const d = path(f);
  parti[p] += d;
  // point d'étiquette : polylabel sur le plus grand polygone, en unités carte
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  let best = null, aire = -1;
  for (const pg of polys) {
    const proj_ = pg.map((r) => r.map((c) => proj(c)));
    let a = 0; const r = proj_[0];
    for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
    if (Math.abs(a) > aire) { aire = Math.abs(a); best = proj_; }
  }
  const vise = ['Taipei City', 'New Taipei City', 'Taichung City'].includes(f.properties.COUNTYENG);
  C[f.properties.COUNTYENG] = { nom, parti: p, d: vise ? d : undefined, lab: polylabel(best, 0.01).map((v) => +v.toFixed(2)) };
}
const interieur = path(mesh(topo, topo.objects.counties, (a, b) => a !== b));
const taiwan = path(merge(topo, topo.objects.counties.geometries));

// --- terres voisines (Natural Earth 10 m) : on retire Taïwan, dessinée par les comtés
const land = JSON.parse(fs.readFileSync(NE + '/ne_10m_land.geojson'));
const iles = JSON.parse(fs.readFileSync(NE + '/ne_10m_minor_islands.geojson'));
const dansBoite = (f) => { const [[a, b], [c, d]] = geoBounds(f); return c > 116 && a < 125 && d > 20 && b < 27.5; };
let terres = '';
for (const f of [...land.features, ...iles.features]) {
  if (!dansBoite(f)) continue;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const pg of polys) {
    const g = { type: 'Polygon', coordinates: pg };
    const [[a, b], [c, d]] = geoBounds(g);
    if (c < 116 || a > 125 || d < 20 || b > 27.5) continue;
    // polygones de Taïwan, Penghu, Kinmen, Matsu : déjà couverts par les comtés
    const mx = (a + c) / 2, my = (b + d) / 2;
    if (mx > 119.2 && mx < 122.2 && my > 21.8 && my < 25.45) continue;
    if (mx > 118.1 && mx < 118.55 && my > 24.35 && my < 24.55) continue;
    if (mx > 119.85 && mx < 120.55 && my > 25.9 && my < 26.42) continue;
    terres += path(g) || '';
  }
}
const urb = JSON.parse(fs.readFileSync(NE + '/ne_10m_urban_areas.geojson'));
const urbain = urb.features.filter(dansBoite).map((f) => path(f) || '').join('');

// --- globe de situation, rayon 100
const monde = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-110m.json'));
const og = geoOrthographic().rotate([-120, -23]).scale(100).translate([0, 0]).clipAngle(90).precision(0.4);
const gp = geoPath(og).digits(1);
const cadre = { type: 'Polygon', coordinates: [[[117.6, 21.3], [117.6, 26.8], [123.4, 26.8], [123.4, 21.3], [117.6, 21.3]]].map((r) => r.slice().reverse()) };
const globe = { land: gp(feature(monde, monde.objects.land)), grille: gp(geoGraticule().step([15, 15])()), cadre: gp(cadre) };

const out = { K, LON0, LAT0, parti, C, interieur, taiwan, terres, urbain };
fs.writeFileSync('src/data.json', JSON.stringify(out));
fs.writeFileSync('src/globe.json', JSON.stringify(globe));
console.log('data', JSON.stringify(out).length, 'terres', terres.length, 'urbain', urbain.length, 'globe', JSON.stringify(globe).length);
console.log(Object.entries(C).map(([k, v]) => k + ':' + v.parti).join(' '));
