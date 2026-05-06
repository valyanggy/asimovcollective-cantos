import * as THREE from 'three';
import './styles.css';

const companies = [
  {
    name: 'Astranis',
    status: 'Early',
    check: '$1M - $3M',
    capital: '$10M+',
    ownership: 'Minority / Strategic',
    strategy: 'Constellation Build Support',
    colors: ['#efefea', '#8f9aa7', '#191a18'],
  },
  {
    name: 'Apex Space',
    status: 'Pre Seed',
    check: '$500K - $2M',
    capital: '$3M - $8M',
    ownership: '~5% - 12% Initial',
    strategy: 'Standardized Space Infra',
    colors: ['#d9dad6', '#66748a', '#151719'],
  },
  {
    name: 'Radiant',
    status: 'Pre Seed',
    check: '$1M - $3M',
    capital: '$5M - $12M',
    ownership: '~8% - 15% Initial',
    strategy: 'High Conviction',
    colors: ['#f0ece4', '#9b8c73', '#161615'],
  },
  {
    name: 'Solugen',
    status: 'Early',
    check: '$1M - $2M',
    capital: '$5M+',
    ownership: '~5% - 12% Initial',
    strategy: 'Scale Facility Expansion',
    colors: ['#d7eee8', '#5f8b83', '#121816'],
  },
  {
    name: 'Hadrian',
    status: 'Seed',
    check: '$1M - $4M',
    capital: '$8M - $18M',
    ownership: '~6% - 14% Initial',
    strategy: 'Factory Systems',
    colors: ['#efe6d7', '#9a6b4f', '#17120f'],
  },
];

const scrollState = {
  progress: 0,
  target: 0,
  active: 0,
  visibleSlots: 0,
};

const scrollEase = 0.045;
const segmentTurns = 1;
const segmentUvShear = 0;
const segmentPanelHeight = 1.84;
const sectionGap = 0;
const sectionOverlap = -0.008;
const sectionHeight = segmentPanelHeight + sectionGap - sectionOverlap;
const threadTravel = 1.77;
const shaftRadius = 1.08;
const threadLift = 0.072;
const threadRadius = shaftRadius + threadLift;
const threadRadialSegments = 960;
const threadWidthSegments = 18;
const maxWrapRepeats = 6;
const sectionsPerWrap = 4;
const maxCompanySlots = sectionsPerWrap * maxWrapRepeats;
const shaftHeight = 20.6;
const shaftCenterY = -21.45;
const shaftTopY = shaftCenterY + shaftHeight / 2;
const shaftBottomY = shaftCenterY - shaftHeight / 2;
const cameraRail = {
  top: shaftTopY + 0.18,
  bottom: shaftTopY - 1.42 - sectionHeight * (companies.length - 1) + 0.28,
};
const baseSectionRotation = Math.PI / 20;
const screenLightUv = new THREE.Vector2(0.56, 0.62);
const segmentUvScaleX = 0.96;
const segmentUvScaleY = 0.59;
const segmentUvOffsetX = 0;
const segmentUvOffsetY = 0;
const textureSettings = {
  lightIntensity: 4,
  ambientIntensity: 0.22,
  lightHeight: 0.72,
  cursorLightSize: 0.28,
  cursorLightIntensity: 1.15,
  normalStrength: 4,
  aoStrength: 1.5,
  displacementStrength: 0.143,
  turns: segmentTurns,
  threadTravel,
  uvScaleX: segmentUvScaleX,
  uvScaleY: segmentUvScaleY,
  uvOffsetX: segmentUvOffsetX,
  uvOffsetY: segmentUvOffsetY,
  repeat: 4,
  bandHeight: segmentPanelHeight,
};
const defaultTexturePaths = {
  base: '/textures/final_dual_base.png',
  ao: '/textures/final_dual_ao.png',
  normal: '/textures/final_dual_normal.png',
  displacement: '/textures/final_dual_displacement.png',
};
const textureLoader = new THREE.TextureLoader();

const companySlots = Array.from({ length: maxCompanySlots }, (_, index) => ({
  ...companies[index % companies.length],
  panelIndex: index % sectionsPerWrap,
  slotIndex: index,
  wrapIndex: Math.floor(index / sectionsPerWrap),
}));

