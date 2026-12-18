import {
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  SphereGeometry,
  WebGLRenderer,
} from "three";

// All parts share a single sphere mesh, squashed and rotated around joint groups.
export function createGoldfinch(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setSize(300, 300, false);
  const scene = new Scene();
  const camera = new OrthographicCamera(-1.96, 1.96, 1.96, -1.96, 0.1, 20);
  camera.position.set(0, 0, 6);
  const key = new DirectionalLight(0xfff2db, 2.15);
  key.position.set(-3, 5, 4);
  const rim = new DirectionalLight(0xffebaf, 3.8);
  rim.position.set(3, 3, -4);
  scene.add(new HemisphereLight(0xfff9ee, 0xffbb95, 1.6), key, rim);

  const sphere = new SphereGeometry(1, 28, 18);
  const materials = new Map<number, MeshStandardMaterial>();
  const gold = 0xffb820, honey = 0xe38409, yellow = 0xffcf45;
  const ivory = 0xfff1d3, orange = 0xf07c18, ink = 0x241311;

  function part(parent: Group, color: number, x: number, y: number, z: number,
                width: number, height: number, depth: number) {
    if (!materials.has(color)) {
      materials.set(color, new MeshStandardMaterial({
        color, roughness: color === ink ? 0.18 : 0.62,
      }));
    }
    const mesh = new Mesh(sphere, materials.get(color));
    mesh.scale.set(width, height, depth);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  const bird = new Group();
  scene.add(bird);
  const head = new Group();
  bird.add(head);
  head.position.set(0, 0.38, 0.12);
  part(bird, gold, 0, -0.36, -0.1, 0.71, 0.74, 0.79);
  part(bird, ivory, 0, -0.51, 0.2, 0.61, 0.59, 0.56);
  part(head, yellow, 0, 0, 0, 0.84, 0.79, 0.78);

  // A swept crest, split bill and a fan of tail feathers.
  for (let i = -1; i <= 1; i++) {
    const tuft = part(head, i ? gold : yellow, i * 0.15, 0.82, -0.14, 0.107, i ? 0.21 : 0.31, 0.1);
    tuft.rotation.set(-0.88, 0, -i * 0.45);
    const tail = part(bird, i ? honey : gold, i * 0.19, -0.47, -1.01, 0.15, 0.1, i ? 0.56 : 0.74);
    tail.rotation.set(-0.16, -i * 0.28, 0);
  }
  part(head, 0x9d4010, 0, -0.19, 0.83, 0.20, 0.06, 0.21);
  part(head, orange, 0, -0.11, 0.83, 0.24, 0.125, 0.27);
  part(head, 0xff9e24, 0, -0.235, 0.8, 0.17, 0.08, 0.2);

  const sides = [-1, 1].map(sign => {
    const eye = new Group();
    eye.position.set(sign * 0.375, 0.048, 0.674);
    eye.rotation.y = sign * 0.41;
    head.add(eye);
    part(eye, ink, 0, 0, 0, 0.138, 0.182, 0.085);
    part(eye, 0xffffff, -0.038, 0.067, 0.072, 0.047, 0.049, 0.021);
    part(eye, 0xffdda9, 0.049, -0.051, 0.077, 0.019, 0.019, 0.01);
    part(head, 0xff993c, sign * 0.54, -0.19, 0.56, 0.143, 0.07, 0.045).rotation.y = sign * 0.76;
    part(bird, orange, sign * 0.26, -1.046, 0.12, 0.153, 0.094, 0.23);

    const wing = new Group();
    bird.add(wing);
    wing.position.set(sign * 0.54, -0.2, -0.07);
    part(wing, honey, sign * 0.42, 0, -0.03, 0.57, 0.18, 0.5);
    for (let i = 0; i < 5; i++) {
      const feather = part(wing, [yellow, gold, 0xf8a910, 0xf0990c, honey][i],
        sign * (0.91 - i * 0.081), 0.035, 0.26 - i * 0.2,
        0.67 - i * 0.06, 0.113, 0.159);
      feather.rotation.y = sign * (i * 0.16 - 0.13);
    }
    part(wing, gold, sign * 0.355, 0.08, 0.17, 0.48, 0.172, 0.375);
    return { sign, eye, wing };
  });

  return {
    draw(t: number, yaw: number, pitch: number, speed: number, bank: number) {
      bird.rotation.set(-0.12 + 0.12 * speed, yaw * 0.72, bank, "ZXY");
      head.rotation.set(pitch, yaw * 0.29, 0.065 * Math.sin(t * 1.9));
      const blink = Math.min(1, Math.abs((t % 4.6) - 3.8) * 11 + 0.04);
      const beat = Math.sin(t * 19);
      for (const { sign, wing, eye } of sides) {
        eye.scale.y = blink;
        wing.rotation.set(0.24, sign * (0.56 - speed * 0.32),
          sign * (-0.77 + 0.075 * Math.sin(t * 3) + speed * (0.99 + beat * 0.83)), "ZYX");
      }
      renderer.render(scene, camera);
    },
    dispose() {
      sphere.dispose();
      materials.forEach(material => material.dispose());
      renderer.dispose();
    },
  };
}
