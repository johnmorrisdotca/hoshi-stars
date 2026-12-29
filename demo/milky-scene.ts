import type { Item3D } from "@johnmorrisdotca/kazoku-ui/renderer";
import { fromGalactic, milkyWayTexture } from "../src/milky-way.ts";
import { skyColours } from "../src/my-sky/background.ts";
import type { Sky } from "./milky-night.ts";
import type * as Three from "./three-subset.ts";

const axes = [
  fromGalactic({ longitude: 0, latitude: 0 }),
  fromGalactic({ longitude: 90, latitude: 0 }),
  fromGalactic({ longitude: 0, latitude: 90 }),
];

const vertex = `
  varying vec2 positionOnSky;
  void main() {
    positionOnSky = position.xy;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`;

const fragment = `
  varying vec2 positionOnSky;
  uniform sampler2D galaxy;
  uniform vec3 axisX, axisY, axisZ, horizon, zenith;
  uniform float heading, exposure, glare;
  const float pi = 3.14159265;
  void main() {
    float az = heading + positionOnSky.x * pi * .5;
    float alt = (positionOnSky.y + 1.) * pi * .25;
    vec3 ray = vec3(sin(az) * cos(alt), cos(az) * cos(alt), sin(alt));
    vec3 gal = vec3(dot(ray, axisX), dot(ray, axisY), dot(ray, axisZ));
    vec2 uv = vec2(atan(gal.y, gal.x) / (2. * pi), .5 - asin(clamp(gal.z, -1., 1.)) / pi);
    vec4 cloud = texture2D(galaxy, uv);
    // Spread only a little light across the lanes. The sharp sample carries the dust.
    vec2 dx = vec2(.006, 0.);
    vec2 dy = vec2(0., .012);
    float glow = texture2D(galaxy, uv + dx).a + texture2D(galaxy, uv - dx).a
               + texture2D(galaxy, uv + dy).a + texture2D(galaxy, uv - dy).a;
    float air = exp(-alt * 5.);
    vec3 colour = mix(zenith, horizon, air);
    colour += vec3(.11, .16, .22) * glare * (.35 + .65 * air);
    vec3 light = cloud.rgb * pow(cloud.a, 1.35) * 1.18 + glow * vec3(.029, .035, .052);
    colour += light * exposure * (1. - .78 * glare) * (1. - .85 * air);
    gl_FragColor = vec4(colour, 1.);
  }
`;

export function milkyScene(current: () => Sky): Item3D<typeof Three> {
  return {
    key: "milky-way",
    build({ three: T, assets }) {
      const galaxy = assets.acquire("milky-way:map", () => {
        const { width, height, data } = milkyWayTexture({ frame: "galactic", width: 2048, detail: 1.9 });
        const texture = new T.DataTexture(new Uint8Array(data.buffer), width, height);
        texture.wrapS = T.RepeatWrapping;
        texture.minFilter = texture.magFilter = T.LinearFilter;
        texture.needsUpdate = true;
        return texture;
      }, (texture) => texture.dispose());
      const geometry = assets.acquire("milky-way:field", () => {
        const field = new T.BufferGeometry();
        field.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
        return field;
      }, (field) => field.dispose());
      const uniforms = {
        galaxy: { value: galaxy },
        axisX: { value: new T.Vector3() },
        axisY: { value: new T.Vector3() },
        axisZ: { value: new T.Vector3() },
        horizon: { value: new T.Vector3() },
        zenith: { value: new T.Vector3() },
        heading: { value: 0 },
        exposure: { value: 0 },
        glare: { value: 0 },
      };
      const material = new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, depthTest: false, depthWrite: false });
      const scene = new T.Scene();
      const field = new T.Mesh(geometry, material);
      field.frustumCulled = false;
      scene.add(field);
      return {
        scene,
        camera: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
        update() {
          const sky = current();
          const colours = skyColours(sky.sun);
          uniforms.horizon.value.set(...colours.horizon).divideScalar(255);
          uniforms.zenith.value.set(...colours.zenith).divideScalar(255);
          uniforms.heading.value = sky.heading * Math.PI / 180;
          uniforms.glare.value = sky.glare;
          uniforms.exposure.value = sky.exposure;
          [uniforms.axisX, uniforms.axisY, uniforms.axisZ].forEach(({ value }, i) => {
            const point = axes[i]!;
            const direction = sky.frame.fromJ2000(point.rightAscension, point.declination, { east: 0, north: 0, up: 0 });
            value.set(direction.east, direction.north, direction.up);
          });
        },
        dispose() {
          material.dispose();
        },
      };
    },
  };
}
