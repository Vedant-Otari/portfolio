import { useEffect } from "react";

const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) || "Shader failed to compile");
  }
  return shader;
};

export const createProgram = (gl, vertex, fragment) => {
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "Program failed to link");
  }
  gl.useProgram(program);

  const locations = {};
  const uniform = (name) => {
    if (!(name in locations)) locations[name] = gl.getUniformLocation(program, name);
    return locations[name];
  };
  return { program, uniform };
};

/**
 * Runs a WebGL scene on a canvas. It starts once the page is idle, and only draws
 * while the canvas is on screen. `setup(gl)` returns `frame({ time, delta, width, height, dpr })`.
 */
export function useGLScene(canvasRef, setup, { maxDpr = 1.5, onReady, onFail } = {}) {
  useEffect(() => {
    const canvas = canvasRef.current;
    let stop = () => {};
    const start = () => {
      try {
        stop = run(canvas, setup, { maxDpr, onReady, onFail });
      } catch (error) {
        onFail?.(error);
      }
    };
    const idle = window.requestIdleCallback ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 200);
    return () => {
      if (window.cancelIdleCallback) cancelIdleCallback(idle);
      else clearTimeout(idle);
      stop();
    };
    // The scene is created once per canvas. Live values are read through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function run(canvas, setup, { maxDpr, onReady, onFail }) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "low-power" });
  if (!gl) throw new Error("WebGL is unavailable");
  const frame = setup(gl);

  let raf = 0;
  let visible = false;
  let last = 0;
  let time = 0;
  let dpr = 1;
  let ready = false;

  const render = (delta = 0) => {
    if (gl.isContextLost()) return;
    frame({ time, delta, width: canvas.width, height: canvas.height, dpr });
    if (!ready) {
      ready = true;
      onReady?.();
    }
  };
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const delta = Math.min((now - last) / 1000, 0.034);
    time += delta;
    last = now;
    render(delta);
  };
  const sync = () => {
    const shouldRun = visible && !document.hidden;
    if (shouldRun && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (!shouldRun && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const resize = new ResizeObserver(() => {
    dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    render();
  });
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const lost = (event) => {
    event.preventDefault();
    onFail?.(new Error("WebGL context lost"));
  };

  resize.observe(canvas);
  intersection.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  canvas.addEventListener("webglcontextlost", lost);
  return () => {
    cancelAnimationFrame(raf);
    resize.disconnect();
    intersection.disconnect();
    document.removeEventListener("visibilitychange", sync);
    canvas.removeEventListener("webglcontextlost", lost);
  };
}