function getVisibleSlotCount() {
  const repeatCount = Math.max(1, Math.min(maxWrapRepeats, Math.round(textureSettings.repeat)));
  return repeatCount * sectionsPerWrap;
}

const SECTION_VERTEX_SHADER = `
  varying vec2 vUv;

  uniform sampler2D uDisplacementMap;
  uniform bool uHasDisplacement;
  uniform float uDisplacementStrength;
  uniform float uUvShear;
  uniform float uUvScaleX;
  uniform float uUvScaleY;
  uniform float uUvOffsetX;
  uniform float uUvOffsetY;
  uniform float uBandHeightDelta;

  vec2 getTextureUv(vec2 uv) {
    float x = (uv.x - 0.5) * uUvScaleX + 0.5 + uUvOffsetX;
    float y = (uv.y - 0.5) * uUvScaleY + 0.5 + uUvOffsetY + (uv.x - 0.5) * uUvShear;
    return vec2(clamp(x, 0.0, 1.0), clamp(y, 0.0, 1.0));
  }

  void main() {
    vUv = uv;
    vec3 displacedPosition = position;
    displacedPosition.y += (uv.y - 0.5) * uBandHeightDelta;
    vec2 textureUv = getTextureUv(uv);

    if (uHasDisplacement) {
      vec4 displacement = texture2D(uDisplacementMap, textureUv);
      float height = displacement.r;
      displacedPosition += normal * ((height - 0.5) * uDisplacementStrength);
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedPosition, 1.0);
  }
`;

