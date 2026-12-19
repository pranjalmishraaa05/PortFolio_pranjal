import * as THREE from 'three';
import { GLOW_LAYER, buildRig, newRigState, setupStage } from './scene';

/*
 * Career Journey — a scroll-driven 3D world. Every milestone is a floating
 * checkpoint platform; each career stage has its own environment. The Emperor
 * surfs between checkpoints and reacts when he lands. All geometry is procedural.
 */
export const STAGES = [
    { id: 'academy', name: 'The Academy', color: 0x9b6cff, bg: 0x0a0514, gesture: 'present' },
    { id: 'forge', name: "Founder's Forge", color: 0xff9a3c, bg: 0x120803, gesture: 'flex' },
    { id: 'studio', name: 'The AI Studios', color: 0x4fe3ff, bg: 0x020d16, gesture: 'point' },
    { id: 'frontier', name: 'Freelance Frontier', color: 0xffd54a, bg: 0x100c02, gesture: 'wave' },
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t) => t * t * (3 - 2 * t);
const lerpAngle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

const textSprite = (lines, color) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const g = c.getContext('2d');
    g.textAlign = 'center';
    g.fillStyle = color;
    g.shadowColor = color;
    g.shadowBlur = 20;
    g.font = 'bold 64px Inter, system-ui, sans-serif';
    g.fillText(lines[0], 256, 70);
    g.shadowBlur = 0;
    g.fillStyle = '#e5e5e5';
    g.font = '600 30px Inter, system-ui, sans-serif';
    g.fillText(lines[1].slice(0, 28), 256, 125);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    s.scale.set(4, 1.25, 1);
    return s;
};

