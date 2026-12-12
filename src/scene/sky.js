import * as THREE from 'three';

export function createSkyDome() {
  const uniforms = {
    uZenith: { value: new THREE.Color('#5f97c9') },
    uHorizon: { value: new THREE.Color('#e6c6a3') },
    uSunDirection: { value: new THREE.Vector3(0, 1, 0) },
    uSunColor: { value: new THREE.Color('#ffe0b0') },
    uCloud: { value: .65 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vDirection;
      void main() {
        vDirection = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDirection;
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uSunDirection;
      uniform vec3 uSunColor;
      uniform float uCloud;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float value = 0.0, amplitude = 0.5;
        for (int i = 0; i < 4; i++) { value += noise(p) * amplitude; p = p * 2.03 + 13.7; amplitude *= 0.5; }
        return value;
      }
      void main() {
        vec3 direction = normalize(vDirection);
        float heightMix = smoothstep(-0.05, 0.38, direction.y);
        vec3 color = mix(uHorizon, uZenith, heightMix);
        float sunAmount = max(dot(direction, normalize(uSunDirection)), 0.0);
        color += uSunColor * pow(sunAmount, 52.0) * 0.18;
        color += uSunColor * smoothstep(0.99965, 0.99986, sunAmount) * 1.15;
        vec2 cloudPosition = direction.xz / max(0.16, direction.y + 0.22) * vec2(2.8, 1.2);
        float cloudNoise = fbm(cloudPosition + vec2(4.2, 8.7));
        float cloudBand = smoothstep(0.025, 0.18, direction.y) * (1.0 - smoothstep(0.5, 0.82, direction.y));
        float clouds = smoothstep(0.53, 0.75, cloudNoise) * cloudBand * uCloud;
        color = mix(color, vec3(1.0, 0.94, 0.86), clouds * 0.32);
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(250, 40, 24), material);
  mesh.renderOrder = -1000;
  mesh.frustumCulled = false;
  mesh.name = 'Procedural_Sky_Dome';
  return { mesh, uniforms };
}
