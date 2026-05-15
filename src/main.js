import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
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

const prototypeVersions = [
  {
    number: '2',
    label: '05.11',
    isActive: true,
    rotateCaps: true,
    rotateShaft: true,
    wrapUsesSceneLights: true,
  },
  {
    number: '1',
    label: 'Week of 05.08',
    isActive: false,
    rotateCaps: false,
    rotateShaft: false,
    wrapUsesSceneLights: false,
  },
];
let activeVersionIndex = Math.max(0, prototypeVersions.findIndex((version) => version.isActive));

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
const shaftRadius = 1.001;
const threadLift = -0.251;
const threadRadius = shaftRadius + threadLift;
const threadRadialSegments = 960;
const threadWidthSegments = 18;
const helixDirection = -1;
const maxWrapRepeats = 6;
const sectionsPerWrap = 4;
const maxCompanySlots = sectionsPerWrap * maxWrapRepeats;
let activeWrapCount = 1;
const shaftHeight = 20.6;
const shaftCenterY = -21.45;
const shaftTopY = shaftCenterY + shaftHeight / 2;
const shaftBottomY = shaftCenterY - shaftHeight / 2;
const capSeatOverlap = 1.25;
const ribbonBaseY = shaftTopY - 1.42;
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
  lightIntensity: 10,
  lightX: 0.53,
  lightY: 0.6,
  lightBlend: 0.5,
  ambientIntensity: 0.22,
  lightHeight: 0.72,
  specularIntensity: 0.42,
  specularPower: 42,
  fresnelIntensity: 0.08,
  cursorLightSize: 0.28,
  cursorLightIntensity: 1.15,
  normalStrength: 1.58,
  aoStrength: 1.5,
  displacementStrength: 0.11,
  turns: segmentTurns,
  threadTravel,
  cameraTravelScale: 3.78,
  uvScaleX: segmentUvScaleX,
  uvScaleY: 0.62,
  uvOffsetX: -0.51,
  uvOffsetY: 0.21,
  repeat: 1,
  bandHeight: 1.82,
};

const sceneSettings = {
  cameraX: 0,
  cameraYOffset: 0,
  cameraZ: 7.82,
  cameraFov: 47,
  keyIntensity: 2.51,
  keyX: 2.47,
  keyY: -3.78,
  keyZ: 0.89,
  keyWidth: 7.68,
  keyHeight: 6.02,
  focusIntensity: 2.2,
  focusX: 4,
  focusY: -2.17,
  focusZ: 7.82,
  focusAngle: 0.8,
  focusSoftness: 0.96,
  focusDistance: 20,
  rimIntensity: 9.11,
  rimX: -3.7,
  rimY: -0.85,
  rimZ: -5.8,
  fillIntensity: 8,
  fillX: 1.49,
  fillY: -0.5,
  fillZ: -6.42,
  capScale: 2.49,
  topCapY: -2.89,
  bottomCapY: 9.39,
  shaftDiameterScale: .7,
  shaftHeightScale: .53,
  shaftYOffset: 4.69,
  ribbonYOffset: -0.61,
  pillarMetalness: 0.91,
  pillarRoughness: 0.64,
  pillarNormalScale: 0.8,
  pillarDisplacementScale: 0.023,
  pillarDisplacementBias: 0.03,
  pillarAoIntensity: 0.55,
  pillarTint: 0.8,
  pillarGlow: 0,
  pillarUvSize: 0.34,
  pillarMapRepeatX: 1,
  pillarMapRepeatY: 3,
  pillarDoubleSide: 1,
};

const defaultTexturePaths = {
  base: '/textures/base.png',
  ao: '/textures/ao.png',
  normal: '/textures/normal.png',
  displacement: '/textures/displacement.png',
};

const pillarTexturePaths = {
  base: '/textures/erased_shaft_base.png',
  ao: '/textures/erased_shaft_ao.png',
  normal: '/textures/erased_shaft_normal.png',
  displacement: '/textures/erased_shaft_displacement.png',
};

const versionSnapshots = [
  {
    texturePaths: { ...defaultTexturePaths },
    textureSettings: { ...textureSettings },
    sceneSettings: { ...sceneSettings },
  },
  {
    texturePaths: {
      base: '/textures/final_dual_base.png',
      ao: '/textures/final_dual_ao.png',
      normal: '/textures/final_dual_normal.png',
      displacement: '/textures/final_dual_displacement.png',
    },
    textureSettings: {
      ...textureSettings,
      lightIntensity: 5,
      lightX: 0.56,
      lightY: 0.62,
      lightBlend: 0,
      repeat: 5,
    },
    sceneSettings: {
      ...sceneSettings,
      capScale: 1.63,
      topCapY: -1.41,
      bottomCapY: 9.31,
      shaftDiameterScale: 0.7,
      shaftHeightScale: 0.53,
      shaftYOffset: 4.47,
      ribbonYOffset: 0,
      pillarMetalness: 0.72,
      pillarRoughness: 0.52,
      pillarNormalScale: 0.8,
      pillarDisplacementScale: 0.026,
      pillarDisplacementBias: 0,
      pillarAoIntensity: 0.55,
      pillarTint: 1.25,
      pillarGlow: 0.04,
      pillarUvSize: 1,
      pillarMapRepeatX: 1,
      pillarMapRepeatY: 3,
    },
  },
];
const capModelPath = '/models/cantos-cap.glb';
const textureLoader = new THREE.TextureLoader();
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('/draco/');
dracoLoader.setDecoderConfig({ type: 'wasm' });
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

const companySlots = Array.from({ length: maxCompanySlots }, (_, index) => ({
  ...companies[index % companies.length],
  panelIndex: index % sectionsPerWrap,
  slotIndex: index,
  wrapIndex: Math.floor(index / sectionsPerWrap),
}));

function getVisibleSlotCount() {
  return Math.max(1, Math.min(maxWrapRepeats, activeWrapCount)) * sectionsPerWrap;
}