const SECTION_FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D uBase;
  uniform sampler2D uAoMap;
  uniform sampler2D uNormalMap;

  uniform bool uHasBase;
  uniform bool uHasAo;
  uniform bool uHasNormal;

  uniform vec2 uLightScreen;
  uniform vec2 uResolution;
  uniform float uTime;

  uniform float uLightIntensity;
  uniform vec3 uLightColor;
  uniform float uAmbientIntensity;
  uniform float uLightHeight;

  uniform float uCursorLightSize;
  uniform float uCursorLightIntensity;
  uniform vec3 uCursorLightColor;

  uniform float uNormalStrength;
  uniform float uAoStrength;
  uniform float uAspect;
  uniform float uUvShear;
  uniform float uUvScaleX;
  uniform float uUvScaleY;
  uniform float uUvOffsetX;
  uniform float uUvOffsetY;

  varying vec2 vUv;

  vec2 getTextureUv(vec2 uv) {
    float x = (uv.x - 0.5) * uUvScaleX + 0.5 + uUvOffsetX;
    float y = (uv.y - 0.5) * uUvScaleY + 0.5 + uUvOffsetY + (uv.x - 0.5) * uUvShear;
    return vec2(clamp(x, 0.0, 1.0), clamp(y, 0.0, 1.0));
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 textureUv = getTextureUv(vUv);
    vec4 sampledBase = uHasBase ? texture2D(uBase, textureUv) : vec4(vec3(0.12), 1.0);
    vec4 sampledAo = uHasAo ? texture2D(uAoMap, textureUv) : vec4(1.0);
    vec4 baseColor = vec4(sampledBase.rgb, 1.0);
    float ao = sampledAo.r;

    vec2 screenUv = gl_FragCoord.xy / uResolution;
    float screenAspect = uResolution.x / uResolution.y;
    vec2 aspectUv = vec2(screenUv.x * screenAspect, screenUv.y);
    vec2 aspectLight = vec2(uLightScreen.x * screenAspect, uLightScreen.y);
    float baseDist = distance(aspectUv, aspectLight);

    float innerGlow = smoothstep(uCursorLightSize, 0.0, baseDist) * uCursorLightIntensity;

    vec3 result = baseColor.rgb;

    if (uHasNormal) {
      vec4 sampledNormal = texture2D(uNormalMap, textureUv);
      vec3 normal = sampledNormal.rgb * 2.0 - 1.0;
      normal.xy *= uNormalStrength;
      normal = normalize(normal);

      vec3 lightDir = normalize(vec3(
        (uLightScreen.x - screenUv.x) * screenAspect,
        uLightScreen.y - screenUv.y,
        uLightHeight
      ));

      float diff = max(dot(normal, lightDir), 0.0);
      vec3 viewDir = vec3(0.0, 0.0, 1.0);
      vec3 halfDir = normalize(lightDir + viewDir);
      float spec = pow(max(dot(normal, halfDir), 0.0), 32.0);
      float atten = 1.0 / (1.0 + baseDist * 2.0);

      vec3 lighting = uLightColor * (diff * uLightIntensity * atten + spec * 0.55 * atten);
      lighting += vec3(uAmbientIntensity) + uCursorLightColor * innerGlow * 0.28;
      result *= lighting;
    } else {
      result *= vec3(uAmbientIntensity + innerGlow * 0.22);
    }

    result *= mix(1.0, ao, uAoStrength);

    vec3 finalColor = result + innerGlow * uCursorLightColor * 0.04;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const app = document.querySelector('#app');
app.innerHTML = `
  <main class="experience">
    <div class="brand">CANTOS</div>
    <canvas class="scene" aria-label="3D pillar prototype"></canvas>
    <section class="cards" aria-label="Company details">
      ${companySlots.map((company, index) => renderCard(company, index)).join('')}
    </section>
    <aside class="texture-lab" aria-label="Texture lab">
      <div class="texture-lab__header">
        <strong>Texture Lab</strong>
        <span>all sections</span>
      </div>
      <label class="texture-lab__upload">
        <span>Base</span>
        <input type="file" accept="image/*" data-texture-upload="base" />
      </label>
      <label class="texture-lab__upload">
        <span>AO</span>
        <input type="file" accept="image/*" data-texture-upload="ao" />
      </label>
      <label class="texture-lab__upload">
        <span>Normal</span>
        <input type="file" accept="image/*" data-texture-upload="normal" />
      </label>
      <label class="texture-lab__upload">
        <span>Displace</span>
        <input type="file" accept="image/*" data-texture-upload="displacement" />
      </label>
      <label class="texture-lab__slider">
        <span>Light <output data-texture-readout="lightIntensity">${textureSettings.lightIntensity.toFixed(2)}</output></span>
        <input type="range" min="0" max="4" step="0.01" value="${textureSettings.lightIntensity}" data-texture-setting="lightIntensity" />
      </label>
      <label class="texture-lab__slider">
        <span>Normals <output data-texture-readout="normalStrength">${textureSettings.normalStrength.toFixed(2)}</output></span>
        <input type="range" min="0" max="4" step="0.01" value="${textureSettings.normalStrength}" data-texture-setting="normalStrength" />
      </label>
      <label class="texture-lab__slider">
        <span>AO <output data-texture-readout="aoStrength">${textureSettings.aoStrength.toFixed(2)}</output></span>
        <input type="range" min="0" max="1.5" step="0.01" value="${textureSettings.aoStrength}" data-texture-setting="aoStrength" />
      </label>
      <label class="texture-lab__slider">
        <span>Displace <output data-texture-readout="displacementStrength">${textureSettings.displacementStrength.toFixed(3)}</output></span>
        <input type="range" min="0" max="0.22" step="0.001" value="${textureSettings.displacementStrength}" data-texture-setting="displacementStrength" />
      </label>
      <label class="texture-lab__slider">
        <span>Band H <output data-texture-readout="bandHeight">${textureSettings.bandHeight.toFixed(2)}</output></span>
        <input type="range" min="0.4" max="4" step="0.01" value="${textureSettings.bandHeight}" data-texture-setting="bandHeight" />
      </label>
      <label class="texture-lab__slider">
        <span>Turns <output data-texture-readout="turns">${textureSettings.turns.toFixed(2)}</output></span>
        <input type="range" min="1" max="24" step="0.25" value="${textureSettings.turns}" data-texture-setting="turns" />
      </label>
      <label class="texture-lab__slider">
        <span>Thread H <output data-texture-readout="threadTravel">${textureSettings.threadTravel.toFixed(2)}</output></span>
        <input type="range" min="0.2" max="18" step="0.01" value="${textureSettings.threadTravel}" data-texture-setting="threadTravel" />
      </label>
      <label class="texture-lab__slider">
        <span>UV X <output data-texture-readout="uvScaleX">${textureSettings.uvScaleX.toFixed(2)}</output></span>
        <input type="range" min="0.1" max="8" step="0.01" value="${textureSettings.uvScaleX}" data-texture-setting="uvScaleX" />
      </label>
      <label class="texture-lab__slider">
        <span>UV X Off <output data-texture-readout="uvOffsetX">${textureSettings.uvOffsetX.toFixed(2)}</output></span>
        <input type="range" min="-1" max="1" step="0.01" value="${textureSettings.uvOffsetX}" data-texture-setting="uvOffsetX" />
      </label>
      <label class="texture-lab__slider">
        <span>UV Y <output data-texture-readout="uvScaleY">${textureSettings.uvScaleY.toFixed(2)}</output></span>
        <input type="range" min="0.1" max="4" step="0.01" value="${textureSettings.uvScaleY}" data-texture-setting="uvScaleY" />
      </label>
      <label class="texture-lab__slider">
        <span>UV Y Off <output data-texture-readout="uvOffsetY">${textureSettings.uvOffsetY.toFixed(2)}</output></span>
        <input type="range" min="-1" max="1" step="0.01" value="${textureSettings.uvOffsetY}" data-texture-setting="uvOffsetY" />
      </label>
      <label class="texture-lab__slider">
        <span>Repeat <output data-texture-readout="repeat">${textureSettings.repeat.toFixed(0)}</output></span>
        <input type="range" min="1" max="${maxWrapRepeats}" step="1" value="${textureSettings.repeat}" data-texture-setting="repeat" />
      </label>
      <label class="texture-lab__slider">
        <span>Spread <output data-texture-readout="cursorLightSize">${textureSettings.cursorLightSize.toFixed(2)}</output></span>
        <input type="range" min="0.1" max="1.5" step="0.01" value="${textureSettings.cursorLightSize}" data-texture-setting="cursorLightSize" />
      </label>
    </aside>
    <div class="progress" aria-hidden="true">
      <div class="progress__bar"></div>
    </div>
  </main>
  <div class="scroll-space" aria-hidden="true"></div>
`;

function renderCard(company, index) {
  return `
    <article class="company-card ${index === 0 ? 'is-active' : ''}" data-card="${index}">
      <button class="company-card__jump" data-jump="${index}" aria-label="Focus ${company.name}">
        <span>${company.name}</span>
        <span class="arrow">${String(index + 1).padStart(2, '0')}</span>
      </button>
      <dl>
        <div>
          <dt>Wrap</dt>
          <dd>${company.wrapIndex + 1} / Panel ${company.panelIndex + 1}</dd>
        </div>
        <div>
          <dt>Entry Point</dt>
          <dd>${company.status}</dd>
        </div>
        <div>
          <dt>Initial Check Size</dt>
          <dd>${company.check}</dd>
        </div>
        <div>
          <dt>Total Capital</dt>
          <dd>${company.capital}</dd>
        </div>
        <div>
          <dt>Ownership</dt>
          <dd>${company.ownership}</dd>
        </div>
        <div>
          <dt>Follow-on</dt>
          <dd>${company.strategy}</dd>
        </div>
      </dl>
    </article>
  `;
}

const canvas = document.querySelector('.scene');
const progressBar = document.querySelector('.progress__bar');
const cardsContainer = document.querySelector('.cards');
const cards = [...document.querySelectorAll('.company-card')];
const jumpButtons = [...document.querySelectorAll('[data-jump]')];
const textureUploads = [...document.querySelectorAll('[data-texture-upload]')];
const textureSliders = [...document.querySelectorAll('[data-texture-setting]')];
const textureReadouts = [...document.querySelectorAll('[data-texture-readout]')];

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x020307, 0.032);

