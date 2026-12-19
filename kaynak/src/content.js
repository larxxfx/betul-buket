/* ---------- İÇERİK ---------- */
const TITLE = 'İyi ki yollarımız kesişmiş, Betül Hocam.';
const SIGN = 'Emir';
const LETTERS = [
  {
    title: 'Teşekkür ederim',
    hi: 'Sevgili Betül Hocam,',
    body: [
      'Bazı insanlar hayatımıza yalnızca bir şeyler öğretmek için değil, bize kendimizi değerli ve güvende hissettirmek için de giriyor.',
      'Siz benim için yalnızca ehliyet hocam olmadınız. Desteğinizle, güzel kalbinizle ve samimiyetinizle hayatımda çok özel bir yer edindiniz.',
      'Bana gösterdiğiniz ilgi, verdiğiniz destek ve her zaman yanımda oluşunuz için çok teşekkür ederim.',
      'İyi ki yollarımız kesişmiş. İyi ki sizi tanımışım.',
    ],
    bye: 'Sevgi ve saygılarımla…',
  },
  {
    title: 'Bir abla, bir anne gibi',
    hi: 'Sevgili Hocam,',
    body: [
      'Bana bir abla gibi yakın, bir anne gibi şefkatli davrandınız.',
      'Bunu hiç unutmayacağım. Güzel kalbiniz için teşekkür ederim.',
    ],
    bye: 'Minnetle,',
  },
  {
    title: 'Bana öğrettikleriniz',
    hi: 'Betül Hocam,',
    body: [
      'Bana yalnızca araba kullanmayı değil, sabırlı olmayı ve kendime güvenmeyi de öğrettiniz.',
      'Öğrettikleriniz hep benimle kalacak.',
    ],
    bye: 'Saygıyla,',
  },
  {
    title: 'Direksiyon başında',
    hi: 'Hocam,',
    body: [
      'Her derste sabırla ve güler yüzle yanımda oldunuz.',
      'Artık yola her çıktığımda sizi güzel bir anıyla hatırlayacağım.',
    ],
    bye: 'Sevgi ve saygıyla,',
  },
  {
    title: 'Size bir dilek',
    hi: 'Sevgili Betül Hocam,',
    body: [
      'Bu çiçekler hiç solmasın, gülümsemeniz de hiç eksilmesin.',
      'İyi ki varsınız.',
    ],
    bye: 'Her zaman saygıyla,',
  },
];

/* Buket çizilirken altta akan kod (görüntünün bir parçası) */
const CODE = `// buket.js — Betül Hocam için
const HOCAM = "Betül";
const DOME = vec3(0.0, 0.38, 0.02);
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

function wrapPaper(points, spacing) {
  for (let t = 0; t <= 1; t += spacing) {
    const r = 0.07 + 0.84 * t ** 1.25;
    const fold = tri(theta * 7) * 0.07 * t;
    const top = 0.28 + 0.36 * (1 - max(0, sin(theta)));
    points.add(cone(r * (1 + fold), lerp(APEX, top, t)), PAPER_PINK);
  }
}

function ribbon(points, y) {
  ring(points, y, 0.04, SATIN);
  loop(points, -1, y, SATIN);
  loop(points, +1, y, SATIN);
}

function buildRose(points, origin, axis, size) {
  const frame = flowerFrame(axis);
  const petals = 17;
  for (let k = 0; k < petals; k++) {
    const q = k / (petals - 1);
    const reach = size * (0.16 + 0.84 * q ** 0.85);
    const span = 0.5 + 0.95 * q;
    const angle = k * GOLDEN;
    for (const s of sample(110 + 330 * q)) {
      const lift = reach * (0.32 + 0.68 * s) + 0.6 * q * size * s * s;
      const curl = -0.35 * q * size * s ** 3;
      points.add(frame.at(angle, lift, curl), roseTone(s, q));
    }
  }
}

function buildLily(points, origin, axis, size) {
  for (let k = 0; k < 6; k++) {
    const outer = k % 2 === 0;
    const bend = (s) => 0.55 + 1.05 * s + 0.8 * s ** 3;
    const petal = curve(bend, size * (outer ? 1.0 : 0.94));
    for (const [s, w] of grid(760)) {
      const half = petalWidth(s) * w;
      const tone = w < 0.4 ? DEEP_PINK : mix(PINK, WHITE, w);
      points.add(petal.at(s, half), spots(s, w) ? FRECKLE : tone);
    }
    stamen(points, k, ANTHER);
  }
  pistil(points, origin, axis);
}

function bouquet() {
  const points = new PointCloud();
  wrapPaper(points, 1 / 24000);
  ribbon(points, -1.1);
  for (const [i, dir] of fibonacciCap(21, 1.5)) {
    const pos = DOME.add(dir.scale(0.98));
    if (LILIES.has(i)) buildLily(points, pos, dir, 0.62);
    else buildRose(points, pos, dir, 0.29);
  }
  greenery(points, 15);
  gypsophila(points, 9);
  return points;
}

function bloom(flower, t) {
  const o = smoothstep(flower.start, flower.start + 2.4, t);
  return flower.bud.lerp(flower.open, o);
}

function render(points, camera, grid) {
  for (const p of points) {
    const cell = grid.project(camera.view(p));
    if (cell && p.z > cell.depth) cell.set(p.glyph(), p.color);
  }
  return grid.draw(" .:-=+*#%@");
}

const flowers = bouquet();
for (const frame of time()) {
  render(flowers, cinematic(frame), screen);
}
// İyi ki yollarımız kesişmiş, ${'Betül Hocam'}.
`.split('\n');
