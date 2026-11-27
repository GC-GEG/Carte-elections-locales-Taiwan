// Tous les textes de la carte. Maquette : français seulement (es, it à ajouter).
const fr = {
  lang: 'fr',
  titre: 'En 2022, le KMT a remporté 14 des 22 villes et comtés de Taïwan',
  chapo: "Parti du maire ou du chef de comté élu lors des élections locales de 2022. Samedi 28 novembre, tous ces postes sont remis en jeu ; les courses les plus suivies se jouent à Taipei, New Taipei et Taichung.",
  cle: { kmt: 'KMT', pdp: 'PDP', tpp: 'TPP', ind: 'Indépendant', suivie: 'Course la plus suivie' },
  cleAria: 'Clé de lecture',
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
const es = {
  lang: 'es',
  titre: 'En 2022, el KMT ganó 14 de las 22 ciudades y condados de Taiwán',
  chapo: 'Partido del alcalde o jefe de condado elegido en las elecciones locales de 2022. El sábado 28 de noviembre se renuevan todos estos cargos; las contiendas más seguidas se juegan en Taipéi, Nuevo Taipéi y Taichung.',
  cle: { kmt: 'KMT', pdp: 'PDP', tpp: 'TPP', ind: 'Independiente', suivie: 'Contienda más seguida' },
  cleAria: 'Clave de lectura',
  carte: 'Mapa de Taiwán: el KMT gobierna 14 de las 22 ciudades y condados, el PDP 5 (entre ellos Tainan y Kaohsiung), el TPP 1 y los independientes 2.',
  pays: ['China'],
  mers: [['Estrecho', 'de Taiwán'], ['Océano', 'Pacífico'], ['Mar de China', 'Meridional']],
  villes: { kaohsiung: 'Kaohsiung', tainan: 'Tainan', hualien: 'Hualien', taitung: 'Taitung' },
  iles: { kinmen: 'Kinmen', matsu: 'Matsu', penghu: 'Penghu' },
  notes: {
    taipei: { titre: 'Taipéi', duel: 'Chiang Wan-an (KMT) frente a Puma Shen (PDP)', court: 'Chiang (KMT) – Shen (PDP)', texte: 'El PDP no gobierna la capital desde hace casi treinta años' },
    newtaipei: { titre: 'Nuevo Taipéi', duel: 'Lee Shu-chuan (KMT) frente a Su Chiao-hui (PDP)', court: 'Lee (KMT) – Su (PDP)', texte: 'Nunca gobernada por el PDP desde su creación en 2010' },
    taichung: { titre: 'Taichung', duel: 'Johnny Chiang (KMT) frente a Ho Hsin-chun (PDP)', court: 'Chiang (KMT) – Ho (PDP)', texte: 'La alcaldesa saliente, Lu Shiow-yen, aspira a la presidencia en 2028' }
  },
  echelle: '50 km',
  source: 'Fuente: Comisión Electoral Central de Taiwán · Mapa: El Grand Continent'
};
const it = {
  lang: 'it',
  titre: 'Nel 2022 il KMT ha conquistato 14 delle 22 città e contee di Taiwan',
  chapo: 'Partito del sindaco o del capo di contea eletto alle elezioni locali del 2022. Sabato 28 novembre tutte queste cariche tornano in palio; le sfide più seguite si giocano a Taipei, New Taipei e Taichung.',
  cle: { kmt: 'KMT', pdp: 'DPP', tpp: 'TPP', ind: 'Indipendente', suivie: 'Sfida più seguita' },
  cleAria: 'Legenda',
  carte: "Mappa di Taiwan: il KMT governa 14 delle 22 città e contee, il DPP 5 (tra cui Tainan e Kaohsiung), il TPP 1 e gli indipendenti 2.",
  pays: ['Cina'],
  mers: [['Stretto', 'di Taiwan'], ['Oceano', 'Pacifico'], ['Mar Cinese', 'Meridionale']],
  villes: { kaohsiung: 'Kaohsiung', tainan: 'Tainan', hualien: 'Hualien', taitung: 'Taitung' },
  iles: { kinmen: 'Kinmen', matsu: 'Matsu', penghu: 'Penghu' },
  notes: {
    taipei: { titre: 'Taipei', duel: 'Chiang Wan-an (KMT) contro Puma Shen (DPP)', court: 'Chiang (KMT) – Shen (DPP)', texte: "Il DPP non governa la capitale da quasi trent'anni" },
    newtaipei: { titre: 'New Taipei', duel: 'Lee Shu-chuan (KMT) contro Su Chiao-hui (DPP)', court: 'Lee (KMT) – Su (DPP)', texte: 'Mai governata dal DPP dalla sua creazione nel 2010' },
    taichung: { titre: 'Taichung', duel: 'Johnny Chiang (KMT) contro Ho Hsin-chun (DPP)', court: 'Chiang (KMT) – Ho (DPP)', texte: 'La sindaca uscente, Lu Shiow-yen, punta alla presidenza nel 2028' }
  },
  echelle: '50 km',
  source: 'Fonte: Commissione elettorale centrale di Taiwan · Mappa: Il Grand Continent'
};
const TOUS = { fr, es, it };
export const T = TOUS[import.meta.env.VITE_LANGUE || 'fr'] || fr;
