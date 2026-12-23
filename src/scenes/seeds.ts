import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide,  BufferAttribute, BufferGeometry, CanvasTexture, Color,
  DirectionalLight, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, PlaneGeometry,
  LinearFilter, NoColorSpace, PMREMGenerator, Points, PointsMaterial, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Texture, Vector3, WebGLRenderer,
} from 'three';
import { kernelGeometry, kernelMaterial } from '../lib/kernel';
import { openFilm } from '../lib/film';
import { loadImage } from '../lib/layer';
import { sharpness } from '../lib/quality';

/** Height of the view at the distance of the hands, in scene units. */
const VIEW = 6.4;
/** How far the seeds fall. */
const DROP = 20;
const CAMERA = 12;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Falling: a soft start and a real landing. */
const fall = (t: number) => 0.45 * smooth(t) + 0.55 * t * t;

let state = 7;
const random = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };

interface Seed {
  from: number; to: number;           // when it leaves the hands and when it lands, in scroll
  u: number; v: number;               // start, as a place in the hands picture
  su: number; sv: number;             // landing, as a place in the soil picture
  spread: number; near: number;       // how far it wanders sideways and towards the camera
  lands?: (typeof ROW)[number];       // a place in the photo, or nothing when it falls past the camera
  size: number; spin: [number, number, number]; turn: [number, number, number];
}

const spinOf = (): [number, number, number] => [(random() - 0.5) * 16, (random() - 0.5) * 12, (random() - 0.5) * 14];

/**
 * The seeds in the photo soil-seeds.webp: place in the picture, half length as a
 * share of its width, and where the pale tip points. 3D kernels land exactly there.
 */
const ROW = [
  { u: 0.4945, v: 0.296, r: 0.0140, tip: 1.25 },
  { u: 0.5055, v: 0.373, r: 0.0158, tip: -1.15 },
  { u: 0.5035, v: 0.441, r: 0.0177, tip: -1.45 },
  { u: 0.4945, v: 0.513, r: 0.0200, tip: 1.5 },
  { u: 0.5202, v: 0.586, r: 0.0190, tip: 0 },
  { u: 0.4894, v: 0.673, r: 0.0225, tip: -1.5 },
  { u: 0.5138, v: 0.770, r: 0.0305, tip: -0.95 },
  { u: 0.5010, v: 0.888, r: 0.0325, tip: 1.05 },
];
const HERO = 6;

function makeSeeds(count: number): Seed[] {
  return Array.from({ length: count }, (_, i) => {
    const lands = ROW[i];
    const side = i % 2 ? 1 : -1;
    const hero = i === HERO;
    return {
      lands, from: hero ? 0.2 : 0.15 + 0.24 * random(),
      to: hero ? 0.875 : lands ? 0.8 + 0.1 * random() : 0.74 + 0.18 * random(),
      u: 0.49 + (random() - 0.5) * 0.07, v: 0.52 + random() * 0.08,
      su: lands ? lands.u : 0.487 + side * (0.12 + 0.3 * random()), sv: lands ? lands.v : 1.6,
      spread: hero ? 0 : side * (0.2 + 0.8 * random()), near: hero ? 3.2 : mix(-3.5, 4.5, random()),
      size: 0.13 + 0.05 * random(),
      spin: hero ? [5.5, 7.5, 3.2] : spinOf(),
      turn: [0.15, 0, lands ? lands.tip : random() * 6],
    };
  });
}

function pictureTexture(image: HTMLImageElement) {
  const texture = new Texture(image);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/** A soft round blot, used for shadows and dust. */
function blot(color: string) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const g = canvas.getContext('2d')!;
  const fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, color);
  fade.addColorStop(0.45, color.replace('1)', '.55)'));
  fade.addColorStop(1, color.replace('1)', '0)'));
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