const SECTION_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vViewPosition;
  varying vec3 vViewNormal;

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

    vec4 mvPosition = modelViewMatrix * vec4(displacedPosition, 1.0);
    vViewPosition = mvPosition.xyz;
    vViewNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPosition;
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
  uniform float uLightBlend;
  uniform vec3 uLightColor;
  uniform float uAmbientIntensity;
  uniform float uLightHeight;
  uniform float uSpecularIntensity;
  uniform float uSpecularPower;
  uniform float uFresnelIntensity;
  uniform vec3 uKeyLightViewPosition;
  uniform vec3 uRimLightViewPosition;
  uniform vec3 uFillLightViewPosition;
  uniform float uKeyLightIntensity;
  uniform float uRimLightIntensity;
  uniform float uFillLightIntensity;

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
  varying vec3 vViewPosition;
  varying vec3 vViewNormal;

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

  vec3 getMappedNormal(vec3 tangentNormal) {
    vec3 q1 = dFdx(vViewPosition);
    vec3 q2 = dFdy(vViewPosition);
    vec2 st1 = dFdx(vUv);
    vec2 st2 = dFdy(vUv);

    vec3 N = normalize(vViewNormal);
    vec3 T = normalize(q1 * st2.t - q2 * st1.t);
    T = normalize(T - N * dot(N, T));
    vec3 B = normalize(cross(N, T));

    return normalize(mat3(T, B, N) * tangentNormal);
  }

  vec3 applySceneLight(
    vec3 lightPosition,
    vec3 lightColor,
    float intensity,
    vec3 normal,
    vec3 viewDir,
    float specScale
  ) {
    vec3 toLight = lightPosition - vViewPosition;
    float dist = length(toLight);
    vec3 lightDir = normalize(toLight);
    float diff = max(dot(normal, lightDir), 0.0);
    vec3 halfDir = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfDir), 0.0), uSpecularPower);
    float atten = 1.0 / (1.0 + dist * 0.08 + dist * dist * 0.006);
    return lightColor * intensity * atten * (diff * 0.42 + spec * uSpecularIntensity * specScale);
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
    vec3 normal = normalize(vViewNormal);

    if (uHasNormal) {
      vec4 sampledNormal = texture2D(uNormalMap, textureUv);
      vec3 tangentNormal = sampledNormal.rgb * 2.0 - 1.0;
      tangentNormal.xy *= uNormalStrength;
      tangentNormal = normalize(tangentNormal);
      normal = getMappedNormal(tangentNormal);
    }

    vec3 lightDir = normalize(vec3(
      (uLightScreen.x - screenUv.x) * screenAspect,
      uLightScreen.y - screenUv.y,
      uLightHeight
    ));

    float diff = max(dot(normal, lightDir), 0.0);
    vec3 viewDir = normalize(-vViewPosition);
    vec3 halfDir = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfDir), 0.0), uSpecularPower);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
    float atten = 1.0 / (1.0 + baseDist * 2.15);

    vec3 shaderLighting = vec3(uAmbientIntensity);
    shaderLighting += uLightColor * (diff * uLightIntensity * 0.62 * atten);
    shaderLighting += uLightColor * (spec * uSpecularIntensity * atten);
    shaderLighting += uLightColor * innerGlow * 0.12;
    shaderLighting += uLightColor * fresnel * uFresnelIntensity;

    vec3 sceneLighting = vec3(uAmbientIntensity);
    sceneLighting += applySceneLight(uKeyLightViewPosition, vec3(1.0), uKeyLightIntensity, normal, viewDir, 0.65);
    sceneLighting += applySceneLight(uRimLightViewPosition, vec3(0.22, 0.52, 1.0), uRimLightIntensity, normal, viewDir, 1.2);
    sceneLighting += applySceneLight(uFillLightViewPosition, vec3(1.0, 0.76, 0.46), uFillLightIntensity, normal, viewDir, 0.45);
    sceneLighting += vec3(1.0) * fresnel * uFresnelIntensity * 0.18;

    vec3 lighting = mix(shaderLighting, sceneLighting, uLightBlend);
    result *= lighting;

    result *= mix(1.0, ao, uAoStrength);

    vec3 finalColor = result + innerGlow * uLightColor * 0.025 * (1.0 - uLightBlend);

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
    <aside class="texture-lab draggable-panel" aria-label="Texture lab">
      <div class="texture-lab__header draggable-panel__handle">
        <strong>Texture Lab</strong>
        <span data-wrap-count-label>${activeWrapCount} wrap</span>
        <button class="panel-toggle" type="button" data-panel-toggle="texture" aria-label="Minimize Texture Lab" aria-expanded="true">−</button>
      </div>
      <div class="panel-body" data-panel-body="texture">
        <div class="texture-lab__wraps">
          ${renderWrapTextureUploads()}
        </div>
        <label class="texture-lab__slider">
        <span>Light <output data-texture-readout="lightIntensity">${textureSettings.lightIntensity.toFixed(2)}</output></span>
        <input type="range" min="0" max="10" step="0.01" value="${textureSettings.lightIntensity}" data-texture-setting="lightIntensity" />
      </label>
      <label class="texture-lab__slider">
        <span>Light X <output data-texture-readout="lightX">${textureSettings.lightX.toFixed(2)}</output></span>
        <input type="range" min="0" max="1" step="0.01" value="${textureSettings.lightX}" data-texture-setting="lightX" />
      </label>
      <label class="texture-lab__slider">
        <span>Light Y <output data-texture-readout="lightY">${textureSettings.lightY.toFixed(2)}</output></span>
        <input type="range" min="0" max="1" step="0.01" value="${textureSettings.lightY}" data-texture-setting="lightY" />
      </label>
      <label class="texture-lab__slider">
        <span>Light Mix <output data-texture-readout="lightBlend">${textureSettings.lightBlend.toFixed(2)}</output></span>
        <input type="range" min="0" max="1" step="0.01" value="${textureSettings.lightBlend}" data-texture-setting="lightBlend" />
      </label>
      <label class="texture-lab__slider">
        <span>Ambient <output data-texture-readout="ambientIntensity">${textureSettings.ambientIntensity.toFixed(2)}</output></span>
        <input type="range" min="0" max="1" step="0.01" value="${textureSettings.ambientIntensity}" data-texture-setting="ambientIntensity" />
      </label>
      <label class="texture-lab__slider">
        <span>Light Z <output data-texture-readout="lightHeight">${textureSettings.lightHeight.toFixed(2)}</output></span>
        <input type="range" min="0.05" max="2" step="0.01" value="${textureSettings.lightHeight}" data-texture-setting="lightHeight" />
      </label>
      <label class="texture-lab__slider">
        <span>Spec <output data-texture-readout="specularIntensity">${textureSettings.specularIntensity.toFixed(2)}</output></span>
        <input type="range" min="0" max="2" step="0.01" value="${textureSettings.specularIntensity}" data-texture-setting="specularIntensity" />
      </label>
      <label class="texture-lab__slider">
        <span>Gloss <output data-texture-readout="specularPower">${textureSettings.specularPower.toFixed(0)}</output></span>
        <input type="range" min="8" max="160" step="1" value="${textureSettings.specularPower}" data-texture-setting="specularPower" />
      </label>
      <label class="texture-lab__slider">
        <span>Edge <output data-texture-readout="fresnelIntensity">${textureSettings.fresnelIntensity.toFixed(2)}</output></span>
        <input type="range" min="0" max="0.5" step="0.01" value="${textureSettings.fresnelIntensity}" data-texture-setting="fresnelIntensity" />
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
        <span>Cam Y <output data-texture-readout="cameraTravelScale">${textureSettings.cameraTravelScale.toFixed(2)}</output></span>
        <input type="range" min="0.2" max="4" step="0.01" value="${textureSettings.cameraTravelScale}" data-texture-setting="cameraTravelScale" />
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
        <span>Wraps <output data-texture-readout="repeat">${activeWrapCount}</output></span>
        <input type="range" min="1" max="${maxWrapRepeats}" step="1" value="${activeWrapCount}" data-wrap-count />
      </label>
      <label class="texture-lab__slider">
        <span>Spread <output data-texture-readout="cursorLightSize">${textureSettings.cursorLightSize.toFixed(2)}</output></span>
        <input type="range" min="0.1" max="1.5" step="0.01" value="${textureSettings.cursorLightSize}" data-texture-setting="cursorLightSize" />
      </label>
      </div>
    </aside>
    <aside class="scene-lab draggable-panel" aria-label="Scene controls">
      <div class="scene-lab__header draggable-panel__handle">
        <strong>Scene Lab</strong>
        <span>drag</span>
        <button class="panel-toggle" type="button" data-panel-toggle="scene" aria-label="Minimize Scene Lab" aria-expanded="true">−</button>
      </div>
      <div class="panel-body" data-panel-body="scene">
        <div class="scene-lab__group">
        <span class="scene-lab__group-title">Camera</span>
        ${renderSceneSlider('cameraX', 'Cam X', -4, 4, 0.01)}
        ${renderSceneSlider('cameraYOffset', 'Cam Y Off', -4, 4, 0.01)}
        ${renderSceneSlider('cameraZ', 'Cam Z', 4, 16, 0.01)}
        ${renderSceneSlider('cameraFov', 'FOV', 18, 62, 1, 0)}
      </div>
      <div class="scene-lab__group">
        <span class="scene-lab__group-title">Key Light</span>
        ${renderSceneSlider('keyIntensity', 'Key I', 0, 10, 0.01)}
        ${renderSceneSlider('keyX', 'Key X', -8, 8, 0.01)}
        ${renderSceneSlider('keyY', 'Key Y', -8, 8, 0.01)}
        ${renderSceneSlider('keyZ', 'Key Z', -10, 4, 0.01)}
        ${renderSceneSlider('keyWidth', 'Key W', 0.2, 10, 0.01)}
        ${renderSceneSlider('keyHeight', 'Key H', 0.2, 12, 0.01)}
      </div>
      <div class="scene-lab__group">
        <span class="scene-lab__group-title">Focus Spot</span>
        ${renderSceneSlider('focusIntensity', 'Focus I', 0, 12, 0.01)}
        ${renderSceneSlider('focusX', 'Focus X', -4, 4, 0.01)}
        ${renderSceneSlider('focusY', 'Focus Y', -4, 4, 0.01)}
        ${renderSceneSlider('focusZ', 'Focus Z', -2, 10, 0.01)}
        ${renderSceneSlider('focusAngle', 'Focus Size', 0.04, 0.8, 0.01)}
        ${renderSceneSlider('focusSoftness', 'Focus Soft', 0, 1, 0.01)}
        ${renderSceneSlider('focusDistance', 'Focus Dist', 1, 20, 0.01)}
      </div>
      <div class="scene-lab__group">
        <span class="scene-lab__group-title">Rim / Fill</span>
        ${renderSceneSlider('rimIntensity', 'Rim I', 0, 10, 0.01)}
        ${renderSceneSlider('rimX', 'Rim X', -8, 8, 0.01)}
        ${renderSceneSlider('rimY', 'Rim Y', -8, 8, 0.01)}
        ${renderSceneSlider('rimZ', 'Rim Z', -10, 4, 0.01)}
        ${renderSceneSlider('fillIntensity', 'Fill I', 0, 8, 0.01)}
        ${renderSceneSlider('fillX', 'Fill X', -8, 8, 0.01)}
        ${renderSceneSlider('fillY', 'Fill Y', -8, 8, 0.01)}
        ${renderSceneSlider('fillZ', 'Fill Z', -10, 4, 0.01)}
      </div>
      <div class="scene-lab__group">
        <span class="scene-lab__group-title">Pillar Mat</span>
        ${renderSceneSlider('capScale', 'Cap Scale', 0.35, 4, 0.01)}
        ${renderSceneSlider('topCapY', 'Top Cap Y', -20, 4, 0.01)}
        ${renderSceneSlider('bottomCapY', 'Bot Cap Y', -4, 20, 0.01)}
        ${renderSceneSlider('shaftDiameterScale', 'Shaft Dia', 0.35, 2.5, 0.01)}
        ${renderSceneSlider('shaftHeightScale', 'Shaft H', 0.01, 5, 0.01)}
        ${renderSceneSlider('shaftYOffset', 'Shaft Y', -4, 40, 0.01)}
        ${renderSceneSlider('ribbonYOffset', 'Ribbon Y', -8, 8, 0.01)}
        ${renderSceneSlider('pillarMetalness', 'Metal', 0, 1, 0.01)}
        ${renderSceneSlider('pillarRoughness', 'Rough', 0, 1, 0.01)}
        ${renderSceneSlider('pillarTint', 'Shaft Tint', 0.2, 3, 0.01)}
        ${renderSceneSlider('pillarGlow', 'Shaft Glow', 0, 1, 0.01)}
        ${renderSceneSlider('pillarAoIntensity', 'Shaft AO', 0, 2, 0.01)}
        ${renderSceneSlider('pillarUvSize', 'Shaft UV Size', 0.1, 4, 0.01)}
        ${renderSceneSlider('pillarMapRepeatX', 'Shaft UV X', 0.1, 8, 0.01)}
        ${renderSceneSlider('pillarMapRepeatY', 'Shaft UV Y', 0.1, 12, 0.01)}
        ${renderSceneSlider('pillarNormalScale', 'Normal', 0, 3, 0.01)}
        ${renderSceneSlider('pillarDisplacementScale', 'Displace', 0, 0.12, 0.001, 3)}
        ${renderSceneSlider('pillarDisplacementBias', 'Disp Bias', -0.08, 0.08, 0.001, 3)}
        ${renderSceneSlider('pillarDoubleSide', 'Side', 0, 1, 1, 0)}
      </div>
      </div>
    </aside>
    <nav class="version-timeline" aria-label="Prototype version timeline">
      ${prototypeVersions.map((version, index) => renderVersionItem(version, index)).join('')}
    </nav>
    <div class="progress" aria-hidden="true">
      <div class="progress__bar"></div>
    </div>
  </main>
  <div class="scroll-space" aria-hidden="true"></div>
