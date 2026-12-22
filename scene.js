/* Hero 3D background: a floating wireframe "core", orbiting chips and a particle field. */
(function () {
  const canvas = document.getElementById('scene');
  if (!canvas || !window.THREE) return;
  let renderer;
  try {
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return; // CSS background remains
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch (e) { return; }

  const small = matchMedia('(max-width: 760px)').matches;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = 14;

  const wire = (geo, color, opacity) => new THREE.Mesh(geo,
    new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity }));
  const core = new THREE.Group();
  core.add(wire(new THREE.IcosahedronGeometry(3.6, 1), 0x3d7bff, 0.22));
  core.add(wire(new THREE.TorusKnotGeometry(1.7, 0.42, small ? 70 : 120, 10), 0x9b5cff, 0.16));
  scene.add(core);

  // Small "microchips" drifting around the core
  const chips = [];
  const box = new THREE.BoxGeometry(0.7, 0.7, 0.14);
  const edges = new THREE.EdgesGeometry(box);
  for (let i = 0; i < (small ? 7 : 16); i++) {
    const chip = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: i % 3 ? 0x56e1ff : 0x9b5cff, transparent: true, opacity: 0.55 }));
    chip.userData = { r: 5 + Math.random() * 6, a: Math.random() * 6.28, y: (Math.random() - 0.5) * 10, s: 0.04 + Math.random() * 0.08 };
    chips.push(chip); scene.add(chip);
  }

  const count = small ? 500 : 1400;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < pos.length; i += 3) {
    pos[i] = (Math.random() - 0.5) * 44;
    pos[i + 1] = (Math.random() - 0.5) * 26;
    pos[i + 2] = (Math.random() - 0.5) * 20 - 4;
  }
  const dots = new THREE.BufferGeometry();
  dots.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(dots, new THREE.PointsMaterial({ color: 0x7fb6ff, size: 0.05, transparent: true, opacity: 0.75 }));
  scene.add(stars);

  let mx = 0, my = 0, visible = true, frame = 0, t = 0, last = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

  function draw(now) {
    const dt = Math.min((now - last) / 1000 || 0, 0.05); last = now; t += dt;
    core.rotation.x = t * 0.09 + my * 0.5;
    core.rotation.y = t * 0.13 + mx * 0.7;
    stars.rotation.y = t * 0.012 + mx * 0.06;
    stars.position.y = scrollY * 0.002;
    chips.forEach(c => {
      const d = c.userData, a = d.a + t * d.s;
      c.position.set(core.position.x + Math.cos(a) * d.r, d.y + Math.sin(t * 0.6 + d.a) * 0.4, Math.sin(a) * d.r * 0.5);
      c.rotation.set(a, a * 1.4, 0);
    });
    camera.position.x += (mx * 1.4 - camera.position.x) * 0.04;
    camera.position.y += (-my - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  function loop(now) { draw(now); frame = requestAnimationFrame(loop); }
  function toggle() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !still) { last = performance.now(); frame = requestAnimationFrame(loop); }
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    core.position.set(w > 1000 ? 4.4 : 0, w > 1000 ? 0 : -3, 0);
    draw(last);
  }
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', toggle);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; toggle(); }).observe(canvas);
  resize();
})();
