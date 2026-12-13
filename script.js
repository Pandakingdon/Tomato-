// 1. Setup Scene, Camera, and Renderer
const canvas = document.getElementById('bg-canvas');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x060609, 0.045);

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 1.4, 7.5);

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// 2. Studio Lighting (Red & Cyan Rim Lights like a Car Showroom)
const ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
scene.add(ambientLight);

const redLight = new THREE.PointLight(0xff3b30, 4, 25);
redLight.position.set(-4, 3, 4);
scene.add(redLight);

const cyanLight = new THREE.PointLight(0x00d2ff, 3, 25);
cyanLight.position.set(4, 2, -3);
scene.add(cyanLight);

// Overhead Glowing Studio Light Bars (Like the Video)
const barGeo = new THREE.BoxGeometry(6, 0.08, 0.15);
const barMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
for (let i = 0; i < 3; i++) {
  const lightBar = new THREE.Mesh(barGeo, barMat);
  lightBar.position.set(0, 4.2, -2 + i * 2);
  scene.add(lightBar);
}

// 3. Futuristic 3D Centerpiece Group
const centerpiece = new THREE.Group();
scene.add(centerpiece);

// Inner Metallic Core
const coreGeo = new THREE.IcosahedronGeometry(1.25, 1);
const coreMat = new THREE.MeshStandardMaterial({
  color: 0x15151f,
  metalness: 0.9,
  roughness: 0.15,
  emissive: 0x330505
});
const coreMesh = new THREE.Mesh(coreGeo, coreMat);
centerpiece.add(coreMesh);

// Glowing Wireframe Cage
const wireGeo = new THREE.IcosahedronGeometry(1.32, 1);
const wireMat = new THREE.MeshBasicMaterial({
  color: 0xff3b30,
  wireframe: true,
  transparent: true,
  opacity: 0.55
});
const wireMesh = new THREE.Mesh(wireGeo, wireMat);
centerpiece.add(wireMesh);

// Orbiting Gyro Rings
const ringGeo = new THREE.TorusGeometry(2.1, 0.03, 16, 100);
const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const ring1 = new THREE.Mesh(ringGeo, ringMat);
const ring2 = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
ring2.rotation.x = Math.PI / 2;
centerpiece.add(ring1, ring2);

centerpiece.position.y = 0.8;

// 4. Dark Studio Grid Floor
const gridHelper = new THREE.GridHelper(40, 40, 0xff3b30, 0x181824);
gridHelper.position.y = -1.2;
scene.add(gridHelper);

// Floating Dust Particles
const particleGeo = new THREE.BufferGeometry();
const particleCount = 350;
const posArray = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount * 3; i++) {
  posArray[i] = (Math.random() - 0.5) * 22;
}
particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const particleMat = new THREE.PointsMaterial({
  size: 0.04,
  color: 0xff6b5b
});
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

// 5. Interactive "Ignite Core" Button Boost
let spinMultiplier = 1;
const boostBtn = document.getElementById('boost-btn');
boostBtn.addEventListener('click', () => {
  spinMultiplier = 6;
  redLight.intensity = 9;
  gsap.to(centerpiece.scale, { x: 1.25, y: 1.25, z: 1.25, duration: 0.4, yoyo: true, repeat: 1 });
  setTimeout(() => {
    spinMultiplier = 1;
    redLight.intensity = 4;
  }, 1500);
});

// 6. Scroll-Linked 3D Camera Movement (GSAP ScrollTrigger)
gsap.registerPlugin(ScrollTrigger);

gsap.to(camera.position, {
  z: 4.2,
  y: 2.4,
  scrollTrigger: {
    trigger: 'body',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1.5
  }
});

gsap.to(centerpiece.position, {
  x: 1.8,
  scrollTrigger: {
    trigger: '#work',
    start: 'top bottom',
    end: 'bottom top',
    scrub: 1.5
  }
});

// 7. Touch & Mouse Parallax
let targetX = 0;
let targetY = 0;
window.addEventListener('pointermove', (e) => {
  targetX = (e.clientX / window.innerWidth - 0.5) * 1.2;
  targetY = (e.clientY / window.innerHeight - 0.5) * 0.8;
});

// 8. Animation Loop
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();

  coreMesh.rotation.y += 0.35 * delta * spinMultiplier;
  wireMesh.rotation.y -= 0.25 * delta * spinMultiplier;
  ring1.rotation.x += 0.6 * delta * spinMultiplier;
  ring1.rotation.y += 0.4 * delta * spinMultiplier;
  ring2.rotation.y -= 0.7 * delta * spinMultiplier;
  particles.rotation.y += 0.03 * delta;

  camera.position.x += (targetX - camera.position.x) * 0.05;
  camera.lookAt(0, 0.6, 0);

  renderer.render(scene, camera);
}
animate();

// 9. Handle Screen Resize / Tablet Rotation
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
