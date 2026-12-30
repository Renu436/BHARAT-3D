// ─── Globe Material Definitions ───────────────────────────────────────────
// GLSL shaders for the procedural globe surface and atmosphere.
// These are the canonical shader sources; components import from here.

export const GLOBE_VERTEX_SHADER = /* glsl */`
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vUv = uv;
  vNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
  vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}
`;

export const GLOBE_FRAGMENT_SHADER = /* glsl */`
uniform float uTime;
uniform vec3  uSunDirection;
uniform vec3  uDeepOcean;
uniform vec3  uShallowOcean;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1,0)), f.x),
    mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y
  );
}

void main() {
  float NdotL  = max(dot(vNormal, normalize(uSunDirection)), 0.0);
  float light  = 0.08 + NdotL * 0.92;

  vec2 wUv  = vUv * 8.0 + vec2(uTime * 0.004, uTime * 0.002);
  float wave = noise(wUv) * 0.12 + noise(wUv * 2.3 + 0.5) * 0.06;

  vec3 ocean = mix(uDeepOcean, uShallowOcean, wave + vUv.y * 0.3) * light;

  // Specular
  vec3 viewDir = normalize(-vWorldPos);
  vec3 halfDir = normalize(normalize(uSunDirection) + viewDir);
  float spec   = pow(max(dot(vNormal, halfDir), 0.0), 64.0) * 0.4 * NdotL;
  ocean += vec3(spec);

  // Night side
  float night = smoothstep(0.1, -0.2, NdotL);
  ocean = mix(ocean, vec3(0.01, 0.015, 0.03), night * 0.85);

  gl_FragColor = vec4(ocean, 1.0);
}
`;

export const ATMOSPHERE_VERTEX_SHADER = /* glsl */`
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
  vNormal   = normalize(normalMatrix * normal);
  vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */`
uniform vec3  uAtmosphereColor;
uniform float uIntensity;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
  vec3  viewDir = normalize(-vPosition);
  float rim     = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 2.8);
  gl_FragColor  = vec4(uAtmosphereColor * rim * uIntensity, rim * 0.75);
}
`;
