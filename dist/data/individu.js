// Isi nama pemain rasmi mengikut ID S01–S36. Tiada rekod rasmi diterbitkan lagi.
// ID perlawanan liga: L1-1...L8-18. Skor kalah mati: P1–P8, R1–R8, Q1–Q4, S1–S2 dan F.
// Untuk kalah mati, legs mengikut turutan: Game 1 homeId, Game 2 awayId, Game 3 (jika perlu) homeId.
// Masa tambahan dan penalti direkod dari perspektif homeId untuk Game 3 sahaja.
// profiles.S01 = {shirtNumber: 10, dominantFoot: 'right', nickname, fullName, teamName, teamLogo, stateName, stateFlag}.
// dominantFoot: right, left or both; teamLogo and stateFlag point to local assets/.
// playerMatchStats['L1-1'].S01 = {minutes: 90, yellow: 1, red: 0}, only from verified records.
// Knockout telemetry uses tie ID plus leg, e.g. P1-1, P1-2 or F-1.
window.LIGA_1V1 = {names:{},results:{},metadata:{},order:[],profiles:{},playerMatchStats:{}};