const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, cameraRail.top, 9.5);

const root = new THREE.Group();
scene.add(root);

const pillar = new THREE.Group();
root.add(pillar);

const shaft = new THREE.Mesh(
  new THREE.CylinderGeometry(shaftRadius, shaftRadius, shaftHeight, 96, 1, true),
  new THREE.MeshStandardMaterial({
    color: 0x33322c,
    metalness: 0.62,
    roughness: 0.58,
    envMapIntensity: 0.4,
  }),
);
shaft.position.y = shaftCenterY;
pillar.add(shaft);

const top = new THREE.Group();
top.position.y = shaftTopY + 0.58;
pillar.add(top);
addCylinder(top, 1.58, 0.28, 0x9d9a8d, 0);
addCylinder(top, 1.38, 0.38, 0x555249, -0.34);
addCylinder(top, 1.22, 0.18, 0x827f72, -0.66);
addCylinder(top, 1.08, 0.16, 0x38362f, -0.86);

const base = new THREE.Group();
base.position.y = shaftBottomY - 0.24;
pillar.add(base);
addCylinder(base, 1.2, 0.16, 0x504d44, 0);
addCylinder(base, 1.38, 0.24, 0x8a867a, -0.18);

const ribbonGroup = new THREE.Group();
ribbonGroup.position.y = shaftTopY - 1.42;
pillar.add(ribbonGroup);

