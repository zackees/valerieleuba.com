// Offline asset renderer. See ARTWORK.md for sources, credits and usage.
// The website only loads the resulting WebP sheets.
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
// Hightower et al., fig. 1H. Stroke and deviation angles (degrees) for one cycle.
// https://doi.org/10.5061/dryad.73n5tb2vs (CC0). Values rounded to two decimals.
// prettier-ignore
const angles = [
  [-72.15, 22.93], [-71.79, 23.25], [-71.14, 23.49], [-70.19, 23.64], [-68.94, 23.7],
  [-67.38, 23.65], [-65.53, 23.47], [-63.4, 23.17], [-61, 22.74], [-58.37, 22.17],
  [-55.52, 21.47], [-52.48, 20.64], [-49.29, 19.69], [-45.96, 18.63], [-42.53, 17.48],
  [-39, 16.25], [-35.39, 14.97], [-31.7, 13.66], [-27.93, 12.33], [-24.09, 10.99],
  [-20.15, 9.68], [-16.11, 8.39], [-11.97, 7.15], [-7.73, 5.98], [-3.39, 4.88],
  [1.03, 3.88], [5.51, 2.98], [10.02, 2.21], [14.52, 1.56], [18.99, 1.04],
  [23.38, 0.66], [27.67, 0.42], [31.84, 0.31], [35.86, 0.33], [39.74, 0.47],
  [43.45, 0.71], [46.98, 1.05], [50.32, 1.48], [53.46, 1.97], [56.38, 2.51],
  [59.07, 3.1], [61.52, 3.71], [63.72, 4.33], [65.66, 4.96], [67.34, 5.58],
  [68.75, 6.19], [69.89, 6.77], [70.75, 7.33], [71.33, 7.85], [71.64, 8.33],
  [71.65, 8.76], [71.38, 9.13], [70.81, 9.42], [69.95, 9.64], [68.78, 9.77],
  [67.32, 9.79], [65.56, 9.72], [63.53, 9.53], [61.23, 9.24], [58.69, 8.85],
  [55.93, 8.35], [52.98, 7.78], [49.84, 7.14], [46.55, 6.44], [43.12, 5.73],
  [39.56, 5], [35.89, 4.3], [32.1, 3.65], [28.21, 3.07], [24.23, 2.57],
  [20.14, 2.19], [15.97, 1.93], [11.72, 1.81], [7.39, 1.84], [3, 2.02],
  [-1.44, 2.36], [-5.91, 2.84], [-10.42, 3.46], [-14.92, 4.21], [-19.41, 5.08],
  [-23.85, 6.03], [-28.23, 7.05], [-32.52, 8.12], [-36.68, 9.21], [-40.7, 10.31],
  [-44.53, 11.4], [-48.17, 12.47], [-51.59, 13.5], [-54.78, 14.5], [-57.73, 15.45],
  [-60.42, 16.37], [-62.84, 17.24], [-65, 18.07], [-66.87, 18.86], [-68.47, 19.61],
  [-69.78, 20.31], [-70.81, 20.96], [-71.55, 21.55], [-72.03, 22.08], [-72.23, 22.54],
];

const vec = (...a) => new T.Vector3(...a);
const rad = Math.PI / 180;
const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
const scene = new T.Scene();
const hemi = new T.HemisphereLight(0xfff8e5, 0xcccaad, 2.25);
const key = new T.DirectionalLight(0xffefc8, 3.1);
key.position.set(-3, 5, 3);
const rim = new T.DirectionalLight(0xffdd9e, 4.1);
rim.position.set(4, 5, -3);
scene.add(hemi, key, rim);
function camera(dist, center, extent) {
  const cam = new T.OrthographicCamera(-extent / 2, extent / 2, extent / 2, -extent / 2, 0.001, 100);
  cam.position.copy(center).add(dist);
  cam.lookAt(center);
  return cam;
}

