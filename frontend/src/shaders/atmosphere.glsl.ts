// ─── Atmosphere Shader ───────────────────────────────────────────────────
// Rim-glow atmosphere halo around the globe.

export const atmosphereVertexShader = /* glsl */`
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const atmosphereFragmentShader = /* glsl */`
uniform vec3 uAtmosphereColor;
uniform float uIntensity;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
  // Rim effect: strongest at silhouette edges
  vec3 viewDir = normalize(-vPosition);
  float rim = 1.0 - max(dot(vNormal, viewDir), 0.0);
  rim = pow(rim, 2.8);

  gl_FragColor = vec4(uAtmosphereColor * rim * uIntensity, rim * 0.75);
}
`;

// ─── Globe Surface Shader ─────────────────────────────────────────────────
// Procedural ocean / land shading with day/night terminator.

export const globeVertexShader = /* glsl */`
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

export const globeFragmentShader = /* glsl */`
uniform float uTime;
uniform vec3 uSunDirection;
uniform vec3 uDeepOcean;
uniform vec3 uShallowOcean;
uniform float uTimeOfDay; // 0–24

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;

// Simplex-inspired noise for subtle ocean waves
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1,0)), f.x),
    mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x),
    f.y
  );
}

void main() {
  // Lighting
  float NdotL = max(dot(vNormal, normalize(uSunDirection)), 0.0);
  float ambient = 0.08;
  float diffuse = NdotL * 0.92;
  float light = ambient + diffuse;

  // Animated ocean surface
  vec2 waveUv = vUv * 8.0 + vec2(uTime * 0.004, uTime * 0.002);
  float wave = noise(waveUv) * 0.12 + noise(waveUv * 2.3 + 0.5) * 0.06;

  // Ocean color with depth variation
  vec3 ocean = mix(uDeepOcean, uShallowOcean, wave + vUv.y * 0.3);
  ocean *= light;

  // Specular highlight on ocean
  vec3 viewDir = normalize(-vWorldPos);
  vec3 halfDir = normalize(normalize(uSunDirection) + viewDir);
  float spec = pow(max(dot(vNormal, halfDir), 0.0), 64.0) * 0.4 * NdotL;
  ocean += vec3(spec);

  // Night side dark overlay
  float nightBlend = smoothstep(0.1, -0.2, NdotL);
  vec3 nightColor = vec3(0.01, 0.015, 0.03);
  ocean = mix(ocean, nightColor, nightBlend * 0.85);

  gl_FragColor = vec4(ocean, 1.0);
}
`;