const sections = [];
const defaultTextures = loadDefaultTextures(defaultTexturePaths);

let currentThreadTurns = textureSettings.turns;
let currentThreadTravel = textureSettings.threadTravel;
let threadGeometry = makeThreadRibbon({
  radius: threadRadius,
  turns: currentThreadTurns,
  travel: currentThreadTravel,
  width: segmentPanelHeight,
  radialSegments: threadRadialSegments,
  widthSegments: threadWidthSegments,
});
const threadMaterial = createSectionMaterial({
  base: defaultTextures.base,
  ao: defaultTextures.ao,
  normal: defaultTextures.normal,
  displacement: defaultTextures.displacement,
});

for (let index = 0; index < maxWrapRepeats; index += 1) {
  const thread = new THREE.Mesh(threadGeometry, threadMaterial);
  thread.position.y = -index * currentThreadTravel;
  thread.frustumCulled = false;
  thread.userData.textureSlots = {
    base: defaultTextures.base,
    ao: defaultTextures.ao,
    normal: defaultTextures.normal,
    displacement: defaultTextures.displacement,
  };
  ribbonGroup.add(thread);
  sections.push(thread);
}

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(14, 160),
  new THREE.MeshBasicMaterial({
    color: 0x075bd9,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = shaftBottomY - 0.44;
floor.scale.z = 0.32;
scene.add(floor);

const floorGlow = new THREE.Mesh(
  new THREE.RingGeometry(5.2, 10.5, 160),
  new THREE.MeshBasicMaterial({
    color: 0x168bff,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
    depthWrite: false,
  }),
);
floorGlow.rotation.x = -Math.PI / 2;
floorGlow.position.y = shaftBottomY - 0.4;
floorGlow.scale.z = 0.22;
scene.add(floorGlow);

scene.add(new THREE.HemisphereLight(0xaeb7c7, 0x060708, 1.25));

const keyLight = new THREE.DirectionalLight(0xffffff, 4.2);
keyLight.position.set(-3.2, 3.7, 5);
scene.add(keyLight);

const rimLight = new THREE.PointLight(0x2f8cff, 4.8, 12);
rimLight.position.set(3.5, -0.4, 3.3);
scene.add(rimLight);

const fillLight = new THREE.PointLight(0xd7d0bd, 2.2, 8);
fillLight.position.set(-2.8, 1.2, 2);
scene.add(fillLight);

const clock = new THREE.Clock();

function addCylinder(group, radius, height, color, y) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 96),
    new THREE.MeshStandardMaterial({
      color,
      metalness: 0.7,
      roughness: 0.48,
    }),
  );
  mesh.position.y = y;
  group.add(mesh);
  return mesh;
}

