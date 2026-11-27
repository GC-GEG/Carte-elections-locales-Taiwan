// Tous les textes de la carte. Maquette : français seulement (es, it à ajouter).
const fr = {
  lang: 'fr',
  titre: 'En 2022, le KMT a remporté 14 des 22 villes et comtés de Taïwan',
  chapo: "Parti du maire ou du chef de comté élu lors des élections locales de 2022. Samedi 28 novembre, tous ces postes sont remis en jeu ; les courses les plus suivies se jouent à Taipei, New Taipei et Taichung.",
  cle: { kmt: 'KMT', pdp: 'PDP', tpp: 'TPP', ind: 'Indépendant', suivie: 'Course la plus suivie' },
  carte: "Carte de Taïwan : le KMT dirige 14 des 22 villes et comtés, le PDP 5 (dont Tainan et Kaohsiung), le TPP 1, des indépendants 2.",
  pays: ['Chine'],
  mers: [['Détroit', 'de Taïwan'], ['Océan', 'Pacifique'], ['Mer de Chine', 'méridionale']],
  villes: { kaohsiung: 'Kaohsiung', tainan: 'Tainan', hualien: 'Hualien', taitung: 'Taitung' },
  iles: { kinmen: 'Kinmen', matsu: 'Matsu', penghu: 'Penghu' },
  notes: {
    taipei: { titre: 'Taipei', duel: 'Chiang Wan-an (KMT) face à Puma Shen (PDP)', court: 'Chiang (KMT) – Shen (PDP)', texte: 'Le PDP ne dirige plus la capitale depuis près de trente ans' },
    newtaipei: { titre: 'New Taipei', duel: 'Lee Shu-chuan (KMT) face à Su Chiao-hui (PDP)', court: 'Lee (KMT) – Su (PDP)', texte: 'Jamais dirigée par le PDP depuis sa création en 2010' },
    taichung: { titre: 'Taichung', duel: 'Johnny Chiang (KMT) face à Ho Hsin-chun (PDP)', court: 'Chiang (KMT) – Ho (PDP)', texte: 'La maire sortante, Lu Shiow-yen, vise la présidentielle de 2028' }
  },
  echelle: '50 km',
  source: "Source : Commission électorale centrale de Taïwan · Carte : Le Grand Continent"
};
const TOUS = { fr };
export const T = TOUS[import.meta.env.VITE_LANGUE || 'fr'] || fr;