function gulls() {
  const body = new T.Group();
  scene.add(body);
  const white = "#efefeb",
    gray = "#313e4d",
    charcoal = "#171a23";
  const paint = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.84, side: T.DoubleSide });
  function oval(color, x, y, z, w, h, d) {
    const m = new T.Mesh(new T.SphereGeometry(1, 16, 10), paint(color));
    m.scale.set(w * 0.85, h * 0.82, d);
    m.position.set(x * 0.85, y * 0.82, z);
    body.add(m);
    return m;
  }
  oval(white, 0, 0, 0, 0.072, 0.075, 0.194);
  oval(gray, 0, 0.031, 0.035, 0.068, 0.054, 0.165);
  oval(white, 0, 0.023, -0.124, 0.056, 0.056, 0.109);
  oval(white, 0, 0.045, -0.208, 0.047, 0.049, 0.071);
  oval("#d7973a", 0, 0.035, -0.274, 0.014, 0.013, 0.061);
  for (const s of [-1, 1]) oval(charcoal, 0.044 * s, 0.055, -0.228, 0.006, 0.006, 0.006);
  for (let i = -4; i <= 4; i++) {
    const f = oval(white, 0.008 * i, 0.012, 0.205, 0.023, 0.006, 0.098);
    f.rotation.y = i * 0.13;
  }
  // Each ring runs from the leading edge across the long, tapered flight feathers.
  function wing(s) {
    const stations = [
      [0.042, -0.089, 0.129, 0.034],
      [0.11, -0.089, 0.137, 0.031],
      [0.21, -0.079, 0.121, 0.027],
      [0.32, -0.113, 0.08, 0.022],
      [0.393, -0.111, 0.054, 0.018],
      [0.46, -0.087, 0.047, 0.015],
      [0.53, -0.053, 0.066, 0.012],
      [0.565, -0.033, 0.075, 0.011],
      [0.632, 0.017, 0.087, 0.008],
      [0.71, 0.092, 0.098, 0.002],
    ];

    const geo = new T.BufferGeometry();
    const attr = new T.BufferAttribute(new Float32Array(stations.length * 6 * 3), 3);
    const idx = [];
    geo.setAttribute("position", attr);
    for (let i = 0; i < stations.length - 1; i++) {
      for (let k = 0; k < 6; k++) {
        const a = i * 6 + k,
          b = i * 6 + ((k + 1) % 6);
        geo.addGroup(idx.length, 6, i >= 7 ? 2 : k === 2 || k === 3 || k === 4 ? 1 : 0);
        idx.push(...(s === 1 ? [a, b, b + 6, a, b + 6, a + 6] : [a, b + 6, b, a, a + 6, b + 6]));
      }
    }
    geo.setIndex(idx);
    const mesh = new T.Mesh(geo, [paint(gray), paint(white), paint(charcoal)]);
    mesh.frustumCulled = false;
    body.add(mesh);
    // Delay the wrist behind the shoulder and sweep the primaries back on recovery.
    return function pose(t) {
      const a = Math.sin(t),
        bend = Math.sin(t - 0.63) + 0.59 * Math.cos(t) * Math.cos(t);
      const flap = 49 * a,
        hand = 53 * bend;
      const fold = Math.max(0, Math.cos(t)) * 0.082 * Math.min(1, (1 - Math.cos(t)) * 3);
      let x = 0,
        y = 0.027;
      stations.forEach(([r, front, back, thick], i) => {
        const dr = r - (i ? stations[i - 1][0] : 0);
        const f = Math.max(0, Math.min(1, (r - 0.29) / 0.23));
        const pitch = ((i < 4 ? 16 : -12) + (i > 7 ? -9 : 0) + flap * (1 - f) + hand * f) * rad;
        x += dr * Math.cos(pitch);
        y += dr * Math.sin(pitch);
        const edge = front + fold * f,
          length = back - front;
        const twist = Math.sin(t + 0.18) * 0.24;
        for (const [j, [u, v]] of [
          [0, 0],
          [0.24, 1],
          [0.77, 0.5],
          [1, 0],
          [0.42, -0.24],
          [0.12, -0.35],
        ].entries()) {
          attr.setXYZ(6 * i + j, x * s, y + thick * v + (u - 0.28) * length * twist, edge + length * u);
        }
      });
      attr.needsUpdate = true;
      geo.computeVertexNormals();
    };
  }
  const left = wing(-1),
    right = wing(1);
  const cam = camera(vec(0, 0.59, 2.5), vec(0, 0, 0), 1.57);
  const atlas = document.createElement("canvas");
  atlas.width = 8 * 144;
  atlas.height = 8 * 144;
  const out = atlas.getContext("2d");
  renderer.setSize(360, 360);
  // First four rows are rear views. The last four use sunset backlighting.
  for (let j = 0; j < 2; j++) {
    body.rotation.y = rad * (j ? 45 : 10);
    cam.position.set(0, j ? -0.32 : 0.59, 2.5);
    cam.lookAt(0, 0, 0);
    hemi.intensity = j ? 0.31 : 1.0;
    key.position.set(-3, 5, -4);
    key.intensity = j ? 1.3 : 2.2;
    rim.intensity = j ? 0.2 : 1.1;
    for (let i = 0; i < 32; i++) {
      const t = (i * Math.PI) / 16;
      left(t);
      right(t);
      body.rotation.x = 0.03 * Math.sin(t + 0.24);
      body.position.y = -0.017 * Math.sin(t);
      renderer.render(scene, cam);
      out.drawImage(renderer.domElement, (i % 8) * 144, (j * 4 + Math.floor(i / 8)) * 144, 144, 144);
    }
  }

  return atlas;
}

