import { Camera, Mesh, Program, Renderer, Torus, Transform } from "ogl";

const vertex = `
attribute vec3 position, normal;
uniform mat4 modelViewMatrix, projectionMatrix;
uniform mat3 normalMatrix;
varying vec3 vNormal, vPosition;
void main() {
  vNormal = normalMatrix * normal;
  vec4 p = modelViewMatrix * vec4(position, 1.);
  vPosition = p.xyz;
  gl_Position = projectionMatrix * p;
}`;

// Warm anodised metal under a wide softbox and two narrow strip lights.
const fragment = `
precision highp float;
varying vec3 vNormal, vPosition;
void main() {
  vec3 n = normalize(vNormal);
  vec3 r = reflect(normalize(vPosition), n);
  float h = dot(r, normalize(vec3(-.35,.9,.18)));
  vec3 c = mix(vec3(.19,.025,.045), vec3(1.,.235,.035), smoothstep(-.75,.45,h));
  c += vec3(.44,.25,.17)*smoothstep(.3,.94,h);
  c += vec3(.99,.82,.61)*exp(-abs(h-.76)*22.);
  c += vec3(.84,.74,.93)*exp(-abs(h+.48)*16.);
  c += vec3(.8,.31,.11)*pow(1.-abs(n.z),3.);
  c *= smoothstep(.0,.65,length(vPosition.xy))*.67+.33;
  gl_FragColor = vec4(c,1.);
}`;

export function mount(host: HTMLElement) {
  const canvas = document.createElement("canvas");
  if (!canvas.getContext("webgl2", {alpha:true, antialias:true})) return;
  const renderer = new Renderer({canvas, alpha:true, antialias:true});
  const {gl} = renderer;
  const camera = new Camera(gl, {left:-1.12, right:1.12, top:1.12, bottom:-1.12, near:.1, far:10});
  camera.position.z = 4;
  const scene = new Transform();
  const geometry = new Torus(gl, {radius:.33, tube:.115, radialSegments:48, tubularSegments:100});
  const program = new Program(gl, {vertex, fragment});
  const petals = Array.from({length:6}, (_,i) => {
    const arm = new Transform();
    arm.rotation.z = i * Math.PI / 3;
    arm.setParent(scene);
    const ring = new Mesh(gl, {geometry, program});
    ring.position.x = .535;
    ring.scale.set(1.2,1,1);
    ring.setParent(arm);
    return ring;
  });
  let frame = 0, x = 0, y = 0, visible = false;
  const start = performance.now();
  function draw() {
    frame = 0;
    if (!visible || document.hidden || gl.isContextLost()) return;
    const t = Math.min(1,(performance.now()-start)/1800);
    const intro = (1-t)**3;
    const scroll = Math.max(0,-host.getBoundingClientRect().top / host.offsetHeight);
    scene.rotation.set(.16+y*.32, -.12+x*.32, .32+scroll*.85-intro*.8);
    petals.forEach(ring => { ring.rotation.x = .72+intro*.55+scroll*.45; });
    renderer.render({scene, camera});
    if (!canvas.parentNode) host.append(canvas);
    if (t < 1) schedule();
  }
  function schedule() {
    if (!frame && visible) frame = requestAnimationFrame(draw);
  }
  function pointer(event: PointerEvent) {
    const rect = host.getBoundingClientRect();
    x = (event.clientX-rect.left)/rect.width-.5;
    y = (event.clientY-rect.top)/rect.height-.5;
    schedule();
  }
  const resize = new ResizeObserver(() => {
    const size = Math.min(1280, Math.round(host.clientWidth*devicePixelRatio));
    renderer.setSize(size,size);
    schedule();
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  const lost = () => canvas.remove();
  canvas.addEventListener("webglcontextlost", lost);
  observer.observe(host);
  resize.observe(host);
  host.addEventListener("pointermove",pointer);
  window.addEventListener("scroll",schedule,{passive:true});
  document.addEventListener("visibilitychange",schedule);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    host.removeEventListener("pointermove",pointer);
    window.removeEventListener("scroll",schedule);
    document.removeEventListener("visibilitychange",schedule);
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.remove();
    geometry.remove();
    program.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