export function createJourney(canvas, { milestones, mobile = false, onMilestone = () => {} }) {
    const n = milestones.length;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = !mobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(STAGES[0].bg);
    scene.fog = new THREE.FogExp2(STAGES[0].bg, 0.028);
    const disposeStage = setupStage(renderer, scene, { dpr: mobile ? 1.25 : 1.6 });
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 220);
    camera.layers.enable(GLOW_LAYER);

    scene.add(new THREE.HemisphereLight(0x8899ff, 0x110a00, 0.5));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.castShadow = !mobile;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
    scene.add(sun, sun.target);
    const stageLight = new THREE.PointLight(STAGES[0].color, 60, 22, 1.6);
    scene.add(stageLight);

    const disposables = [];
    const track = (o) => (disposables.push(o), o);

    // ---------- path ----------
    const P = milestones.map((_, i) => new THREE.Vector3(Math.sin(i * 0.95) * 5.5, Math.sin(i * 0.55) * 2.2, -i * 15));
    const ctrl = [];
    P.forEach((p, i) => {
        ctrl.push(p.clone().add(new THREE.Vector3(0, 0.25, 0)));
        if (i < n - 1) ctrl.push(p.clone().lerp(P[i + 1], 0.5).add(new THREE.Vector3(0, 3.2, 0)));
    });
    const curve = new THREE.CatmullRomCurve3(ctrl, false, 'catmullrom', 0.4);

    // a faint light-trail along the route
    const trailGeo = track(new THREE.TubeGeometry(curve, n * 24, 0.03, 6, false));
    const trail = new THREE.Mesh(trailGeo, track(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, toneMapped: false })));
    trail.position.y = -0.1;
    scene.add(trail);

    // ---------- shared materials / geometry ----------
    const deckMat = track(new THREE.MeshStandardMaterial({ color: 0x15151c, metalness: 0.95, roughness: 0.22 }));
    const rockMat = track(new THREE.MeshStandardMaterial({ color: 0x0d0c12, metalness: 0.4, roughness: 0.8, flatShading: true }));
    const goldMat = track(new THREE.MeshStandardMaterial({ color: 0xffc94a, metalness: 1, roughness: 0.22, emissive: 0x442200, emissiveIntensity: 0.4 }));
    const deckGeo = track(new THREE.CylinderGeometry(2.4, 2.4, 0.36, 6));
    const rockGeo = track(new THREE.ConeGeometry(2.3, 3.4, 6, 1));
    const ringGeo = track(new THREE.TorusGeometry(2.42, 0.045, 6, 6));
    const beamGeo = track(new THREE.CylinderGeometry(0.06, 0.06, 14, 8, 1, true));
    const cupGeo = track(
        new THREE.LatheGeometry(
            [[0, 0], [0.32, 0], [0.32, 0.06], [0.08, 0.12], [0.07, 0.4], [0.3, 0.55], [0.38, 0.95], [0.34, 0.95], [0.27, 0.6], [0, 0.55]].map(([x, y]) => new THREE.Vector2(x, y)),
            20
        )
    );
    const holoGeos = [
        track(new THREE.IcosahedronGeometry(0.55, 0)),
        track(new THREE.BoxGeometry(0.8, 0.8, 0.8)),
        track(new THREE.TorusGeometry(0.45, 0.14, 8, 24)),
        track(new THREE.OctahedronGeometry(0.6, 0)),
    ];

    // ---------- checkpoints ----------
    const checkpoints = milestones.map((m, i) => {
        const st = STAGES[m.stage];
        const g = new THREE.Group();
        g.position.copy(P[i]);
        const deck = new THREE.Mesh(deckGeo, deckMat);
        deck.receiveShadow = true;
        deck.position.y = -0.18;
        const rock = new THREE.Mesh(rockGeo, rockMat);
        rock.rotation.x = Math.PI;
        rock.position.y = -2.05;
        const ringMat = track(new THREE.MeshBasicMaterial({ color: st.color, toneMapped: false }));
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.layers.set(GLOW_LAYER);
        const beamMat = track(new THREE.MeshBasicMaterial({ color: st.color, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.set(1.9, 7, -1.1);
        const holoMat = track(new THREE.MeshBasicMaterial({ color: st.color, wireframe: true, transparent: true, opacity: 0.85, toneMapped: false }));
        const holo = new THREE.Mesh(holoGeos[m.stage], holoMat);
        holo.position.set(1.9, 2.2, -1.1);
        const cup = new THREE.Mesh(cupGeo, goldMat.clone());
        track(cup.material);
        cup.castShadow = true;
        cup.position.set(-1.7, 0, -1.5);
        cup.scale.setScalar(0.7);
        cup.material.transparent = true;
        cup.material.opacity = 0.35;
        const label = textSprite([String(i + 1).padStart(2, '0'), m.org], '#' + st.color.toString(16).padStart(6, '0'));
        track(label.material.map);
        track(label.material);
        label.position.set(-0.6, 2.7, -2.2);
        label.scale.multiplyScalar(0.75);
        g.add(deck, rock, ring, beam, holo, cup, label);
        scene.add(g);
        return { g, ring, beam, holo, cup, label, reached: false };
    });

    // ---------- stage environments ----------
    const stageGroups = STAGES.map((st, si) => {
        const idx = milestones.map((m, i) => (m.stage === si ? i : -1)).filter((i) => i >= 0);
        const group = new THREE.Group();
        scene.add(group);
        if (!idx.length) return { group, particles: null };
        const z0 = P[idx[0]].z + 10;
        const z1 = P[idx[idx.length - 1]].z - 10;
        const count = mobile ? 18 : 40;
        const mat = track(new THREE.MeshStandardMaterial({ color: st.color, emissive: st.color, emissiveIntensity: 0.35, metalness: 0.7, roughness: 0.25, transparent: si === 2, opacity: si === 2 ? 0.55 : 1, side: THREE.DoubleSide }));
        const geo = track(
            si === 0 ? new THREE.OctahedronGeometry(0.7, 0)
                : si === 1 ? new THREE.BoxGeometry(1, 1, 1)
                    : si === 2 ? new THREE.BoxGeometry(2.4, 1.4, 0.04)
                        : new THREE.PlaneGeometry(0.8, 1.1)
        );
        const inst = new THREE.InstancedMesh(geo, mat, count);
        const m4 = new THREE.Matrix4();
        const q = new THREE.Quaternion();
        for (let k = 0; k < count; k++) {
            const side = k % 2 ? 1 : -1;
            const pos = new THREE.Vector3(side * (9 + Math.random() * 14), -6 + Math.random() * 16, z0 + (z1 - z0) * Math.random());
            q.setFromEuler(new THREE.Euler(Math.random() * 3, Math.random() * 3, si === 2 ? 0 : Math.random() * 3));
            if (si === 2) q.setFromEuler(new THREE.Euler(0, -side * 0.6, 0));
            const s = si === 1 ? 0.5 + Math.random() * 1.4 : 0.6 + Math.random() * 1.2;
            m4.compose(pos, q, new THREE.Vector3(s, si === 0 ? s * 1.8 : s, s));
            inst.setMatrixAt(k, m4);
        }
        group.add(inst);

        // stage set-pieces
        if (si === 0 || si === 3) {
            for (let k = 0; k < 3; k++) {
                const arch = new THREE.Mesh(track(new THREE.TorusGeometry(12, 0.06, 6, 64, Math.PI)), track(new THREE.MeshBasicMaterial({ color: st.color, toneMapped: false })));
                arch.position.set(0, -1, z0 - ((z0 - z1) * (k + 0.5)) / 3);
                group.add(arch);
            }
        }

        // particles: dust (academy) · embers (forge) · data rain (studio) · gold glitter (frontier)
        const N = mobile ? 120 : 320;
        const arr = new Float32Array(N * 3);
        for (let k = 0; k < N; k++) arr.set([(Math.random() - 0.5) * 50, -8 + Math.random() * 22, z0 + (z1 - z0) * Math.random()], k * 3);
        const pg = track(new THREE.BufferGeometry());
        pg.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        const pts = new THREE.Points(pg, track(new THREE.PointsMaterial({ color: st.color, size: si === 2 ? 0.09 : 0.12, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })));
        group.add(pts);
        return { group, particles: pts, dir: si === 2 ? -1 : si === 1 ? 1 : 0.25, range: [z1, z0] };
    });

    // deep-space floor grid + stars
    const grid = new THREE.GridHelper(400, 100, 0x444466, 0x1a1a28);
    track(grid.geometry);
    track(grid.material);
    grid.material.transparent = true;
    grid.material.opacity = 0.35;
    grid.position.set(0, -14, P[n - 1].z / 2);
    scene.add(grid);
    const S = mobile ? 400 : 1200;
    const sArr = new Float32Array(S * 3);
    for (let k = 0; k < S; k++) sArr.set([(Math.random() - 0.5) * 200, Math.random() * 80 - 10, 20 - Math.random() * (n * 15 + 60)], k * 3);
    const sGeo = track(new THREE.BufferGeometry());
    sGeo.setAttribute('position', new THREE.BufferAttribute(sArr, 3));
    scene.add(new THREE.Points(sGeo, track(new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.6 }))));

    // ---------- the Emperor ----------
    const rig = buildRig();
    const rs = newRigState();
    const emperor = new THREE.Group();
    const facer = new THREE.Group();
    facer.rotation.y = Math.PI / 2;
    facer.add(rig.root);
    emperor.add(facer);
    emperor.scale.setScalar(1.15);
    rig.root.traverse((o) => o.isMesh && (o.castShadow = !mobile));
    scene.add(emperor);

    // ---------- sizing ----------
    const resize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.fov = camera.aspect < 0.8 ? 70 : 52;
        camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    // ---------- loop ----------
    let target = 0;
    let prog = 0;
    let active = true;
    let raf = 0;
    let current = -1;
    let yaw = 0;
    let lastYaw = 0;
    const clock = new THREE.Clock();
    const pos = new THREE.Vector3();
    const ahead = new THREE.Vector3();
    const camPos = new THREE.Vector3(0, 4, 12);
    const look = new THREE.Vector3();
    const tmpCol = new THREE.Color();
    const stageCol = new THREE.Color();

    const frame = () => {
        raf = requestAnimationFrame(frame);
        if (!active) return;
        const dt = Math.min(0.05, clock.getDelta());
        const t = clock.elapsedTime;
        const prevProg = prog;
        prog += (target - prog) * (1 - Math.exp(-dt * 5));

        // dwell on each platform, fly between them
        const s = prog * (n - 1);
        const base = Math.min(n - 2, Math.floor(s));
        const f = s - base;
        const flight = smooth(clamp01((f - 0.22) / 0.56));
        const u = (base + flight) / (n - 1);
        const air = Math.sin(flight * Math.PI); // 0 when landed, 1 mid-flight
        curve.getPoint(Math.min(1, u), pos);
        curve.getPoint(Math.min(1, u + 0.01), ahead);

        const idx = Math.round(s);
        if (idx !== current) {
            current = idx;
            const m = milestones[idx];
            rs.gesture = STAGES[m.stage].gesture;
            rs.gestureStart = t;
            onMilestone(idx);
        }
        if (air > 0.6 && Math.abs(prog - prevProg) > 0.0004 && t - rs.trickStart > 2.5 && Math.random() < 0.02) rs.trickStart = t;

        // orientation: along the path in flight, toward camera when landed
        const dir = ahead.clone().sub(pos);
        const travelYaw = Math.atan2(-dir.x, -dir.z || -0.0001);
        const toCam = camPos.clone().sub(pos);
        const faceYaw = Math.atan2(-toCam.z, toCam.x);
        yaw = lerpAngle(yaw, lerpAngle(travelYaw, faceYaw, (1 - air) * 0.75), 1 - Math.exp(-dt * 6));
        rs.vx = Math.max(-1, Math.min(1, (yaw - lastYaw) * 25));
        lastYaw = yaw;
        rs.scrollVel = Math.min(1, Math.abs(prog - prevProg) * 400);
        rs.mouse.x = 0;
        rs.mouse.y = -0.2;
        emperor.position.copy(pos);
        emperor.rotation.y = yaw;
        rig.update(t, rs);

        // cinematic camera: chase in flight, slow orbit while landed
        const orbit = travelYaw + 0.55 + (1 - air) * (0.35 + Math.sin(t * 0.25) * 0.12);
        const dist = 7.8 - (1 - air) * 1.6;
        const want = new THREE.Vector3(Math.sin(orbit) * dist, 2.6 + air * 1.4, Math.cos(orbit) * dist).add(pos);
        camPos.lerp(want, 1 - Math.exp(-dt * 3.2));
        camera.position.copy(camPos);
        look.lerp(pos.clone().add(new THREE.Vector3(0, 1.1, 0)).add(ahead.clone().sub(pos).multiplyScalar(air * 20)), 1 - Math.exp(-dt * 5));
        camera.lookAt(look);

        sun.position.copy(pos).add(new THREE.Vector3(6, 12, 6));
        sun.target.position.copy(pos);

        // stage atmosphere follows the nearest checkpoint
        const st = STAGES[milestones[current].stage];
        stageCol.setHex(st.bg);
        scene.background.lerp(stageCol, 1 - Math.exp(-dt * 2));
        scene.fog.color.copy(scene.background);
        tmpCol.setHex(st.color);
        stageLight.color.lerp(tmpCol, 1 - Math.exp(-dt * 3));
        stageLight.position.copy(P[current]).add(new THREE.Vector3(0, 3, 2));

        // checkpoints: trophies light up once reached
        checkpoints.forEach((c, i) => {
            const reached = i <= current;
            c.holo.rotation.y = t * 0.8 + i;
            c.holo.rotation.x = t * 0.4;
            c.holo.position.y = 2.2 + Math.sin(t * 1.5 + i) * 0.2;
            c.beam.material.opacity = i === current ? 0.35 + Math.sin(t * 4) * 0.08 : 0.1;
            c.ring.scale.setScalar(i === current ? 1 + Math.sin(t * 3) * 0.02 : 1);
            const cupY = reached ? 0.25 + Math.sin(t * 2 + i) * 0.12 : 0;
            c.cup.position.y += (cupY - c.cup.position.y) * 0.08;
            c.cup.rotation.y += reached ? dt * 1.4 : 0;
            c.cup.material.opacity += ((reached ? 1 : 0.3) - c.cup.material.opacity) * 0.08;
            c.cup.material.emissiveIntensity = reached ? 0.8 + Math.sin(t * 3) * 0.2 : 0.1;
            c.label.material.opacity = i === current ? 0 : Math.max(0.2, 0.9 - Math.abs(i - s) * 0.3);
        });

        // environment motion (only near the camera)
        stageGroups.forEach((sg, si) => {
            if (!sg.particles) return;
            const near = sg.range[0] - 25 < pos.z && pos.z < sg.range[1] + 25;
            sg.group.visible = near;
            if (!near) return;
            sg.group.children[0].rotation.y = Math.sin(t * 0.05 + si) * 0.03;
            const a = sg.particles.geometry.attributes.position;
            for (let k = 1; k < a.array.length; k += 3) {
                a.array[k] += sg.dir * dt * (si === 2 ? 6 : 1.2);
                if (a.array[k] > 14) a.array[k] = -8;
                if (a.array[k] < -8) a.array[k] = 14;
            }
            a.needsUpdate = true;
        });

        renderer.render(scene, camera);
    };
    frame();

    return {
        setProgress(p) {
            target = clamp01(p);
        },
        setActive(v) {
            active = v;
            if (v) clock.getDelta();
        },
        resize,
        dispose() {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
            disposables.forEach((d) => d.dispose?.());
            rig.dispose();
            disposeStage();
            renderer.dispose();
        },
    };
}