// Adapted from "Ruby Throated Hummingbird" by vinish.dev (CC BY 4.0).
// https://vinish.dev/free-3d-models/ and https://creativecommons.org/licenses/by/4.0/
async function hummingbird() {
  const { scene: model, animations } = await new GLTFLoader().loadAsync("hum.glb");
  scene.add(model);
  const bone = (name) => model.getObjectByName(name);
  const mixer = new T.AnimationMixer(model);
  mixer.clipAction(animations.find((a) => a.name === "Fly")).play();
  mixer.setTime(0.025);
  model.updateMatrixWorld(true);
  const rest = new Map();
  model.traverse((n) => {
    if (n.isBone)
      rest.set(n, [
        n.position.clone(),
        n.quaternion.clone(),
        n.scale.clone(),
        n.getWorldQuaternion(new T.Quaternion()),
      ]);
    if (!n.isMesh) return;
    if (["Leg", "Claw"].includes(n.material.name)) n.visible = false;
    if (n.material.name === "Plumage" || n.material.name === "Feather") {
      n.material.onBeforeCompile = (program) => {
        program.fragmentShader = program.fragmentShader.replace(
          "#include <map_fragment>",
          `
       #include <map_fragment>
       float green=smoothstep(.008,.11,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
       float red=smoothstep(.015,.1,diffuseColor.r-diffuseColor.g);
       diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.66,.73,.8),vec3(.028,.156,.126)*diffuseColor.g+vec3(.004,.015,.014),green);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.01,.086)*(.45+diffuseColor.r),red);
     `,
        );
      };
    }
  });
  const q = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x * rad, y * rad, z * rad, "YZX"));
  function align(n, rot) {
    n.quaternion.copy(
      n.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(rot).multiply(rest.get(n)[3]),
    );
  }

  // Find the end of the bill once so that feeding poses pivot on the flower.
  let tip, tipIndex;
  model.traverse((n) => {
    if (n.isMesh && n.material.name === "Beak") {
      tip = n;
      let max = -1;
      for (let i = 0; i < n.geometry.attributes.position.count; i++) {
        const pt = n.localToWorld(n.getVertexPosition(i, vec()));
        if (pt.z > max) {
          max = pt.z;
          tipIndex = i;
        }
      }
    }
  });
  const view = vec(1, 0.035, 0.22).normalize();
  const size = 0.157;
  const cam = camera(view, vec(0, 0, 0), size);
  function draw(t, drink) {
    for (const [b, [p, r, s]] of rest) {
      b.position.copy(p);
      b.quaternion.copy(r);
      b.scale.copy(s);
    }
    const posture = 9 + drink * 22;
    align(bone("Hips"), q(-posture, 0, 0));
    align(bone("Neck1"), q(-posture * 0.55, 0, 0));
    align(bone("Neck2"), q(-posture * 0.1, 0, 0));
    align(bone("Head"), q(4 + drink * 22, 0, 0));
    align(bone("Tail"), q(-posture * 1.25, 0, 0));
    for (let i = 1; i <= 3; i++) for (const side of ["L", "R"]) bone("Tail_" + side + i).scale.y = 1.29;
    const u = t * (angles.length - 1);
    const idx = Math.floor(u),
      f = u - idx;
    const [stroke, dev] = angles[idx].map((a, k) => a + (angles[idx + 1][k] - a) * f);
    for (const side of [1, -1]) {
      const flip = side === 1 ? "L" : "R";
      const root = bone("Wing_Arm_" + flip);
      const twist = -35 * Math.tanh(3 * Math.sin(t * 2 * Math.PI));
      align(root, q(twist, -side * stroke, side * (dev - 2 - stroke * 0.1)));
    }
    model.updateMatrixWorld(true);
    tip.skeleton.update();
    const end = tip.localToWorld(tip.getVertexPosition(tipIndex, vec()));
    // Keep the tip at 20.5% across the frame and 60% down.
    cam.position.copy(end).add(view);
    cam.translateX(size * 0.295);
    cam.translateY(size * 0.1);
    renderer.render(scene, cam);
  }

  const px = 160,
    cols = 10,
    poses = 6,
    frames = 20,
    samples = 60;
  const atlas = document.createElement("canvas");
  atlas.width = px * cols;
  atlas.height = (px * frames * poses) / cols;
  const out = atlas.getContext("2d");
  renderer.setSize(320, 320);
  for (let j = 0; j < poses; j++) {
    // Integrate the shutter over 23 samples in premultiplied alpha.
    const raws = [];
    for (let i = 0; i < samples; i++) {
      draw(i / samples, j / (poses - 1));
      const f = document.createElement("canvas");
      f.width = f.height = px;
      const ctx = f.getContext("2d");
      ctx.drawImage(renderer.domElement, 0, 0, px, px);
      raws.push(ctx.getImageData(0, 0, px, px).data);
    }
    for (let i = 0; i < frames; i++) {
      const index = j * frames + i,
        x = px * (index % cols),
        y = px * Math.floor(index / cols);
      const data = out.createImageData(px, px),
        mix = new Float32Array(data.data.length);
      for (let k = -11; k <= 11; k++) {
        const img = raws[(i * 3 + k + samples) % samples];
        for (let t = 0; t < img.length; t += 4) {
          const w = img[t + 3] / 23;
          mix[t] += img[t] * w;
          mix[t + 1] += img[t + 1] * w;
          mix[t + 2] += img[t + 2] * w;
          mix[t + 3] += w;
        }
      }
      for (let t = 0; t < mix.length; t += 4)
        if (mix[t + 3] > 0) {
          data.data[t] = mix[t] / mix[t + 3];
          data.data[t + 1] = mix[t + 1] / mix[t + 3];
          data.data[t + 2] = mix[t + 2] / mix[t + 3];
          data.data[t + 3] = 255 * Math.pow(mix[t + 3] / 255, 0.78);
        }
      out.putImageData(data, x, y);
    }
    await new Promise(requestAnimationFrame);
  }

  scene.remove(model);
  return atlas;
}

function download(name, atlas, quality) {
  const link = document.createElement("a");
  link.download = link.textContent = name;
  link.href = atlas.toDataURL("image/webp", quality);
  document.body.append(link, document.createElement("br"));
}
async function render() {
  const progress = document.createElement("p");
  progress.textContent = "Rendering the hummingbird and gulls…";
  document.body.append(progress);
  download("hummingbird.webp", await hummingbird(), 0.92);
  download("gulls.webp", gulls(), 0.93);
  progress.textContent = "Save the two animations to demo3/.";
  renderer.dispose();
}
render().catch((error) => {
  document.body.textContent = error.message;
  throw error;
});
