import { useEffect, useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";

/**
 * A layered neural network rendered in ink: nodes as ringed discs, edges as hairlines,
 * and small "signals" travelling along random edges. It reacts to the cursor and to scroll.
 * This is the only 3D scene on the page — it carries meaning (the subject is AI), not decoration.
 */

const LAYERS = [5, 8, 9, 7, 3];
const INK = "#0d0d0d";
const PAPER = "#f3f0e9";

// deterministic PRNG so the network is stable between renders
function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const vert = /* glsl */ `
  uniform float uSize; uniform float uPR;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position,1.0);
    gl_PointSize = uSize * uPR * (11.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }`;
const frag = /* glsl */ `
  uniform vec3 uRing; uniform vec3 uFill; uniform float uRingW;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float edge = smoothstep(0.5, 0.46, d);
    vec3 c = d > (0.5 - uRingW) ? uRing : uFill;
    gl_FragColor = vec4(c, edge);
  }`;

export default function NeuralField({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // WebGL unavailable — the page works without the scene
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(pr);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new Scene();
    const camera = new PerspectiveCamera(38, 1, 0.1, 100);
    const group = new Group();
    scene.add(group);

    // --- nodes
    const rnd = mulberry32(93);
    const nodes: [number, number, number][] = [];
    const layerIdx: number[][] = [];
    LAYERS.forEach((n, li) => {
      const ids: number[] = [];
      for (let j = 0; j < n; j++) {
        const x = (li - (LAYERS.length - 1) / 2) * 2.4;
        const y = (j - (n - 1) / 2) * 1.05 + (rnd() - 0.5) * 0.25;
        const z = (rnd() - 0.5) * 3;
        ids.push(nodes.length);
        nodes.push([x, y, z]);
      }
      layerIdx.push(ids);
    });

    const nodePos = new Float32Array(nodes.flat());
    const nodeGeo = new BufferGeometry();
    nodeGeo.setAttribute("position", new BufferAttribute(nodePos, 3));
    const nodeMat = new ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      uniforms: { uSize: { value: 17 }, uPR: { value: pr }, uRing: { value: new Color(INK) }, uFill: { value: new Color(PAPER) }, uRingW: { value: 0.12 } },
    });
    group.add(new Points(nodeGeo, nodeMat));

    // --- edges
    const edges: [number, number][] = [];
    for (let l = 0; l < layerIdx.length - 1; l++) for (const a of layerIdx[l]) for (const b of layerIdx[l + 1]) edges.push([a, b]);
    const linePos = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], i) => {
      linePos.set(nodes[a], i * 6);
      linePos.set(nodes[b], i * 6 + 3);
    });
    const lineGeo = new BufferGeometry();
    lineGeo.setAttribute("position", new BufferAttribute(linePos, 3));
    const lineMat = new LineBasicMaterial({ color: INK, transparent: true, opacity: 0.2 });
    group.add(new LineSegments(lineGeo, lineMat));

    // --- signals travelling along edges
    const PULSES = 34;
    const pulse = Array.from({ length: PULSES }, () => ({ e: Math.floor(rnd() * edges.length), t: rnd(), s: 0.18 + rnd() * 0.3 }));
    const pulsePos = new Float32Array(PULSES * 3);
    const pulseGeo = new BufferGeometry();
    pulseGeo.setAttribute("position", new BufferAttribute(pulsePos, 3));
    const pulseMat = new ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      uniforms: { uSize: { value: 8 }, uPR: { value: pr }, uRing: { value: new Color(INK) }, uFill: { value: new Color(INK) }, uRingW: { value: 0.5 } },
    });
    group.add(new Points(pulseGeo, pulseMat));

    const updatePulses = (dt: number) => {
      for (let i = 0; i < PULSES; i++) {
        const p = pulse[i];
        p.t += p.s * dt;
        if (p.t >= 1) {
          p.t = 0;
          p.e = Math.floor(Math.random() * edges.length);
        }
        const [a, b] = edges[p.e];
        for (let k = 0; k < 3; k++) pulsePos[i * 3 + k] = nodes[a][k] + (nodes[b][k] - nodes[a][k]) * p.t;
      }
      pulseGeo.attributes.position.needsUpdate = true;
    };

    // --- sizing
    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.position.set(0, 0, camera.aspect < 0.8 ? 20 : camera.aspect < 1.2 ? 16 : 13.5);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // --- interaction
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting), { threshold: 0 });
    io.observe(el);

    let raf = 0;
    let last = performance.now();
    let time = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      time += dt;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      const sc = Math.min(1.5, window.scrollY / window.innerHeight);
      group.rotation.y = -0.45 + Math.sin(time * 0.25) * 0.22 + mouse.x * 0.35 + sc * 0.9;
      group.rotation.x = mouse.y * 0.14 + sc * 0.2;
      updatePulses(dt);
      renderer.render(scene, camera);
    };

    if (reduced) {
      group.rotation.y = -0.45;
      updatePulses(0.4);
      renderer.render(scene, camera);
      const rr = new ResizeObserver(() => renderer.render(scene, camera));
      rr.observe(el);
      return () => {
        rr.disconnect();
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        [nodeGeo, lineGeo, pulseGeo].forEach((g) => g.dispose());
        [nodeMat, lineMat, pulseMat].forEach((m) => m.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    }

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      [nodeGeo, lineGeo, pulseGeo].forEach((g) => g.dispose());
      [nodeMat, lineMat, pulseMat].forEach((m) => m.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className={className} aria-hidden />;
}