function makeThreadRibbon({ radius, turns, travel, width, radialSegments, widthSegments }) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= radialSegments; i += 1) {
    const u = i / radialSegments;
    const angle = u * turns * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const centerY = -u * travel;

    for (let j = 0; j <= widthSegments; j += 1) {
      const v = j / widthSegments;
      positions.push(x, centerY + (v - 0.5) * width, z);
      normals.push(Math.cos(angle), 0, Math.sin(angle));
      uvs.push(u, v);
    }
  }

  const row = widthSegments + 1;
  for (let i = 0; i < radialSegments; i += 1) {
    for (let j = 0; j < widthSegments; j += 1) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = (i + 1) * row + j + 1;
      const d = i * row + j + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

function loadDefaultTextures(paths) {
  return Object.fromEntries(
    Object.entries(paths).map(([key, path]) => {
      const texture = createFallbackTexture(key);
      textureLoader.load(path, (loadedTexture) => {
        loadedTexture.colorSpace = key === 'base' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        configureTexture(loadedTexture);
        sections.forEach((section) => {
          applyTextureToSection(section, key, loadedTexture);
        });
      });
      return [key, texture];
    }),
  );
}

function createFallbackTexture(key) {
  const canvas = document.createElement('canvas');
  canvas.width = 2;
  canvas.height = 2;
  const ctx = canvas.getContext('2d');
  const value = key === 'normal' ? '#8080ff' : key === 'ao' ? '#ffffff' : key === 'displacement' ? '#808080' : '#1c1b18';
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 2, 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = key === 'base' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  configureTexture(texture);
  return texture;
}

function configureTexture(texture) {
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function createSectionMaterial({ base = null, ao = null, normal = null, displacement = null } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: SECTION_VERTEX_SHADER,
    fragmentShader: SECTION_FRAGMENT_SHADER,
    uniforms: {
      uBase: { value: base },
      uAoMap: { value: ao },
      uNormalMap: { value: normal },
      uDisplacementMap: { value: displacement },
      uHasBase: { value: !!base },
      uHasAo: { value: !!ao },
      uHasNormal: { value: !!normal },
      uHasDisplacement: { value: !!displacement },
      uLightScreen: { value: screenLightUv.clone() },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uTime: { value: 0 },
      uLightIntensity: { value: textureSettings.lightIntensity },
      uLightColor: { value: new THREE.Vector3(1, 1, 1) },
      uAmbientIntensity: { value: textureSettings.ambientIntensity },
      uLightHeight: { value: textureSettings.lightHeight },
      uCursorLightSize: { value: textureSettings.cursorLightSize },
      uCursorLightIntensity: { value: textureSettings.cursorLightIntensity },
      uCursorLightColor: { value: new THREE.Vector3(0.9, 0.96, 1) },
      uNormalStrength: { value: textureSettings.normalStrength },
      uAoStrength: { value: textureSettings.aoStrength },
      uDisplacementStrength: { value: textureSettings.displacementStrength },
      uAspect: { value: 2.0 },
      uUvShear: { value: segmentUvShear },
      uUvScaleX: { value: textureSettings.uvScaleX },
      uUvScaleY: { value: textureSettings.uvScaleY },
      uUvOffsetX: { value: textureSettings.uvOffsetX },
      uUvOffsetY: { value: textureSettings.uvOffsetY },
      uBandHeightDelta: { value: textureSettings.bandHeight - segmentPanelHeight },
    },
    side: THREE.DoubleSide,
    transparent: false,
  });
}

function loadTextureFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const texture = new THREE.Texture(image);
        texture.colorSpace = THREE.NoColorSpace;
        resolve(configureTexture(texture));
      };
      image.onerror = reject;
      image.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function getActiveSection() {
  return sections[scrollState.active] ?? sections[0];
}

function applyTextureToAllSections(slot, texture) {
  sections.forEach((section) => {
    applyTextureToSection(section, slot, texture);
  });
}

function applyTextureToSection(section, slot, texture) {
  if (!section?.material?.uniforms) return;
  const uniformNameBySlot = {
    base: 'uBase',
    ao: 'uAoMap',
    normal: 'uNormalMap',
    displacement: 'uDisplacementMap',
  };
  const hasNameBySlot = {
    base: 'uHasBase',
    ao: 'uHasAo',
    normal: 'uHasNormal',
    displacement: 'uHasDisplacement',
  };
  const uniformName = uniformNameBySlot[slot];
  const hasName = hasNameBySlot[slot];
  if (!uniformName || !hasName) return;
  if (slot === 'base') {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
  }
  section.userData.textureSlots[slot] = texture;
  section.material.uniforms[uniformName].value = texture;
  section.material.uniforms[hasName].value = !!texture;
}

