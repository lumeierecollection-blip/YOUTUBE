// What each shot of storyboard.json draws, keyed by shot id. filmrender/film.js reads this.
// Times inside a shot are fractions of its length: [from, to, start, end] is a value that moves between start and end.
// Camera keys are [longitude, latitude, zoom, pitch, bearing].
// Where this differs from the storyboard, because no source gives the data the storyboard asked for:
//   c3h.1 points are spread evenly inside the polygon (a symbol, not a population map);
//   c7e.1 tints the new west and north as one area, with no per-region share;
//   c7g.1 shows the old German border on today's ground, with no election results;
//   o3.1 has no Austrian 1897 border; rail lines and labour lines are straight schematic lines and say so.
(() => {
const WRO = [17.0322, 51.1098], LWO = [24.0316, 49.8419], WAW = [21.0122, 52.2297], SZC = [14.5528, 53.4285], VIL = [25.28, 54.69], GRO = [23.83, 53.68];
const KRA = [19.94, 50.06], POZ = [16.93, 52.41], OPO = [17.93, 50.67], GDA = [18.65, 54.35], KON = [20.51, 54.71], KAT = [31.79, 54.77];
const MOS = [37.62, 55.75], WAS = [-77.04, 38.9], LON = [-0.13, 51.51], TEH = [51.39, 35.69];

const k = (p, z, pitch = 25, bearing = 0) => [p[0], p[1], z, pitch, bearing];
const PL = [20.2, 51.7], MID = [20.5, 50.9];
const POLAND = k(PL, 5.5, 18), BOTH = k(MID, 6.1, 30), EAST = k([24.6, 52], 5.9, 35, 8), WEST = k([16.3, 52.4], 6.1, 35, -8);

const map = (cam, o = {}) => ({ t: 'map', cam, ...o });
const photo = (img, o = {}) => ({ t: 'photo', img, ...o });
const framed = (img, o = {}) => ({ t: 'photo', img, framed: true, ...o });
const doc = (asset, find, o = {}) => ({ t: 'doc', asset, find, ...o });
const page = (img, views, marks, o = {}) => ({ t: 'page', img, views, marks, ...o });
const card = (img, num, title) => ({ t: 'card', img, num, title });
const diag = (kind, o = {}) => ({ t: 'diagram', kind, ...o });
const chart = (kind, o = {}) => ({ t: 'chart', kind, ...o });
const town = (at, text) => ({ at, text });
const area = (at, text) => ({ at, text, area: true });
const line = (pts, o = {}) => ({ pts, color: '#fbf3df', w: 6, draw: [0, 0.8], ...o });
const rise = [0, 1, 0, 0.4];

window.SHOTS = {
'o1.1': photo('fredro-front', { caption: 'Wrocław, Poland' }),
'o1.2': photo('fredro-quill'),
'o2.1': photo('fredro-plinth'),
'o2.2': map([k(WRO, 13.6, 55, -20), k([18.6, 50.7], 7.2, 45, 0)], { glow: [WRO], labels: [town(WRO, 'Wrocław')] }),
'o3.1': map([k(WRO, 7.4, 55, 100), k(LWO, 7.4, 55, 100)], { labels: [town(WRO, 'Wrocław'), town(LWO, 'Lwów')], head: 'LWÓW, AUSTRIAN EMPIRE, 1897' }),
'o3.2': map([k([21, 50.3], 6.6, 45, 40), k([20.6, 50.5], 6.4, 30, -10)], { routes: [line([LWO, WRO], { draw: [0, 0.75] })], counter: { to: 516, unit: ' km', by: [0, 0.75] }, labels: [town(WRO, 'Wrocław'), town(LWO, 'Lwów')] }),
'o3.3': photo('lviv-roofs', { caption: 'Lviv, Ukraine' }),
'o4.1': map(BOTH, { layers: { old: 1 }, labels: [town(WRO, 'Breslau'), town(LWO, 'Lwów')], head: 'POLAND 1938' }),
'o4.2': map(BOTH, { slide: [0.05, 0.75], labels: [town(WRO, 'Wrocław'), town(LWO, 'Lwów')], head: [[0, 'POLAND 1938'], [0.6, 'POLAND 1945']] }),
'o5.1': map([k(MID, 5.7, 20), k([21.5, 51], 5.9, 40)], { layers: { old: 1, newSolid: 1, lost: [0, 0.6, 0.05, 0.55] }, head: '179,000 km² lost' }),
'o5.2': map([k([21.5, 51], 5.9, 40), k([18, 52], 5.9, 40, -6)], { layers: { old: 1, newSolid: 1, lost: 0.6, gained: [0, 0.6, 0.05, 0.6] }, head: '103,000 km² gained' }),
'o6.1': map(k([20, 51.8], 5.5, 0), { layers: { old: 1, newSolid: 1 }, cross: ['old', 'new'], head: '232 km' }),
'o7.1': photo('tehran-portico', { caption: 'Tehran, November 1943' }),
'o7.2': diag('matches', { push: true }),
'o8.1': photo('potsdam-table', { caption: 'Potsdam, July 1945' }),
'o8.2': page('bohlen-map', [[0.5, 0.82, 2.0], [0.55, 0.45, 2.2]], []),
'o8.3': framed('refugee-cart', { caption: 'German refugees, 1945' }),

'c1a.1': card('lviv-roofs', '1', 'The Half He Already Had'),
'c1a.2': map([k([22, 52], 5.4, 30, -12), k([22, 52], 5.4, 30, 10)], { layers: { old: 1 }, head: 'POLAND 1938 · 386,000 km²' }),
'c1a.3': map([k([22.5, 52], 5.2, 30, 0), k([26, 52.5], 5.2, 38, 14)], { layers: { old: 1, today: rise }, labels: [area([30.5, 49.6], 'UKRAINE'), area([27.8, 53.6], 'BELARUS'), area([23.9, 55.4], 'LITHUANIA')], head: 'today’s borders' }),
'c1b.1': photo('lwow-prewar', { caption: 'Lwów, 1930s' }),
'c1b.2': chart('tiles', { total: 312, groups: [[198, '#fbf3df', 'Polish'], [75, '#c98a3a', 'Jewish'], [35, '#3f8f86', 'Ukrainian'], [4, '#7d8790', 'other']], head: '1931 census: 312,231 people', over: k(LWO, 12.4, 0), appear: [0.05, 0.75] }),
'c1b.3': map([k(LWO, 11.6, 45), k(LWO, 8.6, 45, 20)], { labels: [town(LWO, 'Lwów')] }),
'c1c.1': photo('pact-signing', { caption: 'Moscow, 23 August 1939' }),
'c1c.2': page('pact-secret', [[0.5, 0.42, 1.0], [0.25, 0.7, 2.0]], [[0.028, 0.615, 0.462, 0.79]], { caption: 'Secret additional protocol' }),
'c1d.1': map(k([18.6, 51.8], 5.8, 45, 70), { layers: { old: 1 }, routes: [line([[13.6, 52.5], [19.4, 52.1]], { color: '#2b2f33', w: 26, arrow: true }), line([[20.6, 55.3], [20.9, 52.9]], { color: '#2b2f33', w: 26, arrow: true }), line([[18.9, 48.6], [20.2, 50.4]], { color: '#2b2f33', w: 26, arrow: true })], head: '1 SEPTEMBER 1939' }),
'c1d.2': map([k([20.5, 51.8], 5.6, 40, 40), k([23, 51.8], 5.6, 45, -70)], { layers: { old: 1 }, routes: [line([[30, 54], [23.6, 53.1]], { color: '#8e3b2c', w: 26, arrow: true }), line([[30, 50], [24.2, 50.6]], { color: '#8e3b2c', w: 26, arrow: true })], head: '17 SEPTEMBER 1939' }),
'c1d.3': map(k([20.5, 51.8], 5.5, 0), { layers: { old: 1 }, routes: [line([[22.8, 54.4], [21.0, 52.6], [21.9, 51.4], [23.2, 50.6], [22.7, 49.2]], { color: '#1d1f22', w: 9 })], head: '6 OCTOBER 1939' }),
'c1e.1': photo('warsaw-ruins', { caption: 'Warsaw, 1945' }),
'c1e.2': chart('rows', { head: '6 million dead · 1 in 5', mark: [0.1, 0.5], half: [0.55, 0.9] }),
'c1e.3': chart('rows', { head: 'about 3 million Jews', only: true, half: [0, 0] }),
'c1f.1': map([k([19, 52], 5.2, 50, 80), k([29, 54], 5.2, 50, 80)], { layers: { old: 1 }, routes: [line([[20.6, 52.4], [31, 54.6]], { color: '#2b2f33', w: 30, arrow: true, draw: [0, 0.95] })], head: 'JUNE 1941' }),
'c1f.2': photo('churchill-stalin', { caption: 'Tehran, 1943' }),
'c1g.1': photo('churchill-portrait'),
'c1g.2': map([k([24.5, 52], 5.9, 30), k([25.2, 52], 6.1, 30)], { layers: { old: 0.5, lost: 0.6, curzon: 0.7 } }),
'c1h.1': map([k([28, 54], 5.2, 30), k(KAT, 10.5, 55, 25)], { labels: [town(KAT, 'Katyn')], head: 'KATYN' }),
'c1h.2': map(k(KAT, 11.6, 55, 25), { head: 'the killings: 1940' }),
'c1h.3': framed('katyn-air', { caption: 'Katyn, 30 April 1943' }),
'c1i.1': map(k([18.5, 53], 3.8, 0), { routes: [line([LON, MOS], { snap: [0.3, 0.8], draw: [0, 0.2] })], labels: [town(LON, 'London'), town(MOS, 'Moscow')], head: 'April 1943' }),
'c1i.2': diag('seats', { head: 'Political meeting, 1 December 1943' }),

'c2a.1': card('tehran-portico', '2', 'Three Matches'),
'c2a.2': map([k([30, 44], 2.6, 0), k(TEH, 9.6, 62, 10)], { routes: [line([MOS, TEH], { draw: [0, 0.4] }), line([LON, TEH], { draw: [0, 0.4] }), line([WAS, TEH], { draw: [0, 0.4] })], labels: [town(TEH, 'Tehran')] }),
'c2b.1': doc('tehran-minutes', 'Oder'),
'c2b.2': map([k([17.8, 50.2], 7.4, 55, -30), k([14.6, 53.4], 7.4, 55, 0)], { layers: { oderRiver: 1, old: 0.8 }, head: 'ODER' }),
'c2c.1': diag('cutout', { img: 'churchill-portrait' }),
'c2d.1': diag('matches', { drop: [0.05, 0.85] }),
'c2d.2': diag('matches', { outlines: true, names: ['SOVIET UNION', 'POLAND', 'GERMANY'] }),
'c2e.1': diag('boots'),
'c2e.2': diag('matches', { shove: [0, 0.9], names: ['SOVIET UNION', 'POLAND', 'GERMANY'], outlines: true }),
'c2f.1': diag('matches', { shoved: true, dissolve: [0.1, 0.9], over: k([19.5, 52], 5.4, 0) }),
'c2f.2': map([k([19.5, 52], 5.4, 0), k([19.5, 52], 6.6, 35)], { dark: 0.7, towns: [0, 1, 0, 0.8] }),
'c2g.1': photo('roosevelt-stalin', { caption: '1 December 1943' }),
'c2g.2': doc('roosevelt-minutes', 'six to seven million Americans of Polish extraction'),
'c2g.3': doc('roosevelt-minutes', 'he did not wish to lose their vote', { dim: true }),
'c2h.1': map(POLAND, { layers: { old: 0.8, newDash: [0, 0.9, 0, 0.3] }, fade: { newDash: [0.55, 1, 0.9, 0.18] } }),
'c2i.1': page('bohlen-map', [[0.5, 0.5, 0.92], [0.5, 0.5, 0.96]], [], { caption: 'Poland: Eastern Frontier' }),
'c2i.2': page('bohlen-map', [[0.5, 0.42, 2.2], [0.58, 0.75, 2.4]], [], { caption: 'Marks in red pencil: Stalin' }),
'c2j.1': map([k([20.6, 53.6], 7.4, 40, 0), k(KON, 8.6, 45, 0)], { marks: [KON], labels: [town(KON, 'Königsberg')], head: 'KÖNIGSBERG' }),
'c2j.2': map([k([21, 53], 7, 30), k([23, 52], 5.6, 25)], { layers: { old: 1 }, head: '1938 BORDER' }),
'c2j.3': map(k([24.5, 52], 5.7, 25), { layers: { old: 1, curzon: rise }, head: 'CURZON LINE (approximately)' }),
'c2j.4': map([k([23.7, 52.6], 7.4, 45), k([23.9, 50.8], 7.4, 45)], { layers: { bug: 1, curzon: 1 }, head: 'RIVER BUG' }),
'c2k.1': map([k([23.8, 50.8], 7.6, 45), k([23.6, 49.9], 8.4, 45)], { layers: { curzon: 1 }, glow: [LWO], labels: [town(LWO, 'Lwów')] }),
'c2k.2': doc('bohlen-note', 'predominantly Polish'),
'c2k.3': map([k(LWO, 10, 30), k(LWO, 8.8, 30)], { layers: { curzon: 1 }, ring: { at: LWO, by: [0.1, 0.7] }, labels: [town(LWO, 'Lwów')], head: 'around it: mostly Ukrainian' }),
'c2k.4': map([k([23.7, 49.9], 8.6, 35), k([23.7, 49.9], 8.9, 35)], { layers: { curzon: 1, curzonSolid: [0, 1, 0.1, 0.6] }, labels: [town(LWO, 'Lwów')] }),
'c2l.1': photo('churchill-portrait-2'),
'c2l.2': doc('tehran-political', 'through with them'),

'c3a.1': card('yalta', '3', 'The Goose'),
'c3a.2': photo('yalta', { caption: 'Yalta, February 1945' }),
'c3a.3': map([k([28, 51], 5.8, 45, -20), k([22, 51.4], 5.8, 45, -20)], { layers: { old: 0.7 }, routes: [line([[27.5, 55], [26.5, 52], [27, 49]], { color: '#8e3b2c', w: 12, draw: [0, 0.001], sweep: [-5.9, 0.1, 0.95] })], glow: [LWO], labels: [town(LWO, 'Lwów'), town(WAW, 'Warsaw')], head: 'summer 1944' }),
'c3b.1': map(k([23.8, 50], 7.4, 25), { layers: { curzon: 1, lost: 0.35 }, routes: [line([[23.75, 50.4], [24.4, 50.3], [24.55, 49.7], [24.0, 49.5], [23.5, 49.55]], { dash: true, draw: [0.2, 0.8] })], glow: [LWO], labels: [town(LWO, 'Lwów')] }),
'c3c.1': photo('stalin-1943'),
'c3c.2': doc('yalta-minutes-1', 'Who will save face'),
'c3d.1': map([k([23.5, 50.6], 6.2, 25), k([23.9, 50.3], 10.4, 25)], { back: true, layers: { curzon: 1 }, routes: [line([[23.95, 50.3], [24.05, 50.3]], { color: '#c98a3a', w: 10, draw: [0.3, 0.55] })], labels: [town(LWO, 'Lwów')], head: '5 to 8 km' }),
'c3e.1': photo('molotov', { caption: 'Vyacheslav Molotov, photographed at Potsdam, July 1945' }),
'c3e.2': map([k([14.6, 53.6], 7.2, 45), k([14.8, 52.2], 7.2, 45)], { layers: { odr: 1 }, head: 'ODER' }),
'c3e.3': map([k([14.8, 52.2], 7.2, 45), k([15.0, 50.9], 7.8, 45)], { layers: { odr: 1, nei: 1 }, head: 'NEISSE' }),
'c3f.1': doc('yalta-minutes-2', 'the Polish goose'),
'c3f.2': map(k([19, 52.4], 5.6, 25), { layers: { old: 0.8, gained: [0, 0.55, 0.1, 0.9], newSolid: [0, 1, 0.1, 0.5] }, labels: [{ at: [16, 53.9], text: 'POMERANIA', area: true, from: 0.25 }, { at: [17.0, 51.0], text: 'SILESIA', area: true, from: 0.5 }, { at: [20.6, 53.9], text: 'EAST PRUSSIA', area: true, from: 0.75 }] }),
'c3g.1': framed('yalta-joke', { caption: 'Yalta, February 1945' }),
'c3g.2': doc('yalta-minutes-3', 'Personally I am not shocked', { dim: true, still: true }),
'c3h.1': map(k([18.4, 52.6], 5.9, 20), { layers: { gained: 0.25 }, dots: { set: 'west', on: [0.1, 0.8] }, head: 'about 6,000,000 · one point = 10,000' }),
'c3h.2': map(k([17, 52.4], 5.9, 20), { layers: { odr: 1, nei: 1 }, dots: { set: 'west', move: [0.15, 1, 0.55] } }),
'c3i.1': doc('yalta-communique', 'substantial accessions of territory'),
'c3i.2': map(k([17.6, 52.2], 5.8, 20), { layers: { curzon: 0.4, odr: 1, nei: [0, 1, 0.2, 0.5], newDash: [0, 1, 0.1, 0.4], old: 0.5 } }),

'c4a.1': card('potsdam-table', '4', 'On Paper'),
'c4a.2': photo('potsdam-chairs', { caption: 'Potsdam, July 1945' }),
'c4a.3': map(k([18, 52.4], 5.8, 0), { layers: { old: 0.8, gained: [0, 0.6, 0.1, 0.9] } }),
'c4b.1': doc('potsdam-minutes', 'on paper'),
'c4b.2': map(k([18, 52.6], 5.9, 20), { layers: { gained: 0.45 }, dots: { set: 'west', off: [0.2, 0.6] }, head: '“no German population”' }),
'c4c.1': photo('truman', { caption: 'Potsdam, 16 July 1945' }),
'c4c.2': map(k([18, 52.6], 5.9, 20), { layers: { gained: 0.45 } }),
'c4d.1': map(k([18, 52.6], 5.9, 20), { layers: { gained: 0.45 }, dots: { set: 'west', on: [0.05, 0.9], part: 0.42 }, head: '2,500,000 (Churchill)' }),
'c4d.2': photo('stettin-1945', { caption: 'Stettin, 1945' }),
'c4d.3': chart('blocks', { a: 500, b: 8, head: '500,000 to 8,000 (Stalin’s figures)', over: k(SZC, 11.6, 0) }),
'c4e.1': map(k([18, 52.6], 5.9, 20), { layers: { gained: 0.45 }, head: 'STALIN: 0 · CHURCHILL: 2,500,000' }),
'c4e.2': map(k([18, 52.6], 5.9, 20), { layers: { gained: 0.45 }, dots: { set: 'west', on: [0.05, 0.85], part: 0.75 }, head: 'about 4,500,000 (later estimates)' }),
'c4f.1': map([k([14.62, 53.25], 9.4, 60, 0), k([14.6, 53.4], 9.9, 62, 0)], { layers: { oderRiver: 1 }, labels: [town(SZC, 'Stettin')], head: 'STETTIN' }),
'c4f.2': map(k([14.5, 53.45], 9.6, 25), { layers: { oderRiver: 1, odr: [0, 1, 0.55, 0.85] }, towns: [0, 1, 0.05, 0.5], glow: [SZC], labels: [town(SZC, 'Szczecin')], head: 'SZCZECIN' }),
'c4g.1': doc('potsdam-protocol', 'under the administration of the Polish State'),
'c4g.2': map(k([17, 52.3], 5.9, 25), { layers: { odr: [0, 0.001], newDash: rise, nei: [0, 0.001] }, routes: [line([[14.25, 53.92], [14.62, 53.35], [14.15, 52.85], [14.75, 52.07], [15.0, 51.15], [14.82, 50.87]], { dash: true, draw: [0, 0.7] })] }),
'c4h.1': doc('potsdam-transfer', 'orderly and humane'),

'c5a.1': card('expulsion-train', '5', 'Two Kinds of Train'),
'c5a.2': photo('nazi-expulsion', { caption: 'Żywiec county, autumn 1940' }),
'c5a.3': map(k([15.5, 51.8], 5.6, 25), { layers: { old: 1 }, flows: { from: [[19.0, 50.3], [19.45, 51.77], [18.6, 53.0], [16.93, 52.41], [19.9, 50.1]], to: [[13.4, 52.5], [12.37, 51.34], [10.0, 53.55], [11.6, 50.9]], by: [0, 0.9] }, head: 'FORCED LABOUR (schematic)' }),
'c5a.4': photo('warsaw-ruins-2', { caption: 'Warsaw, 1945' }),
'c5b.1': map(k([17, 52.4], 5.9, 0), { layers: { gained: 0.45 }, dots: { set: 'west', move: [0.4, 1.6, 0.5] }, head: '“orderly and humane”' }),
'c5b.2': map([k([16, 52], 6.2, 30), k([14.8, 51.9], 7.4, 40)], { layers: { odr: 1, nei: 1 }, dots: { set: 'west', move: [0, 1, 0.55] }, head: '700,000 to 800,000 before Potsdam ended' }),
'c5c.1': framed('refugees-danzig', { caption: 'German refugees near Danzig, February 1945 · 3,155,000 expelled by 1950' }),
'c5d.1': chart('bars', { bars: [], head: 'How many died?' }),
'c5d.2': chart('bars', { bars: [['West German commission, 1950s', 2000000, [0.1, 0.7]]], head: 'How many died?' }),
'c5d.3': chart('bars', { bars: [['West German commission, 1950s', 2000000, [0, 0]], ['German Federal Archives, 1974', 400000, [0.1, 0.6]]], head: 'How many died?' }),
'c5e.1': photo('lwow-station', { caption: 'Lviv main station, today' }),
'c5e.2': map([k([24.4, 52], 5.9, 45, -15), k([23.4, 52], 5.9, 45, -15)], { routes: [line([LWO, KRA], { w: 5 }), line([VIL, WAW], { w: 5 }), line([GRO, WAW], { w: 5 })], labels: [town(LWO, 'Lwów'), town(VIL, 'Wilno'), town(GRO, 'Grodno')], head: '1945 and 1946 (schematic lines)' }),
'c5e.3': map([k([22, 52], 5.8, 40), k([17.5, 52.4], 5.8, 40)], { layers: { newSolid: 1 }, flows: { from: [LWO, VIL, GRO], to: [WRO, OPO, SZC, GDA, [15.5, 51.9], [20.5, 53.8]], by: [0, 0.9] }, head: '1,167,000 people' }),
'c5f.1': map([k([22.6, 50.2], 7.4, 50, -75), k([19.6, 50.6], 7.4, 50, -75)], { routes: [line([LWO, KRA, OPO, WRO], { w: 4 })], spell: { word: 'repatriacja', pts: [LWO, KRA, OPO, WRO], by: [0.1, 0.75] }, labels: [town(LWO, 'Lwów')] }),
'c5f.2': map([k([22.6, 50.2], 8, 60, -75), k([23.4, 49.95], 8, 60, 100)], { routes: [line([LWO, KRA], { w: 4, draw: [0, 0] })], glow: [LWO], fadeGlow: [0.4, 1], labels: [town(LWO, 'Lwów')] }),
'c5g.1': map([k([22.5, 50.6], 6.2, 40, -75), k([24, 50.6], 6.2, 40, 90)], { layers: { newSolid: 1 }, flows: { from: [[22.8, 50.0], [22.4, 49.6], [23.2, 51.1], [22.0, 50.0]], to: [[26.5, 49.8], [28.5, 50.3], [25.3, 50.7], [27.0, 48.9]], by: [0, 0.9], color: '#c98a3a' }, head: 'about 480,000' }),
'c5h.1': framed('lwow-1944', { caption: 'Lwów, 1944' }),
'c5h.2': map(k([21.5, 50.4], 6.2, 35), { routes: [line([LWO, KRA, OPO, WRO, [14.0, 51.3]], { w: 4, draw: [0, 0] })], mover: { pts: [LWO, KRA, OPO, WRO, [14.0, 51.3]], by: [0, 1] }, labels: [town(LWO, 'Lwów')], head: '30 NOVEMBER 1946' }),
'c5i.1': photo('lwow-roofless-synagogue', { caption: 'Lwów, between 1942 and 1944' }),
'c5i.2': chart('tiles', { total: 312, groups: [[12, '#fbf3df', 'Polish: 4%'], [300, '#4a5663', 'others']], from: [[198, '#fbf3df'], [75, '#c98a3a'], [35, '#3f8f86'], [4, '#7d8790']], head: '1959: 4% Polish', over: k(LWO, 12.4, 0), appear: [0.05, 0.7] }),

'c6a.1': card('breslau-cathedral-1945', '6', 'A City With New People'),
'c6a.2': map([k(WRO, 7, 0), k([17.045, 51.114], 13.6, 55, -25)], { labels: [town(WRO, 'Breslau')], head: 'BRESLAU' }),
'c6a.3': framed('breslau-townhall-1945', { caption: 'Breslau, 1945' }),
'c6b.1': chart('tiles', { total: 206, groups: [[190, '#fbf3df', 'Germans: 189,500'], [16, '#3f8f86', 'Poles: 16,500']], shown: 190, head: 'August 1945 · one tile = 1,000 people', over: k(WRO, 12.2, 0), appear: [0.05, 0.9] }),
'c6b.2': chart('tiles', { total: 206, groups: [[190, '#fbf3df', 'Germans: 189,500'], [16, '#3f8f86', 'Poles: 16,500']], head: 'August 1945', over: k(WRO, 12.2, 0), appear: [0.05, 0.6], base: 190 }),
'c6b.3': chart('tiles', { total: 206, groups: [[190, '#fbf3df', 'Germans'], [16, '#3f8f86', 'Poles']], head: 'August 1945', over: k(WRO, 12.2, 0), lift: [0.05, 1] }),
'c6c.1': map([k(LWO, 7.2, 50, -80), k(WRO, 7.2, 50, -80)], { routes: [line([LWO, WRO], { draw: [0, 0] })], mover: { pts: [LWO, WRO], by: [0, 1], n: 6 }, labels: [town(WRO, 'Wrocław'), town(LWO, 'Lwów')], head: 'LWÓW · WROCŁAW' }),
'c6d.1': photo('ossolineum', { caption: 'Ossolineum, Wrocław' }),
'c6d.2': photo('ossolineum-lwow', { caption: 'the building it left, Lviv' }),
'c6e.1': photo('panorama-battle', { caption: 'Racławice Panorama, 1894 (a painting)', pan: true }),
'c6e.2': photo('panorama-rotunda', { caption: 'opened 14 June 1985' }),
'c6f.1': photo('king-monument', { caption: 'Breslau, about 1890 to 1900' }),
'c6f.2': photo('fredro-front', { caption: 'Wrocław, today' }),
'c6g.1': map(BOTH, { layers: { newSolid: 1 }, routes: [line([LWO, WRO], { w: 26, draw: [0, 0.001], thin: [0.3, 0.9, 4] })], labels: [town(WRO, 'Wrocław'), town(LWO, 'Lwów')] }),
'c6g.2': chart('houses', { n: 100, east: 20, head: '1949: about 1 in 5' }),
'c6g.3': map(k([20, 51.3], 6, 25), { layers: { newSolid: 1 }, flows: { from: [WAW, POZ, KRA, [19.45, 51.77], [22.57, 51.25], [20.6, 50.87], [18.0, 53.12]], to: [WRO], by: [0, 0.8] }, routes: [line([LWO, WRO], { color: '#c98a3a' })], labels: [town(WRO, 'Wrocław'), town(WAW, 'Warsaw'), town(LWO, 'Lwów')] }),
'c6h.1': map([k([17.4, 51.2], 8, 45, 30), k([20.4, 52.1], 8, 45, 30)], { blocks: { pts: [WRO, [18.1, 51.6], [19.45, 51.77], WAW], by: [0, 0.95] }, labels: [town(WRO, 'Wrocław'), town(WAW, 'Warsaw')], head: 'WROCŁAW to WARSAW' }),

'c7a.1': card('zgorzelec', '7', 'Forty-Seven Years'),
'c7a.2': map([k([14.5, 53.3], 7.2, 40), k([14.9, 51.2], 7.2, 40)], { layers: { newDash: 1 }, head: '1945' }),
'c7a.3': framed('zgorzelec', { caption: 'Zgorzelec, 6 July 1950' }),
'c7b.1': map([k([14.7, 52.6], 8, 45), k([14.8, 51.8], 8, 45)], { layers: { newDash: 1 }, fade: { newDash: [0, 1, 0.5, 1] }, head: 'Treaty of Warsaw, 7 December 1970' }),
'c7b.2': photo('treaty-1990', { caption: 'Warsaw, 14 November 1990' }),
'c7b.3': page('newspaper-1990', [[0.5, 0.5, 0.96], [0.69, 0.37, 2.7]], [[0.44, 0.343, 0.935, 0.41]], { caption: '“Border on the Oder and Neisse finally confirmed” · 15 November 1990' }),
'c7c.1': map(k([21, 54.3], 6.6, 30), { layers: { kali: [0, 0.6, 0.1, 0.7], kaliLine: 1, today: 0.8 }, labels: [area([21.4, 54.75], 'KALININGRAD'), area([20, 52.6], 'POLAND'), area([23.9, 55.5], 'LITHUANIA')] }),
'c7c.2': map([k([21, 54.5], 6.6, 30), k([27, 56], 4.6, 20)], { layers: { kali: 0.6, kaliLine: 1, today: 0.8 }, head: '663 km from the rest of Russia' }),
'c7d.1': photo('slubice', { caption: 'Słubice and Frankfurt an der Oder' }),
'c7e.1': map(k([19, 52.2], 5.7, 0), { layers: { gained: 0.45, today: 0.9 }, head: 'The new west and north' }),
'c7e.2': chart('school', { gap: [2, 3], head: 'Years of schooling (schematic, not to scale)' }),
'c7e.3': chart('school', { gap: [0.1, 0.6], head: '+ 1 year of schooling' }),
'c7e.4': chart('school', { gap: [0, 0], look: true, head: 'no gap before the war' }),
'c7f.1': doc('nber-paper', 'a mobile asset'),
'c7f.2': diag('assets'),
'c7g.1': map([k([19, 52.1], 5.7, 0), k([19, 52.1], 5.85, 0)], { layers: { today: 1, oldDE: [0, 1, 0.45, 0.85] }, head: 'the old German border' }),
'c7h.1': diag('matches', { shoved: true, head: '28 November 1943' }),
'c7h.2': page('bohlen-map', [[0.55, 0.45, 3.2], [0.56, 0.55, 3.6]], [], { caption: '1 December 1943' }),
'c7h.3': map(k([15.4, 52.3], 6.2, 30), { layers: { newDash: 1 }, routes: [line([[14.25, 53.92], [14.62, 53.35], [14.15, 52.85], [14.75, 52.07], [15.0, 51.15], [14.82, 50.87]], { w: 8, draw: [0, 0.8] })], head: '14 November 1990' }),
'c7i.1': photo('fredro-night'),
'c7i.2': map([k(WRO, 13.6, 50, -20), k([20.5, 51.3], 5.4, 15)], { layers: { old: [0, 1, 0.55, 0.8], newSolid: [0, 1, 0.55, 0.8] }, glow: [WRO, LWO], labels: [{ at: WRO, text: 'Wrocław' }, { at: LWO, text: 'Lwów', from: 0.6 }] }),
};

window.SEATS_FROM = 'tehran-political';
})();
