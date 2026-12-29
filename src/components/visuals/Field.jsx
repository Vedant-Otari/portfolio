import { useEffect, useRef, useState } from "react";
import { createProgram, useGLScene } from "../../lib/gl";
import { useStill } from "../../lib/motion";
import { useTheme } from "../../lib/theme";

/**
 * A field of tiles, drawn at the same angle as the architecture layers. Requests
 * travel across it and light the tiles they pass. Tiles rise under the pointer, and
 * a click sends out a wave.
 */
const VERTEX = `#version 300 es
in vec3 corner;            // x, y on the tile, z: 1 at the top, 0 at the bottom
in float face;             // 0 top, 1 left side, 2 right side
in vec2 cell;
in vec3 state;             // height, light, shade
uniform vec2 uSize;        // canvas in px
uniform float uTile;       // tile in px
uniform vec2 uOrigin;
out vec2 vUv;
out float vDown;
flat out float vFace;
flat out vec2 vState;
void main() {
  vec2 g = cell + .5 + (corner.xy - .5) * .93;
  float lift = (state.x + .16) * corner.z - (1. - corner.z) * .5;
  vec2 p = vec2((g.x - g.y) * .866, (g.x + g.y) * .5 - lift) * uTile + uOrigin;
  gl_Position = vec4(p.x / uSize.x * 2. - 1., 1. - p.y / uSize.y * 2., 0., 1.);
  vUv = corner.xy;
  vDown = (1. - corner.z) * (state.x + .66);
  vFace = face;
  vState = state.yz;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
in float vDown;
flat in float vFace;
flat in vec2 vState;
uniform vec3 uTop, uLeft, uRight, uPage, uAccent, uEdge;
out vec4 color;
void main() {
  float light = vState.x;
  vec3 c;
  if (vFace < .5) {
    c = mix(uTop, uPage, .35 * (vUv.x + vUv.y) * .5);
    c = mix(c, uRight, vState.y);
    c = mix(c, uAccent, light);
    vec2 d = min(vUv, 1. - vUv);
    float e = min(d.x, d.y);
    float w = fwidth(e);
    c = mix(c, uEdge, (1. - smoothstep(0., w * 1.5, e)) * (.75 - .3 * light));
  } else {
    vec3 base = vFace < 1.5 ? uLeft : uRight;
    base = mix(base, uAccent * (vFace < 1.5 ? .82 : .62), light);
    c = mix(base, uPage, smoothstep(.05, .75, vDown));
  }
  color = vec4(c, 1.);
}`;

// The three faces you can see: top, left and right
const quad = (a, b, c, d, face) => [a, b, c, a, c, d].flatMap((point) => [...point, face]);
const BOX = new Float32Array([
  ...quad([0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0], 1),
  ...quad([1, 0, 1], [1, 1, 1], [1, 1, 0], [1, 0, 0], 2),
  ...quad([0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], 0),
]);

const COLORS = ["top", "left", "right", "page", "accent", "edge"];
/** Lets the browser work out each theme colour, whatever way it is written in index.css. */
const readColors = (element) => {
  const colors = {};
  COLORS.forEach((name) => {
    element.style.color = `var(--field-${name})`;
    colors[name] = getComputedStyle(element).color.match(/[\d.]+/g).slice(0, 3).map((value) => value / 255);
  });
  element.style.color = "";
  return colors;
};

const REQUESTS = 6;
const STEPS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** Which tiles are on screen, from back to front, and what each one is doing. */
function createTiles(width, height, tile) {
  const cells = [];
  const index = new Map();
  const reach = Math.ceil(height / tile + width / tile / 1.7) + 4;
  for (let sum = -3; sum <= (height / tile) * 2 + 4; sum += 1) {
    for (let x = -reach; x <= reach; x += 1) {
      const y = sum - x;
      const left = (x - y) * 0.866 * tile;
      if (left < -width / 2 - tile * 2 || left > width / 2 + tile * 2) continue;
      index.set(`${x},${y}`, cells.length);
      cells.push([x, y]);
    }
  }
  const make = () => new Float32Array(cells.length);
  // On wide screens the left side is kept clear for the text, so requests start on the right.
  const starts = cells.filter(([x, y]) => width < 768 || (x - y) * 0.866 * tile > -width * 0.05);
  return { cells, starts, find: (x, y) => index.get(`${x},${y}`), height: make(), speed: make(), light: make(), state: new Float32Array(cells.length * 3) };
}