function syncTextureSettings() {
  sections.forEach((section) => {
    const uniforms = section.material?.uniforms;
    if (!uniforms) return;
    uniforms.uLightIntensity.value = textureSettings.lightIntensity;
    uniforms.uAmbientIntensity.value = textureSettings.ambientIntensity;
    uniforms.uLightHeight.value = textureSettings.lightHeight;
    uniforms.uCursorLightSize.value = textureSettings.cursorLightSize;
    uniforms.uCursorLightIntensity.value = textureSettings.cursorLightIntensity;
    uniforms.uNormalStrength.value = textureSettings.normalStrength;
    uniforms.uAoStrength.value = textureSettings.aoStrength;
    uniforms.uDisplacementStrength.value = textureSettings.displacementStrength;
    uniforms.uUvScaleX.value = textureSettings.uvScaleX;
    uniforms.uUvScaleY.value = textureSettings.uvScaleY;
    uniforms.uUvOffsetX.value = textureSettings.uvOffsetX;
    uniforms.uUvOffsetY.value = textureSettings.uvOffsetY;
    uniforms.uBandHeightDelta.value = textureSettings.bandHeight - segmentPanelHeight;
  });
  syncThreadTurns();
  syncWrapRepeats();
}

function syncThreadTurns() {
  const turnsChanged = Math.abs(textureSettings.turns - currentThreadTurns) >= 0.001;
  const travelChanged = Math.abs(textureSettings.threadTravel - currentThreadTravel) >= 0.001;
  if (!turnsChanged && !travelChanged) return;
  const previousGeometry = threadGeometry;
  currentThreadTurns = textureSettings.turns;
  currentThreadTravel = textureSettings.threadTravel;
  threadGeometry = makeThreadRibbon({
    radius: threadRadius,
    turns: currentThreadTurns,
    travel: currentThreadTravel,
    width: segmentPanelHeight,
    radialSegments: threadRadialSegments,
    widthSegments: threadWidthSegments,
  });
  sections.forEach((section, index) => {
    section.geometry = threadGeometry;
    section.position.y = -index * currentThreadTravel;
  });
  previousGeometry.dispose();
}

function syncWrapRepeats() {
  const visibleWraps = Math.max(1, Math.min(maxWrapRepeats, Math.round(textureSettings.repeat)));
  sections.forEach((section, index) => {
    section.visible = index < visibleWraps;
  });
  const visibleSlots = getVisibleSlotCount();
  cards.forEach((card, index) => {
    card.classList.toggle('is-visible-slot', index < visibleSlots);
  });
  scrollState.visibleSlots = visibleSlots;
  syncCardsRail();
}

function updateTextureReadouts() {
  textureReadouts.forEach((readout) => {
    const key = readout.dataset.textureReadout;
    const value = textureSettings[key];
    if (typeof value !== 'number') return;
    readout.value = key === 'displacementStrength'
      ? value.toFixed(3)
      : key === 'repeat'
        ? String(Math.round(value))
        : value.toFixed(2);
    readout.textContent = readout.value;
  });
}

function updateScroll() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  scrollState.target = maxScroll > 0 ? window.scrollY / maxScroll : 0;
}

function setActiveCompany(index) {
  const visibleSlots = getVisibleSlotCount();
  const didChange = index !== scrollState.active || visibleSlots !== scrollState.visibleSlots;
  if (!didChange) return;
  scrollState.active = index;
  scrollState.visibleSlots = visibleSlots;
  cards.forEach((card, cardIndex) => {
    const isVisibleSlot = cardIndex < visibleSlots;
    card.classList.toggle('is-active', cardIndex === index);
    card.classList.toggle('is-visible-slot', isVisibleSlot);
  });
  requestAnimationFrame(() => syncCardsRail(index));
}