`;

function renderSceneSlider(key, label, min, max, step, decimals = 2) {
  return `
    <label class="scene-lab__slider">
      <span>${label} <output data-scene-readout="${key}">${sceneSettings[key].toFixed(decimals)}</output></span>
      <input type="range" min="${min}" max="${max}" step="${step}" value="${sceneSettings[key]}" data-scene-setting="${key}" data-decimals="${decimals}" />
    </label>
  `;
}

function renderWrapTextureUploads() {
  return Array.from({ length: maxWrapRepeats }, (_, index) => `
    <div class="texture-lab__wrap" data-wrap-upload-group="${index}">
      <div class="texture-lab__wrap-title">
        <span>Wrap ${index + 1}</span>
        <small>${index === 0 ? 'default' : 'inactive'}</small>
      </div>
      ${['base', 'ao', 'normal', 'displacement'].map((slot) => `
        <label class="texture-lab__upload">
          <span>${slot === 'displacement' ? 'Displace' : slot.toUpperCase()}</span>
          <input type="file" accept="image/*" data-texture-upload="${slot}" data-wrap-index="${index}" />
        </label>
      `).join('')}
    </div>
  `).join('');
}

function renderVersionItem(version, index) {
  return `
    <button class="version-timeline__item ${version.isActive ? 'is-active' : ''}" type="button" data-version-index="${index}" aria-current="${version.isActive ? 'step' : 'false'}">
      <span class="version-timeline__number">${version.number}</span>
      <span class="version-timeline__label">${version.label}</span>
    </button>
  `;
}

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
const wrapCountInput = document.querySelector('[data-wrap-count]');
const wrapCountLabel = document.querySelector('[data-wrap-count-label]');
const wrapUploadGroups = [...document.querySelectorAll('[data-wrap-upload-group]')];
const sceneSliders = [...document.querySelectorAll('[data-scene-setting]')];
const sceneReadouts = [...document.querySelectorAll('[data-scene-readout]')];
const textureLab = document.querySelector('.texture-lab');
const textureLabHandle = document.querySelector('.texture-lab__header');
const sceneLab = document.querySelector('.scene-lab');
const sceneLabHandle = document.querySelector('.scene-lab__header');
const panelToggles = [...document.querySelectorAll('[data-panel-toggle]')];
const versionButtons = [...document.querySelectorAll('[data-version-index]')];

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x020307, 0.032);
scene.environment = null;

const camera = new THREE.PerspectiveCamera(sceneSettings.cameraFov, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(sceneSettings.cameraX, cameraRail.top + sceneSettings.cameraYOffset, sceneSettings.cameraZ);

const root = new THREE.Group();
scene.add(root);

const pillar = new THREE.Group();
root.add(pillar);

const pillarMaterial = createPillarMaterial();
const shaftGeometry = new THREE.CylinderGeometry(shaftRadius, shaftRadius, shaftHeight, 160, 160, true);
addUv2(shaftGeometry);
const shaft = new THREE.Mesh(
  shaftGeometry,
  pillarMaterial,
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
top.visible = false;

const base = new THREE.Group();
base.position.y = shaftBottomY - 0.24;
pillar.add(base);
addCylinder(base, 1.2, 0.16, 0x504d44, 0);
addCylinder(base, 1.38, 0.24, 0x8a867a, -0.18);
base.visible = false;

const topCap = new THREE.Group();
const bottomCap = new THREE.Group();
pillar.add(topCap, bottomCap);
const capBaseScale = { top: 1, bottom: 1 };
loadCapModels();

const ribbonGroup = new THREE.Group();
ribbonGroup.position.y = ribbonBaseY + sceneSettings.ribbonYOffset;
pillar.add(ribbonGroup);

const sections = [];
const defaultTextures = loadDefaultTextures(defaultTexturePaths);

let currentThreadTurns = textureSettings.turns;
let currentThreadTravel = textureSettings.threadTravel;
let currentBandHeight = textureSettings.bandHeight;
let threadGeometry = makeThreadRibbon({
  radius: threadRadius,
  turns: currentThreadTurns,
  travel: currentThreadTravel,
  width: currentBandHeight,
  radialSegments: threadRadialSegments,
  widthSegments: threadWidthSegments,
});
for (let index = 0; index < maxWrapRepeats; index += 1) {
  const threadMaterial = createSectionMaterial({
    base: defaultTextures.base,
    ao: defaultTextures.ao,
    normal: defaultTextures.normal,
    displacement: defaultTextures.displacement,
  });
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

// const floor = new THREE.Mesh(
//   new THREE.CircleGeometry(14, 160),
//   new THREE.MeshBasicMaterial({
//     color: 0x075bd9,
//     transparent: true,
//     opacity: 0.38,
//     depthWrite: false,
//   }),
// );
// floor.rotation.x = -Math.PI / 2;
// floor.position.y = shaftBottomY - 0.44;
// floor.scale.z = 0.32;
// scene.add(floor);

// const floorGlow = new THREE.Mesh(
//   new THREE.RingGeometry(5.2, 10.5, 160),
//   new THREE.MeshBasicMaterial({
//     color: 0x168bff,
//     transparent: true,
//     opacity: 0.25,
//     side: THREE.DoubleSide,
//     depthWrite: false,
//   }),
// );
// floorGlow.rotation.x = -Math.PI / 2;
// floorGlow.position.y = shaftBottomY - 0.4;
// floorGlow.scale.z = 0.22;
// scene.add(floorGlow);

// const hemiLight = new THREE.HemisphereLight(0xaeb7c7, 0x060708, 1.25);
// scene.add(hemiLight);

RectAreaLightUniformsLib.init();

const keyLight = new THREE.RectAreaLight(
  0xffffff,
  sceneSettings.keyIntensity,
  sceneSettings.keyWidth,
  sceneSettings.keyHeight,
);
keyLight.position.set(sceneSettings.keyX, sceneSettings.keyY, sceneSettings.keyZ);
scene.add(keyLight);

const focusLight = new THREE.SpotLight(
  0xffffff,
  sceneSettings.focusIntensity,
  sceneSettings.focusDistance,
  sceneSettings.focusAngle,
  sceneSettings.focusSoftness,
  1.2,
);
focusLight.position.set(sceneSettings.focusX, sceneSettings.focusY, sceneSettings.focusZ);
scene.add(focusLight);
scene.add(focusLight.target);

const rimLight = new THREE.PointLight(0x2f8cff, sceneSettings.rimIntensity, 12);
rimLight.position.set(sceneSettings.rimX, sceneSettings.rimY, sceneSettings.rimZ);
scene.add(rimLight);

const fillLight = new THREE.PointLight(0xd7d0bd, sceneSettings.fillIntensity, 8);
fillLight.position.set(sceneSettings.fillX, sceneSettings.fillY, sceneSettings.fillZ);
scene.add(fillLight);

const clock = new THREE.Clock();
const keyLightViewPosition = new THREE.Vector3();
const rimLightViewPosition = new THREE.Vector3();
const fillLightViewPosition = new THREE.Vector3();
const keyLightTargetPosition = new THREE.Vector3();

function addCylinder(group, radius, height, color, y) {
  const geometry = new THREE.CylinderGeometry(radius, radius, height, 96);
  addUv2(geometry);
  const mesh = new THREE.Mesh(
    geometry,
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

function addUv2(geometry) {
  if (geometry.attributes.uv && !geometry.attributes.uv2) {
    geometry.setAttribute('uv2', geometry.attributes.uv.clone());
  }
  return geometry;
}

function createPillarMaterial() {
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color().setScalar(sceneSettings.pillarTint),
    emissive: new THREE.Color().setScalar(sceneSettings.pillarGlow),
    metalness: sceneSettings.pillarMetalness,
    roughness: sceneSettings.pillarRoughness,
    envMapIntensity: 0.017,
    normalScale: new THREE.Vector2(sceneSettings.pillarNormalScale, sceneSettings.pillarNormalScale),
    displacementScale: sceneSettings.pillarDisplacementScale,
    displacementBias: sceneSettings.pillarDisplacementBias,
    aoMapIntensity: sceneSettings.pillarAoIntensity,
    side: sceneSettings.pillarDoubleSide >= 0.5 ? THREE.DoubleSide : THREE.FrontSide,
  });

  material.map = loadPillarTexture(pillarTexturePaths.base, true);
  material.aoMap = loadPillarTexture(pillarTexturePaths.ao);
  material.normalMap = loadPillarTexture(pillarTexturePaths.normal);
  material.displacementMap = loadPillarTexture(pillarTexturePaths.displacement);
  syncPillarTextureRepeat(material);
  material.needsUpdate = true;
  return material;
}

function loadPillarTexture(path, isColor = false) {
  const texture = textureLoader.load(path);
  texture.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(sceneSettings.pillarMapRepeatX, sceneSettings.pillarMapRepeatY);
  texture.anisotropy = 8;
  return texture;
}

function syncPillarTextureRepeat(material = pillarMaterial) {
  const uvSize = Math.max(0.001, sceneSettings.pillarUvSize);
  const repeatX = sceneSettings.pillarMapRepeatX / uvSize;
  const repeatY = sceneSettings.pillarMapRepeatY / uvSize;
  [
    material.map,
    material.aoMap,
    material.normalMap,
    material.displacementMap,
  ].forEach((texture) => {
    if (!texture) return;
    texture.repeat.set(repeatX, repeatY);
    texture.needsUpdate = true;
  });
}

function loadCapModels() {
  gltfLoader.load(capModelPath, (gltf) => {
    const source = gltf.scene;
    prepareBakedModel(source);

    const topModel = source;
    normalizeModelToBase(topModel);
    topCap.add(topModel);

    const bottomModel = source.clone(true);
    normalizeModelToBase(bottomModel);
    bottomCap.add(bottomModel);

    fitCapToPillar(topCap, 'top');
    fitCapToPillar(bottomCap, 'bottom');
  });
}

function prepareBakedModel(model) {
  model.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = false;
    child.receiveShadow = false;
    child.frustumCulled = false;
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => {
      if (!material) return;
      material.side = THREE.DoubleSide;
      if ('envMapIntensity' in material) material.envMapIntensity = 0.085;
      if ('metalness' in material) material.metalness = Math.max(material.metalness ?? 0, 0.55);
      if ('roughness' in material) material.roughness = Math.min(material.roughness ?? 0.5, 0.48);
      material.needsUpdate = true;
    });
  });
}

function normalizeModelToBase(model) {
  model.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  model.position.x -= center.x;
  model.position.y -= box.min.y;
  model.position.z -= center.z;
}

function fitCapToPillar(group, placement) {
  group.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(group);
  const size = box.getSize(new THREE.Vector3());
  const targetDiameter = shaftRadius * 3.05;
  const scale = targetDiameter / Math.max(size.x, size.z);
  capBaseScale[placement] = scale;
  group.scale.set(scale, placement === 'bottom' ? -scale : scale, scale);
  group.rotation.y = placement === 'bottom' ? Math.PI : 0;
  group.position.y = placement === 'top'
    ? shaftTopY + sceneSettings.topCapY
    : shaftBottomY + sceneSettings.bottomCapY;
  syncSceneSettings();
}

function makeThreadRibbon({ radius, turns, travel, width, radialSegments, widthSegments }) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= radialSegments; i += 1) {
    const u = i / radialSegments;
    const angle = u * turns * Math.PI * 2 * helixDirection;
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
  geometry.setAttribute('uv2', new THREE.Float32BufferAttribute(uvs, 2));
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

function applyDefaultTexturePaths(paths) {
  Object.entries(paths).forEach(([key, path]) => {
    textureLoader.load(path, (loadedTexture) => {
      loadedTexture.colorSpace = key === 'base' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      configureTexture(loadedTexture);
      applyTextureToAllSections(key, loadedTexture);
    }, undefined, () => {
      console.warn(`Could not load ${key} texture at ${path}`);
    });
  });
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
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: base,
    aoMap: ao,
    normalMap: normal,
    displacementMap: displacement,
    metalness: sceneSettings.pillarMetalness,
    roughness: sceneSettings.pillarRoughness,
    envMapIntensity: 0.7,
    side: THREE.DoubleSide,
    normalScale: new THREE.Vector2(textureSettings.normalStrength, textureSettings.normalStrength),
    aoMapIntensity: textureSettings.aoStrength,
    displacementScale: textureSettings.displacementStrength,
    displacementBias: 0,
  });
  syncSectionMaterialSettings(material);
  return material;
}

function syncSectionTextureUv(texture) {
  if (!texture) return;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(textureSettings.uvScaleX, textureSettings.uvScaleY);
  texture.offset.set(textureSettings.uvOffsetX, textureSettings.uvOffsetY);
  texture.needsUpdate = true;
}

function syncSectionMaterialSettings(material) {
  if (!material) return;
  material.metalness = sceneSettings.pillarMetalness;
  material.roughness = sceneSettings.pillarRoughness;
  material.aoMapIntensity = textureSettings.aoStrength;
  material.normalScale?.set(textureSettings.normalStrength, textureSettings.normalStrength);
  material.displacementScale = textureSettings.displacementStrength;
  material.displacementBias = 0;
  [
    material.map,
    material.aoMap,
    material.normalMap,
    material.displacementMap,
  ].forEach(syncSectionTextureUv);
  material.needsUpdate = true;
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
  if (!section?.material) return;
  if (!section.material.uniforms) {
    const materialKeyBySlot = {
      base: 'map',
      ao: 'aoMap',
      normal: 'normalMap',
      displacement: 'displacementMap',
    };
    const materialKey = materialKeyBySlot[slot];
    if (!materialKey) return;
    if (slot === 'base') {
      texture.colorSpace = THREE.SRGBColorSpace;
    } else {
      texture.colorSpace = THREE.NoColorSpace;
    }
    configureTexture(texture);
    section.userData.textureSlots[slot] = texture;
    section.material[materialKey] = texture;
    syncSectionMaterialSettings(section.material);
    return;
  }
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
  screenLightUv.set(textureSettings.lightX, textureSettings.lightY);
  const sceneLightFactor = prototypeVersions[activeVersionIndex]?.wrapUsesSceneLights ? textureSettings.lightBlend : 0;
  sections.forEach((section) => {
    const uniforms = section.material?.uniforms;
    if (!uniforms) {
      syncSectionMaterialSettings(section.material);
      return;
    }
    uniforms.uLightScreen.value.copy(screenLightUv);
    uniforms.uLightIntensity.value = textureSettings.lightIntensity;
    uniforms.uLightBlend.value = textureSettings.lightBlend;
    uniforms.uAmbientIntensity.value = textureSettings.ambientIntensity;
    uniforms.uLightHeight.value = textureSettings.lightHeight;
    uniforms.uSpecularIntensity.value = textureSettings.specularIntensity;
    uniforms.uSpecularPower.value = textureSettings.specularPower;
    uniforms.uFresnelIntensity.value = textureSettings.fresnelIntensity;
    uniforms.uKeyLightIntensity.value = sceneSettings.keyIntensity * sceneLightFactor;
    uniforms.uRimLightIntensity.value = sceneSettings.rimIntensity * sceneLightFactor;
    uniforms.uFillLightIntensity.value = sceneSettings.fillIntensity * sceneLightFactor;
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

function syncWrapSceneLights() {
  keyLightViewPosition.copy(keyLight.position).applyMatrix4(camera.matrixWorldInverse);
  rimLightViewPosition.copy(rimLight.position).applyMatrix4(camera.matrixWorldInverse);
  fillLightViewPosition.copy(fillLight.position).applyMatrix4(camera.matrixWorldInverse);
  const sceneLightFactor = prototypeVersions[activeVersionIndex]?.wrapUsesSceneLights ? textureSettings.lightBlend : 0;

  sections.forEach((section) => {
    const uniforms = section.material?.uniforms;
    if (!uniforms) return;
    uniforms.uKeyLightViewPosition.value.copy(keyLightViewPosition);
    uniforms.uRimLightViewPosition.value.copy(rimLightViewPosition);
    uniforms.uFillLightViewPosition.value.copy(fillLightViewPosition);
    uniforms.uKeyLightIntensity.value = sceneSettings.keyIntensity * sceneLightFactor;
    uniforms.uRimLightIntensity.value = sceneSettings.rimIntensity * sceneLightFactor;
    uniforms.uFillLightIntensity.value = sceneSettings.fillIntensity * sceneLightFactor;
  });
}

function syncThreadTurns() {
  const turnsChanged = Math.abs(textureSettings.turns - currentThreadTurns) >= 0.001;
  const travelChanged = Math.abs(textureSettings.threadTravel - currentThreadTravel) >= 0.001;
  const heightChanged = Math.abs(textureSettings.bandHeight - currentBandHeight) >= 0.001;
  if (!turnsChanged && !travelChanged && !heightChanged) return;
  const previousGeometry = threadGeometry;
  currentThreadTurns = textureSettings.turns;
  currentThreadTravel = textureSettings.threadTravel;
  currentBandHeight = textureSettings.bandHeight;
  threadGeometry = makeThreadRibbon({
    radius: threadRadius,
    turns: currentThreadTurns,
    travel: currentThreadTravel,
    width: currentBandHeight,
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
  const visibleWraps = Math.max(1, Math.min(maxWrapRepeats, activeWrapCount));
  sections.forEach((section, index) => {
    section.visible = index < visibleWraps;
  });
  const visibleSlots = getVisibleSlotCount();
  cards.forEach((card, index) => {
    card.classList.toggle('is-visible-slot', index < visibleSlots);
  });
  scrollState.visibleSlots = visibleSlots;
  syncCardsRail();
  updateWrapUploadStates();
}

function updateTextureReadouts() {
  textureReadouts.forEach((readout) => {
    const key = readout.dataset.textureReadout;
    const value = textureSettings[key];
    if (typeof value !== 'number') return;
    readout.value = key === 'repeat'
      ? String(activeWrapCount)
      : key === 'displacementStrength'
      ? value.toFixed(3)
      : key === 'specularPower'
        ? String(Math.round(value))
        : value.toFixed(2);
    readout.textContent = readout.value;
  });
  textureSliders.forEach((input) => {
    const value = textureSettings[input.dataset.textureSetting];
    if (typeof value === 'number') input.value = value;
  });
  if (wrapCountInput) wrapCountInput.value = String(activeWrapCount);
  if (wrapCountLabel) wrapCountLabel.textContent = `${activeWrapCount} wrap${activeWrapCount === 1 ? '' : 's'}`;
}

function setActiveWrapCount(count) {
  activeWrapCount = Math.max(1, Math.min(maxWrapRepeats, Math.round(count)));
  textureSettings.repeat = activeWrapCount;
  syncWrapRepeats();
  updateTextureReadouts();
}

function updateWrapUploadStates() {
  wrapUploadGroups.forEach((group, index) => {
    const isActive = index < activeWrapCount;
    group.classList.toggle('is-active', isActive);
    const status = group.querySelector('small');
    if (status) status.textContent = index === 0 ? 'default' : isActive ? 'active' : 'inactive';
  });
}

function syncSceneSettings() {
  camera.fov = sceneSettings.cameraFov;
  camera.updateProjectionMatrix();

  keyLight.intensity = sceneSettings.keyIntensity;
  keyLight.width = sceneSettings.keyWidth;
  keyLight.height = sceneSettings.keyHeight;
  focusLight.intensity = sceneSettings.focusIntensity;
  focusLight.distance = sceneSettings.focusDistance;
  focusLight.angle = sceneSettings.focusAngle;
  focusLight.penumbra = sceneSettings.focusSoftness;
  rimLight.intensity = sceneSettings.rimIntensity;
  fillLight.intensity = sceneSettings.fillIntensity;

  pillarMaterial.metalness = sceneSettings.pillarMetalness;
  pillarMaterial.roughness = sceneSettings.pillarRoughness;
  pillarMaterial.color.setScalar(sceneSettings.pillarTint);
  pillarMaterial.emissive.setScalar(sceneSettings.pillarGlow);
  pillarMaterial.aoMapIntensity = sceneSettings.pillarAoIntensity;
  pillarMaterial.normalScale.set(
    sceneSettings.pillarNormalScale,
    sceneSettings.pillarNormalScale,
  );
  pillarMaterial.displacementScale = sceneSettings.pillarDisplacementScale;
  pillarMaterial.displacementBias = sceneSettings.pillarDisplacementBias;
  pillarMaterial.side = sceneSettings.pillarDoubleSide >= 0.5 ? THREE.DoubleSide : THREE.FrontSide;
  syncPillarTextureRepeat();
  pillarMaterial.needsUpdate = true;
  sections.forEach((section) => {
    syncSectionMaterialSettings(section.material);
  });

  shaft.scale.set(
    sceneSettings.shaftDiameterScale,
    sceneSettings.shaftHeightScale,
    sceneSettings.shaftDiameterScale,
  );
  shaft.position.y = shaftCenterY + sceneSettings.shaftYOffset;
  topCap.position.y = shaftTopY + sceneSettings.topCapY;
  bottomCap.position.y = shaftBottomY + sceneSettings.bottomCapY;
  topCap.scale.setScalar(capBaseScale.top * sceneSettings.capScale);
  bottomCap.scale.set(
    capBaseScale.bottom * sceneSettings.capScale,
    -capBaseScale.bottom * sceneSettings.capScale,
    capBaseScale.bottom * sceneSettings.capScale,
  );
  ribbonGroup.position.y = ribbonBaseY + sceneSettings.ribbonYOffset;
}

function updateSceneReadouts() {
  sceneReadouts.forEach((readout) => {
    const key = readout.dataset.sceneReadout;
    const value = sceneSettings[key];
    if (typeof value !== 'number') return;
    const input = document.querySelector(`[data-scene-setting="${key}"]`);
    const decimals = Number(input?.dataset.decimals ?? 2);
    const formatted = value.toFixed(decimals);
    readout.value = formatted;
    readout.textContent = formatted;
  });
  sceneSliders.forEach((input) => {
    const value = sceneSettings[input.dataset.sceneSetting];
    if (typeof value === 'number') input.value = value;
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
  const slotTravel = textureSettings.threadTravel / sectionsPerWrap;
  const verticalProgress = sectionProgress * textureSettings.cameraTravelScale;
  const currentBandY = ribbonBaseY + sceneSettings.ribbonYOffset - verticalProgress * slotTravel;
  const cameraY = currentBandY + 0.72;
  const cameraDrift = Math.sin(scrollState.progress * Math.PI) * 0.45;
  camera.position.x = cameraDrift + sceneSettings.cameraX;
  camera.position.y = cameraY + sceneSettings.cameraYOffset;
  camera.position.z = window.innerWidth < 760 ? sceneSettings.cameraZ + 2.2 : sceneSettings.cameraZ;
  camera.lookAt(sceneSettings.cameraX, currentBandY + sceneSettings.cameraYOffset, 0);

  const syncedRotation = baseSectionRotation - sectionProgress * Math.PI * 2;

  sections.forEach((section) => {
    section.rotation.y = syncedRotation;

    const uniforms = section.material?.uniforms;
    if (uniforms) {
      uniforms.uTime.value = elapsed;
      uniforms.uLightScreen.value.copy(screenLightUv);
    }
  });
  const capRotation = prototypeVersions[activeVersionIndex]?.rotateCaps ? syncedRotation : 0;
  const shaftRotation = prototypeVersions[activeVersionIndex]?.rotateShaft ? syncedRotation : 0;
  topCap.rotation.y = capRotation;
  bottomCap.rotation.y = Math.PI + capRotation;
  shaft.rotation.y = shaftRotation;
  pillar.rotation.y = 0;
  pillar.position.y = Math.sin(elapsed * 0.55) * 0.02;
  root.rotation.set(0, 0, 0);

  keyLight.position.set(
    camera.position.x + sceneSettings.keyX,
    camera.position.y + sceneSettings.keyY,
    camera.position.z + sceneSettings.keyZ,
  );
  keyLightTargetPosition.set(sceneSettings.cameraX, currentBandY + sceneSettings.cameraYOffset, 0);
  keyLight.lookAt(keyLightTargetPosition);
  focusLight.position.set(
    camera.position.x + sceneSettings.focusX,
    camera.position.y + sceneSettings.focusY,
    camera.position.z + sceneSettings.focusZ,
  );
  focusLight.target.position.set(sceneSettings.cameraX, currentBandY + sceneSettings.cameraYOffset, 0);
  focusLight.target.updateMatrixWorld();
  rimLight.position.set(
    camera.position.x + sceneSettings.rimX,
    camera.position.y + sceneSettings.rimY,
    camera.position.z + sceneSettings.rimZ,
  );
  fillLight.position.set(
    camera.position.x + sceneSettings.fillX,
    camera.position.y + sceneSettings.fillY,
    camera.position.z + sceneSettings.fillZ,
  );
  syncWrapSceneLights();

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

  root.scale.setScalar(window.innerWidth < 760 ? 0.82 : 1);
}

function makePanelDraggable(panel, handle) {
  if (!panel || !handle) return;
  let drag = null;

  handle.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    if (event.target.closest('button, input, select, textarea, a')) return;
    const rect = panel.getBoundingClientRect();
    drag = {
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
    };
    panel.style.left = `${rect.left}px`;
    panel.style.top = `${rect.top}px`;
    panel.style.right = 'auto';
    panel.style.bottom = 'auto';
    handle.setPointerCapture(event.pointerId);
  });

  handle.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const rect = panel.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width - 8;
    const maxY = window.innerHeight - rect.height - 8;
    const x = Math.min(Math.max(8, event.clientX - drag.offsetX), Math.max(8, maxX));
    const y = Math.min(Math.max(8, event.clientY - drag.offsetY), Math.max(8, maxY));
    panel.style.left = `${x}px`;
    panel.style.top = `${y}px`;
  });

  handle.addEventListener('pointerup', (event) => {
    drag = null;
    handle.releasePointerCapture(event.pointerId);
  });

  handle.addEventListener('pointercancel', () => {
    drag = null;
  });
}

function setupPanelMinimize() {
  panelToggles.forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.panelToggle;
      const panel = button.closest('.texture-lab, .scene-lab');
      const isMinimized = panel?.classList.toggle('is-minimized');
      button.textContent = isMinimized ? '+' : '−';
      button.setAttribute('aria-expanded', String(!isMinimized));
      button.setAttribute('aria-label', `${isMinimized ? 'Expand' : 'Minimize'} ${key === 'scene' ? 'Scene Lab' : 'Texture Lab'}`);
    });
  });
}

function applyVersion(index) {
  const snapshot = versionSnapshots[index];
  if (!snapshot) return;
  activeVersionIndex = index;
  Object.assign(textureSettings, snapshot.textureSettings);
  Object.assign(sceneSettings, snapshot.sceneSettings);
  activeWrapCount = Math.max(1, Math.min(maxWrapRepeats, Math.round(textureSettings.repeat)));
  applyDefaultTexturePaths(snapshot.texturePaths);
  syncTextureSettings();
  syncSceneSettings();
  updateTextureReadouts();
  updateSceneReadouts();
  syncWrapRepeats();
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
    const wrapIndex = Number(input.dataset.wrapIndex);
    input.closest('.texture-lab__upload')?.classList.add('is-loading');
    try {
      const texture = await loadTextureFromFile(file);
      if (Number.isInteger(wrapIndex) && sections[wrapIndex]) {
        applyTextureToSection(sections[wrapIndex], slot, texture);
        if (wrapIndex + 1 > activeWrapCount) setActiveWrapCount(wrapIndex + 1);
      } else {
        applyTextureToAllSections(slot, texture);
      }
      input.closest('.texture-lab__upload')?.classList.add('is-loaded');
    } finally {
      input.closest('.texture-lab__upload')?.classList.remove('is-loading');
      input.value = '';
    }
  });
});
wrapCountInput?.addEventListener('input', () => {
  setActiveWrapCount(Number(wrapCountInput.value));
});
textureSliders.forEach((input) => {
  input.addEventListener('input', () => {
    textureSettings[input.dataset.textureSetting] = Number(input.value);
    syncTextureSettings();
    updateTextureReadouts();
  });
});
sceneSliders.forEach((input) => {
  input.addEventListener('input', () => {
    sceneSettings[input.dataset.sceneSetting] = Number(input.value);
    syncSceneSettings();
    updateSceneReadouts();
  });
});
versionButtons.forEach((button) => {
  button.addEventListener('click', () => {
    applyVersion(Number(button.dataset.versionIndex));
    versionButtons.forEach((item) => {
      item.classList.toggle('is-active', item === button);
      if (item === button) {
        item.setAttribute('aria-current', 'step');
      } else {
        item.removeAttribute('aria-current');
      }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

resize();
updateScroll();
syncTextureSettings();
updateTextureReadouts();
syncSceneSettings();
updateSceneReadouts();
setupPanelMinimize();
makePanelDraggable(textureLab, textureLabHandle);
makePanelDraggable(sceneLab, sceneLabHandle);
animate();