export default function Field({ className = "" }) {
  const canvas = useRef(null);
  const [state, setState] = useState("waiting");
  const theme = useTheme();
  const still = useStill();
  const live = useRef({ still, colors: null, pointer: null, waves: [] });

  useEffect(() => {
    live.current.still = still;
    live.current.colors = readColors(canvas.current);
  }, [theme, still]);

  useEffect(() => {
    const place = (event) => {
      const box = canvas.current.getBoundingClientRect();
      return event.clientY > box.bottom || event.clientY < box.top ? null : [event.clientX - box.left, event.clientY - box.top];
    };
    const move = (event) => {
      if (event.pointerType !== "touch") live.current.pointer = place(event);
    };
    const press = (event) => {
      const at = place(event);
      if (at) live.current.waves.push({ at, age: 0 });
    };
    const leave = () => {
      live.current.pointer = null;
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  useGLScene(
    canvas,
    (gl) => {
      const { program, uniform } = createProgram(gl, VERTEX, FRAGMENT);
      const attribute = (name, size, stride, offset, divisor) => {
        const at = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset);
        gl.vertexAttribDivisor(at, divisor);
      };
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, BOX, gl.STATIC_DRAW);
      attribute("corner", 3, 16, 0, 0);
      attribute("face", 1, 16, 12, 0);
      const cellBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, cellBuffer);
      attribute("cell", 2, 0, 0, 1);
      const stateBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, stateBuffer);
      attribute("state", 3, 0, 0, 1);

      let tiles;
      let shape = "";
      let requests = [];
      const start = () => {
        const [x, y] = pick(tiles.starts);
        return { x, y, step: pick(STEPS), wait: Math.random() * 0.2, left: 14 + Math.floor(Math.random() * 16) };
      };

      const advance = (request, delta) => {
        request.wait -= delta;
        while (request.wait <= 0) {
          request.wait += 0.085;
          if (Math.random() < 0.2) request.step = pick(STEPS.filter(([x, y]) => x !== -request.step[0] || y !== -request.step[1]));
          request.x += request.step[0];
          request.y += request.step[1];
          request.left -= 1;
          const at = tiles.find(request.x, request.y);
          if (at === undefined || request.left < 0) {
            Object.assign(request, start(), { wait: 0.4 + Math.random() * 1.6 });
            return;
          }
          tiles.light[at] = 1;
          tiles.speed[at] += 2.6;
        }
      };

      return ({ time, delta, width, height, dpr }) => {
        const { still: calm, colors, pointer, waves } = live.current;
        const w = width / dpr;
        const h = height / dpr;
        const tile = Math.min(Math.max(w / 24, 34), 60);
        if (shape !== `${w}x${h}`) {
          shape = `${w}x${h}`;
          tiles = createTiles(w, h, tile);
          requests = Array.from({ length: w < 700 ? 3 : REQUESTS }, start);
          gl.bindBuffer(gl.ARRAY_BUFFER, cellBuffer);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tiles.cells.flat()), gl.STATIC_DRAW);
          if (calm) for (let i = 0; i < 60; i += 1) requests.forEach((request) => advance(request, 0.05));
        }
        if (!calm) requests.forEach((request) => advance(request, delta));
        waves.forEach((wave) => (wave.age += delta));
        live.current.waves = waves.filter((wave) => wave.age < 1.8);

        const { cells, light, speed, state: values } = tiles;
        const fade = calm ? 1 : Math.exp(-delta * 1.35);
        for (let i = 0; i < cells.length; i += 1) {
          const [x, y] = cells[i];
          const swell = Math.sin(x * 0.42 + time * 0.55) * Math.sin(y * 0.36 - time * 0.42) + Math.sin((x + y) * 0.23 + time * 0.3) * 0.5;
          let goal = Math.max(0, swell - 0.3) * 0.6;
          const sx = (x - y) * 0.866 * tile + w / 2;
          const sy = (x + y + 1) * 0.5 * tile;
          if (!calm) {
            if (pointer) {
              const near = Math.hypot(sx - pointer[0], (sy - pointer[1]) * 1.73) / (tile * 3);
              if (near < 2.4) goal += Math.exp(-near * near * 1.6) * 0.75;
            }
            for (const wave of waves) {
              const ring = Math.hypot(sx - wave.at[0], (sy - wave.at[1]) * 1.73) / tile - wave.age * 13;
              if (Math.abs(ring) < 3) goal += Math.exp(-ring * ring * 0.7) * 0.8 * (1 - wave.age / 1.8);
            }
            light[i] *= fade;
            speed[i] += ((goal - tiles.height[i]) * 90 - speed[i] * 13) * delta;
            tiles.height[i] += speed[i] * delta;
          } else {
            tiles.height[i] = goal;
          }
          values[i * 3] = Math.max(tiles.height[i], -0.1);
          values[i * 3 + 1] = light[i] ** 1.4;
        }
        for (let i = 0; i < cells.length; i += 1) {
          const [x, y] = cells[i];
          const behind = Math.max(values[(tiles.find(x - 1, y) ?? i) * 3], values[(tiles.find(x, y - 1) ?? i) * 3]);
          values[i * 3 + 2] = Math.min(Math.max((behind - values[i * 3]) * 0.55, 0), 0.5);
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, stateBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, values, gl.DYNAMIC_DRAW);
        gl.uniform2f(uniform("uSize"), w, h);
        gl.uniform1f(uniform("uTile"), tile);
        gl.uniform2f(uniform("uOrigin"), w / 2, 0);
        COLORS.forEach((name) => gl.uniform3fv(uniform(`u${name[0].toUpperCase()}${name.slice(1)}`), colors[name]));
        gl.clearColor(...colors.page, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, BOX.length / 4, cells.length);
      };
    },
    { maxDpr: 2, onReady: () => setState("ready"), onFail: () => setState("failed") }
  );

  return (
    <div aria-hidden="true" className={`field pointer-events-none absolute inset-0 ${className}`}>
      {state === "failed" && <div className="field-fallback absolute inset-0" />}
      <canvas ref={canvas} className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ease-silk ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