/** Sunrise reflections: a wide warm sun on the right, cool sky on the left. */
function sunriseLight(renderer: WebGLRenderer) {
  const room = new Scene();
  const add = (color: string, power: number, x: number, y: number, z: number, size: number) => {
    const lamp = new Mesh(new SphereGeometry(size, 24, 16), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    lamp.position.set(x, y, z);
    room.add(lamp);
  };
  room.add(new Mesh(new SphereGeometry(20, 32, 16), new MeshBasicMaterial({ color: '#332d25', side: BackSide })));
  add('#ffcf98', 6.5, 9, 4, 4, 2.4);
  add('#fff0d6', 4.5, 4, 9, 3, 1.6);
  add('#6f93b8', 1.7, -10, 2, 3, 3.4);
  add('#6b3a16', 1.4, 0, -10, 2, 4);
  const maker = new PMREMGenerator(renderer);
  const light = maker.fromScene(room, 0.03).texture;
  maker.dispose();
  return light;
}

/** Blurred plants beside the falling seeds. x is a share of the screen, y and z are scene units. */
const NEAR = [
  { image: 'mustard', x: 0.4, y: -6.2, z: -2, width: 0.42, light: 0.95 },
  { image: 'maize', x: -0.46, y: -8, z: 2, width: 0.5, light: 0.8 },
  { image: 'tomato', x: 0.47, y: -11, z: 2.4, width: 0.44, light: 0.7 },
  { image: 'maize', x: -0.4, y: -13.6, z: -1.5, width: 0.5, light: 0.45 },
];

export async function createSeeds(canvas: HTMLCanvasElement, small: boolean) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  scene.environment = sunriseLight(renderer);
  const sun = new DirectionalLight('#ffd9ac', 2.6);
  sun.position.set(6, 4, 5);
  scene.add(sun);
  const camera = new PerspectiveCamera((Math.atan(VIEW / 2 / CAMERA) * 360) / Math.PI, 1, 0.5, 60);

  const end = small ? '-small' : '';
  const [handsImage, soilImage, sownImage, ...nearImages] = await Promise.all([
    loadImage(`hands${end}.webp`), loadImage(`soil${end}.webp`), loadImage('soil-seeds.webp'),
    ...NEAR.map((leaf) => loadImage(`near-${leaf.image}.webp`)),
  ]);
  const picture = (texture: Texture) => new Mesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({ map: texture, transparent: true, alphaTest: 0.02, toneMapped: false }),
  );

  // The hands: a sharp photo while they are still, then the frames of the video.
  const still = picture(pictureTexture(handsImage));
  const film = new Texture();
  film.colorSpace = SRGBColorSpace;
  film.flipY = false;
  film.generateMipmaps = false;
  film.minFilter = LinearFilter;
  const hands = picture(film);
  const handsUv = hands.geometry.attributes.uv as BufferAttribute;
  for (let i = 0; i < handsUv.count; i++) handsUv.setY(i, 1 - handsUv.getY(i));
  const stillShape = handsImage.naturalHeight / handsImage.naturalWidth;
  scene.add(hands, still);
  const total = small ? 32 : 64;
  let showing = -1;
  const filmAt = openFilm('hands', total, small);

  // The soil: the clean photo, and the same photo with seeds showing through where each one lands.
  const plain = pictureTexture(soilImage);
  const sown = pictureTexture(sownImage);
  plain.colorSpace = sown.colorSpace = NoColorSpace;
  const shown = ROW.map((seed) => new Vector3(seed.u, 1 - seed.v, 0));
  const soilShape = soilImage.naturalHeight / soilImage.naturalWidth;
  const soil = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
    transparent: true,
    uniforms: { plain: { value: plain }, sown: { value: sown }, shown: { value: shown }, reach: { value: ROW.map((seed) => seed.r * 1.9) }, shape: { value: soilShape } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D plain, sown;
      uniform vec3 shown[${ROW.length}];
      uniform float reach[${ROW.length}];
      uniform float shape;
      void main(){
        vec4 c = texture2D(plain, vUv);
        float m = 0.;
        for(int i=0;i<${ROW.length};i++){
          float d = length((vUv-shown[i].xy)*vec2(1., shape));
          m = max(m, shown[i].z*(1.-smoothstep(reach[i]*.72, reach[i], d)));
        }
        c.rgb = mix(c.rgb, texture2D(sown, vUv).rgb, m);
        if(c.a < .02) discard;
        gl_FragColor = c;
      }`,
  }));
  scene.add(soil);
  // More ground below and beside the photo, seen only while the camera turns.
  const around = [[0, -1], [1, 0], [1, -1], [-1, 0], [-1, -1]].map(([x, y]) => {
    const shape = new PlaneGeometry(1, 1);
    const uv = shape.attributes.uv as BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, x ? 1 - uv.getX(i) : uv.getX(i), y ? 1 - uv.getY(i) : uv.getY(i));
    const ground = soil.material.clone();
    ground.uniforms.plain.value = plain;
    ground.uniforms.sown.value = plain;
    const mesh = new Mesh(shape, ground);
    mesh.visible = false;
    scene.add(mesh);
    return { x, y, mesh };
  });

  // Blurred plants that pass by on the way down.
  const leaves = NEAR.map((leaf, i) => {
    const mesh = picture(pictureTexture(nearImages[i]));
    (mesh.material as MeshBasicMaterial).color.setScalar(leaf.light);
    (mesh.material as MeshBasicMaterial).depthWrite = false;
    mesh.renderOrder = leaf.z > 0 ? 3 : -1;
    scene.add(mesh);
    return { ...leaf, mesh, shape: nearImages[i].naturalHeight / nearImages[i].naturalWidth };
  });

  // Many falling kernels, and one the camera stays with.
  const seeds = makeSeeds(small ? 36 : 78);
  const material = kernelMaterial(small);
  const crowd = new InstancedMesh(kernelGeometry(small ? 18 : 30), material, seeds.length);
  crowd.frustumCulled = false;
  const tint = new Color();
  const shade = seeds.map(() => new Color().setHSL(0.09 + 0.02 * random(), 0.25, 0.74 + 0.22 * random()));
  const heroMaterial = kernelMaterial();
  const star = new Mesh(kernelGeometry(small ? 56 : 110), heroMaterial);
  scene.add(crowd, star);

  // The stream pouring out between the hands while they open.
  const pour = new InstancedMesh(kernelGeometry(small ? 12 : 20), material, small ? 120 : 340);
  pour.frustumCulled = false;
  const drops = Array.from({ length: pour.count }, (_, i) => {
    pour.setColorAt(i, tint.setHSL(0.09 + 0.02 * random(), 0.25, 0.72 + 0.24 * random()));
    const loose = random() < 0.16;
    return {
      // More seeds leave in the middle of the opening than at its ends.
      born: 0.145 + 0.265 * (0.5 + (random() + random() + random() - 1.5) * 0.44),
      x: loose ? (random() < 0.5 ? -1 : 1) * (1 + random() * 0.45) : (random() - 0.5) * 0.44, drift: (random() - 0.5) * 0.5,
      z: random() * 0.9 - 0.25, size: 0.088 + 0.022 * random(), spin: spinOf(), turn: random() * 6,
    };
  });
  scene.add(pour);

  // Crumbs of soil jump up where a seed lands.
  const PER_SEED = 9;
  const crumbs = new InstancedMesh(new IcosahedronGeometry(1, 0), new MeshStandardMaterial({ color: '#4b3524', roughness: 1 }), ROW.length * PER_SEED);
  crumbs.frustumCulled = false;
  const throws = Array.from({ length: ROW.length * PER_SEED }, () => ({ x: (random() - 0.5) * 2, y: 0.5 + random(), z: random(), size: 0.1 + 0.16 * random() }));
  scene.add(crumbs);

  // Fine dust catching the light all the way down.
  const dustPlaces = new Float32Array((small ? 160 : 320) * 3);
  for (let i = 0; i < dustPlaces.length; i += 3) {
    dustPlaces[i] = (random() - 0.5) * 16;
    dustPlaces[i + 1] = 4 - random() * (DROP + 7);
    dustPlaces[i + 2] = mix(-5, 7, random());
  }
  const dustShape = new BufferGeometry();
  dustShape.setAttribute('position', new BufferAttribute(dustPlaces, 3));
  const dust = new Points(dustShape, new PointsMaterial({
    map: blot('rgba(255,196,120,1)'), size: 0.055, transparent: true, opacity: 0.6, depthWrite: false, blending: AdditiveBlending, toneMapped: false,
  }));
  scene.add(dust);

  let wide = 1;
  const dummy = new Object3D();

  /** How far a kernel has come, from the hands (0) to the soil (1). */
  const way = (seed: Seed, p: number) => clamp((p - seed.from) / (seed.to - seed.from));
  /** After landing, the 3D kernel gives way to the photographed one. */
  const sunk = (seed: Seed, p: number) => (seed.lands ? smooth((p - seed.to + 0.004) / 0.014) : 0);

  function place(seed: Seed, p: number, time: number, isHero: boolean) {
    const t = way(seed, p);
    const f = fall(t);
    const mid = Math.sin(Math.PI * clamp(t * 1.04)) ** 1.2;
    const x0 = hands.position.x + (seed.u - 0.5) * hands.scale.x;
    const y0 = hands.position.y + (0.5 - seed.v) * hands.scale.y;
    const x1 = soil.position.x + (seed.su - 0.5) * soil.scale.x;
    const y1 = soil.position.y + (0.5 - seed.sv) * soil.scale.y;
    const air = isHero ? mix(0.1, Math.min(0.62, wide * 0.085), smooth(mid * 1.1 - 0.12)) : seed.size * 1.25;
    const landed = seed.lands ? seed.lands.r * soil.scale.x : air;
    const size = mix(mix(0.095, air, smooth(t * 4)), landed, smooth((t - 0.7) / 0.3)) * (1 - 0.75 * sunk(seed, p));

    // It starts behind the hands, in the stream of the video.
    dummy.position.set(
      mix(x0, x1, smooth(t)) + seed.spread * wide * 0.52 * mid,
      mix(y0, y1, f),
      mix(-0.3, 0.3 * landed, smooth(t * 6)) + (seed.near < 0 ? seed.near * (1 - smooth((t - 0.45) / 0.2)) : seed.near) * (seed.lands ? mid : smooth(t * 2)),
    );
    // The turning ends exactly in the pose of the photographed seed.
    const left = f - 1;
    const idle = time * 0.16 * smooth(t * 8) * (1 - smooth((t - 0.8) / 0.15));
    dummy.rotation.set(seed.turn[0] + seed.spin[0] * left + idle, seed.turn[1] + seed.spin[1] * left + idle * 1.3, seed.turn[2] + seed.spin[2] * left);
    dummy.scale.setScalar(t <= 0 || sunk(seed, p) >= 1 ? 0 : size);
    dummy.updateMatrix();
    return t;
  }

  function resize(width: number, height: number) {
    renderer.setPixelRatio(sharpness(small ? 1.7 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    wide = VIEW * camera.aspect;
    const span = Math.min(VIEW * 1.14, wide * 1.5);
    hands.scale.set(span, span, 1);
    still.scale.set(span, span * stillShape, 1);
    const soilWidth = Math.max(wide * 1.03, (VIEW * 1.03) / soilShape);
    soil.scale.set(soilWidth, soilWidth * soilShape, 1);
    soil.position.set(soilWidth * 0.013, -DROP - VIEW / 2 + (soilWidth * soilShape) / 2 - VIEW * 0.01, 0);
    for (const { x, y, mesh } of around) {
      mesh.scale.copy(soil.scale);
      mesh.position.set(soil.position.x + x * soil.scale.x * 0.999, soil.position.y + y * soil.scale.y * 0.999, -0.01);
    }
    for (const leaf of leaves) {
      const w = leaf.width * Math.max(wide, VIEW * 0.9);
      leaf.mesh.scale.set(w, w * leaf.shape, 1);
      leaf.mesh.position.set(leaf.x * wide, leaf.y, leaf.z);
    }
  }

  /**
   * Draws one moment. `dive` (0 to 1) moves into the soil, `seedSize` is the size the
   * kernel should reach, as a share of the screen height. It returns how far down the camera is.
   */
  function draw(p: number, time: number, mouseX: number, mouseY: number, dive: number, seedSize: number) {
    // The hands come down from above the screen, then open.
    const top = VIEW / 2 + VIEW * 0.03 + VIEW * (1 - smooth((p - 0.015) / 0.1)) + Math.sin(time * 0.7) * 0.03;
    hands.position.y = top - hands.scale.y / 2;
    still.position.y = top - still.scale.y / 2;
    const frame = clamp((p - 0.13) / 0.29) * (total - 1);
    const found = p < 0.6 ? filmAt(frame) : undefined;
    still.visible = frame <= 0 || showing < 0;
    hands.visible = !still.visible;
    if (found && found[0] !== showing) {
      film.image = found[1];
      film.needsUpdate = true;
      showing = found[0];
      still.visible = frame <= 0;
      hands.visible = !still.visible;
    }

    // The camera lets go of the hands, follows one kernel down, then settles on the soil.
    const hero = seeds[HERO];
    place(hero, p, time, true);
    const y = mix(mix(0, dummy.position.y + 0.25, smooth((p - 0.32) / 0.17)), -DROP, smooth((p - 0.72) / 0.13));
    camera.position.set(mouseX * 0.28, y - mouseY * 0.12, CAMERA);
    camera.lookAt(0, y, 0);

    // The dive: straight at the kernel in the furrow, until it is as large as the one underground.
    const seat = hero.lands!;
    const size = (seat.r * soil.scale.x) / VIEW;
    camera.zoom = dive > 0 ? (seedSize / size) ** (dive * dive * (1.6 - 0.6 * dive)) : 1;
    for (const { mesh } of around) mesh.visible = dive > 0;
    if (dive > 0) {
      const near = smooth(dive * 1.25);
      camera.position.x = mix(camera.position.x, soil.position.x + (seat.u - 0.5) * soil.scale.x, near);
      camera.position.y = mix(camera.position.y, soil.position.y + (0.5 - seat.v) * soil.scale.y, near);
      camera.rotation.set(0, 0, seat.tip * smooth(dive) ** 1.5);
    }
    camera.updateProjectionMatrix();
    dust.position.set(Math.sin(time * 0.1) * 0.4, Math.sin(time * 0.17) * 0.3, 0);

    const unit = hands.scale.x / 7.3;
    pour.visible = p > 0.1 && p < 0.55;
    if (pour.visible) {
      drops.forEach((drop, i) => {
        const age = (p - drop.born) / 0.05;
        const on = age > 0 && age < 1.5;
        dummy.position.set(
          hands.position.x + (-0.07 + drop.x * (1 - 0.15 * age) + drop.drift * age) * unit,
          hands.position.y + hands.scale.y * -0.055 - (0.7 * age + 3.6 * age * age) * unit,
          mix(-0.3, drop.z, smooth(age * 3)),
        );
        dummy.rotation.set(drop.turn + drop.spin[0] * age * 0.35, drop.spin[1] * age * 0.35, drop.turn * 2 + drop.spin[2] * age * 0.35);
        dummy.scale.setScalar(on ? drop.size * unit : 0);
        dummy.updateMatrix();
        pour.setMatrixAt(i, dummy.matrix);
      });
      pour.instanceMatrix.needsUpdate = true;
    }

    seeds.forEach((seed, i) => {
      const isHero = i === HERO;
      const t = place(seed, p, time, isHero);
      // It gets darker near the ground, like everything in the photo of the soil.
      const dim = seed.lands ? mix(1, 0.42, smooth((t - 0.75) / 0.25)) : 1;
      if (isHero) {
        star.position.copy(dummy.position);
        star.rotation.copy(dummy.rotation);
        star.scale.copy(dummy.scale);
        heroMaterial.color.setScalar(dim);
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
      } else {
        crowd.setColorAt(i, tint.copy(shade[i]).multiplyScalar(dim));
      }
      crowd.setMatrixAt(i, dummy.matrix);
      if (!seed.lands) return;

      shown[i].z = sunk(seed, p);
      const r = seed.lands.r * soil.scale.x;
      const x1 = soil.position.x + (seed.su - 0.5) * soil.scale.x;
      const y1 = soil.position.y + (0.5 - seed.sv) * soil.scale.y;
      const after = (p - seed.to) / 0.045;
      for (let k = 0; k < PER_SEED; k++) {
        const n = i * PER_SEED + k;
        const push = throws[n];
        const on = after > 0 && after < 1;
        dummy.position.set(x1 + push.x * r * 3 * after, y1 + r * (push.y * 7 * after - 8.5 * after * after), 0.1 + push.z * r);
        dummy.rotation.set(after * 6 * push.x, after * 5, k);
        dummy.scale.setScalar(on ? r * push.size * (1 - after ** 4) : 0);
        dummy.updateMatrix();
        crumbs.setMatrixAt(n, dummy.matrix);
      }
    });
    crowd.instanceMatrix.needsUpdate = true;
    crowd.instanceColor!.needsUpdate = true;
    crumbs.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
    return clamp(-y / DROP);
  }

  return { resize, draw };
}
