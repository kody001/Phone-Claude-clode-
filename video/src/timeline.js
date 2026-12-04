// Assemble the shot list from the section files (src/tl/*.js).
window.buildTimeline = function (E) {
  const T = window.TL;
  T.shots.length = 0;
  T.spk.length = 0;
  for (const fn of T.sections) fn(T, E);
  const shots = T.shots.slice().sort((a, b) => a.t - b.t);
  const DUR = (window.AMP_LEN || 67844) / 60;
  for (let i = 0; i < shots.length; i++) shots[i].end = i + 1 < shots.length ? shots[i + 1].t : DUR;
  // speaker keyframes per shot from the global speaker track
  const spk = T.spk.slice().sort((a, b) => a[0] - b[0]);
  const track = (t0, t1) => {
    const k = [[0, null]];
    for (const [a, b, id] of spk) {
      if (b <= t0 || a >= t1) continue;
      k.push([Math.max(0, a - t0), id]);
      k.push([b - t0, null]);
    }
    k.sort((x, y) => x[0] - y[0]);
    return k;
  };
  for (const s of shots) {
    if (s.sp === undefined) s.sp = track(s.t, s.end);
    if (s.split) for (const sub of s.split) if (sub.sp === undefined) sub.sp = s.sp;
  }
  return shots;
};