function syncCardsRail(index = scrollState.active) {
  const activeCard = cards[index];
  if (!cardsContainer || !activeCard) return;
  const cardCenter = activeCard.offsetTop + activeCard.offsetHeight / 2;
  const viewportCenter = window.innerHeight * 0.5;
  cardsContainer.style.transform = `translateY(${viewportCenter - cardCenter}px)`;
}

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  scrollState.progress += (scrollState.target - scrollState.progress) * scrollEase;

  const visibleSlots = getVisibleSlotCount();
  const maxSlotIndex = Math.max(visibleSlots - 1, 1);
  const sectionProgress = scrollState.progress * maxSlotIndex;
  const viewedSection = Math.min(visibleSlots - 1, Math.floor(sectionProgress));
  const sectionLocalProgress = sectionProgress - viewedSection;
  const slotTravel = textureSettings.threadTravel / sectionsPerWrap;
  const currentBandY = shaftTopY - 1.42 - (viewedSection + sectionLocalProgress) * slotTravel;
  const cameraY = currentBandY + 0.72;
  const cameraDrift = Math.sin(scrollState.progress * Math.PI) * 0.45;
  camera.position.y = cameraY;
  camera.position.x = cameraDrift;
  camera.lookAt(0, currentBandY, 0);

  const syncedRotation = baseSectionRotation - sectionProgress * Math.PI * 2;

  sections.forEach((section) => {
    section.rotation.y = syncedRotation;

    const uniforms = section.material?.uniforms;
    if (uniforms) {
      uniforms.uTime.value = elapsed;
      uniforms.uLightScreen.value.copy(screenLightUv);
    }
  });
  pillar.rotation.y = 0;
  pillar.position.y = Math.sin(elapsed * 0.55) * 0.02;
  root.rotation.x = Math.sin(elapsed * 0.28) * 0.018;

  keyLight.position.set(camera.position.x - 3.2, camera.position.y + 2.6, camera.position.z - 4.5);
  rimLight.position.set(camera.position.x + 3.4, camera.position.y - 0.7, camera.position.z - 5.8);
  fillLight.position.set(camera.position.x - 2.6, camera.position.y + 0.8, camera.position.z - 6.5);

  const active = Math.min(
    visibleSlots - 1,
    Math.max(0, Math.round(scrollState.progress * maxSlotIndex)),
  );
  setActiveCompany(active);
  progressBar.style.transform = `scaleX(${scrollState.progress})`;

  renderer.render(scene, camera);
}

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  const drawingBufferSize = new THREE.Vector2();
  renderer.getDrawingBufferSize(drawingBufferSize);
  sections.forEach((section) => {
    const uniforms = section.material?.uniforms;
    if (!uniforms) return;
    uniforms.uResolution.value.copy(drawingBufferSize);
    uniforms.uAspect.value = camera.aspect;
  });
  syncCardsRail();

  if (window.innerWidth < 760) {
    camera.position.z = 11.7;
    root.scale.setScalar(0.82);
  } else {
    camera.position.z = 9.5;
    root.scale.setScalar(1);
  }
}

window.addEventListener('scroll', updateScroll, { passive: true });
window.addEventListener('resize', resize);
jumpButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const index = Number(button.dataset.jump);
    const visibleSlots = getVisibleSlotCount();
    if (index >= visibleSlots) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const target = maxScroll * (index / Math.max(visibleSlots - 1, 1));
    window.scrollTo({ top: target, behavior: 'smooth' });
  });
});
textureUploads.forEach((input) => {
  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    const slot = input.dataset.textureUpload;
    input.closest('.texture-lab__upload')?.classList.add('is-loading');
    try {
      const texture = await loadTextureFromFile(file);
      applyTextureToAllSections(slot, texture);
      input.closest('.texture-lab__upload')?.classList.add('is-loaded');
    } finally {
      input.closest('.texture-lab__upload')?.classList.remove('is-loading');
      input.value = '';
    }
  });
});
textureSliders.forEach((input) => {
  input.addEventListener('input', () => {
    textureSettings[input.dataset.textureSetting] = Number(input.value);
    syncTextureSettings();
    updateTextureReadouts();
  });
});

resize();
updateScroll();
syncTextureSettings();
updateTextureReadouts();
animate();
