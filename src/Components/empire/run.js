import * as THREE from 'three';
import { GLOW_LAYER, buildRig, newRigState, setupStage } from '../emperor/scene';

/*
 * Emperor Run — a tiny endless hover-board runner through the empire.
 * 3 lanes · dodge crystals · collect crowns · fly through section gates.
 */
const LANES = [-2.6, 0, 2.6];
const SPAWN_Z = -95;
const GATE_EVERY = 170;

const labelSprite = (text) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const g = c.getContext('2d');
    g.font = 'bold 64px Inter, system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = '#9b6cff';
    g.shadowBlur = 24;
    g.fillStyle = '#ffffff';
    g.fillText(text.toUpperCase(), 256, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    s.scale.set(5, 1.25, 1);
    return s;
};

export function createRun(canvas, { mobile = false, gates = [], onScore = () => {}, onGate = () => {}, onOver = () => {} } = {}) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05030a);
    scene.fog = new THREE.Fog(0x05030a, 25, 95);
    const disposeStage = setupStage(renderer, scene, { dpr: mobile ? 1.25 : 1.5 });

    const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 200);
    camera.layers.enable(GLOW_LAYER);

    // ---------- world ----------
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(16, 260),
        new THREE.MeshStandardMaterial({ color: 0x0b0a12, metalness: 0.7, roughness: 0.35 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -0.6, -110);
    scene.add(floor);
    const grid = new THREE.GridHelper(260, 104, 0x9b6cff, 0x2a2140);
    grid.material.transparent = true;
    grid.material.opacity = 0.4;
    grid.position.set(0, -0.58, -110);
    scene.add(grid);
    const railMat = new THREE.MeshBasicMaterial({ color: 0x7cf3ff, toneMapped: false });
    [-4.4, 4.4].forEach((x) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 260), railMat);
        rail.position.set(x, -0.5, -110);
        scene.add(rail);
    });
    const S = mobile ? 300 : 800;
    const sPos = new Float32Array(S * 3);
    for (let i = 0; i < S; i++) sPos.set([(Math.random() - 0.5) * 120, Math.random() * 40 + 2, -Math.random() * 160], i * 3);
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    const stars = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 0.15, color: 0xb9a8ff, transparent: true, opacity: 0.7 }));
    scene.add(stars);

    // ---------- player ----------
    const rig = buildRig();
    const rs = newRigState();
    const player = new THREE.Group();
    const facer = new THREE.Group();
    facer.rotation.y = Math.PI / 2; // board nose points down the track
    facer.add(rig.root);
    player.add(facer);
    scene.add(player);

    // ---------- pooled objects ----------
    const crystalGeo = new THREE.OctahedronGeometry(0.85, 0);
    const crystalMat = new THREE.MeshStandardMaterial({ color: 0x2a0f40, metalness: 0.6, roughness: 0.2, emissive: 0x5a1f8a, emissiveIntensity: 0.6 });
    const edgeMat = new THREE.LineBasicMaterial({ color: 0xff4fa0 });
    const crystalEdges = new THREE.EdgesGeometry(crystalGeo);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffc94a, metalness: 1, roughness: 0.25, emissive: 0x553300, emissiveIntensity: 0.5 });
    const ringGeo = new THREE.TorusGeometry(0.32, 0.07, 8, 20);
    const spikeGeo = new THREE.ConeGeometry(0.06, 0.2, 4);
    const gateGeo = new THREE.TorusGeometry(4.2, 0.12, 10, 64);
    const gateMat = new THREE.MeshBasicMaterial({ color: 0x9b6cff, toneMapped: false, transparent: true, opacity: 0.9 });

    const makeCrystal = () => {
        const m = new THREE.Mesh(crystalGeo, crystalMat);
        m.add(new THREE.LineSegments(crystalEdges, edgeMat));
        m.scale.set(1, 1.3, 1);
        return m;
    };
    const makeCrown = () => {
        const g = new THREE.Group();
        const ring = new THREE.Mesh(ringGeo, goldMat);
        ring.rotation.x = Math.PI / 2;
        g.add(ring);
        for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2;
            const s = new THREE.Mesh(spikeGeo, goldMat);
            s.position.set(Math.sin(a) * 0.3, 0.14, Math.cos(a) * 0.3);
            g.add(s);
        }
        return g;
    };

    let objects = [];
    const spawn = (type, lane, z, y = 0) => {
        const mesh = type === 'crystal' ? makeCrystal() : makeCrown();
        mesh.position.set(LANES[lane], y + (type === 'crystal' ? 0.45 : 0.6), z);
        scene.add(mesh);
        objects.push({ type, lane, mesh, y });
    };
    const spawnGate = (z, section) => {
        const g = new THREE.Group();
        const ring = new THREE.Mesh(gateGeo, gateMat);
        g.add(ring);
        const label = labelSprite(section.label);
        label.position.y = 2.9;
        g.add(label);
        g.position.set(0, 1.6, z);
        scene.add(g);
        objects.push({ type: 'gate', mesh: g, section, label });
    };
    const removeObj = (o) => {
        scene.remove(o.mesh);
        if (o.label) {
            o.label.material.map.dispose();
            o.label.material.dispose();
        }
    };

    // ---------- game state ----------
    let mode = 'ready';
    let lane = 1;
    let px = 0;
    let py = 0;
    let vy = 0;
    let speed = 18;
    let dist = 0;
    let nextSpawn = 20;
    let nextGate = GATE_EVERY * 0.5;
    let gateIdx = 0;
    let crowns = 0;
    let shake = 0;

    const reset = () => {
        objects.forEach(removeObj);
        objects = [];
        lane = 1;
        px = 0;
        py = 0;
        vy = 0;
        speed = 18;
        dist = 0;
        nextSpawn = 20;
        nextGate = GATE_EVERY * 0.5;
        crowns = 0;
        onScore(0, 0);
    };

    const spawnRow = (z) => {
        const r = Math.random();
        const blocked = r < 0.35 ? [((Math.random() * 3) | 0)] : r < 0.75 ? [0, 1, 2].sort(() => Math.random() - 0.5).slice(0, 2) : [];
        blocked.forEach((l) => spawn('crystal', l, z));
        const free = [0, 1, 2].filter((l) => !blocked.includes(l));
        const cl = free[(Math.random() * free.length) | 0];
        const arc = blocked.length === 0 && Math.random() < 0.5;
        for (let i = 0; i < (arc ? 4 : 3); i++) spawn('crown', cl, z - i * 2.2, arc ? Math.sin((i / 3) * Math.PI) * 1.6 : 0);
    };

    // ---------- sizing ----------
    const resize = () => {
        const w = canvas.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.fov = camera.aspect < 0.8 ? 78 : 62;
        camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    // ---------- loop ----------
    const clock = new THREE.Clock();
    let raf = 0;
    let paused = false;
    const frame = () => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, clock.getDelta());
        const t = clock.elapsedTime;
        if (paused) return;

        if (mode === 'play') {
            speed = Math.min(42, speed + dt * 0.45);
            const dz = speed * dt;
            dist += dz;

            nextSpawn -= dz;
            if (nextSpawn <= 0) {
                spawnRow(SPAWN_Z);
                nextSpawn = Math.max(9, 16 - speed * 0.15) + Math.random() * 5;
            }
            nextGate -= dz;
            if (nextGate <= 0 && gates.length) {
                spawnGate(SPAWN_Z - 6, gates[gateIdx % gates.length]);
                gateIdx++;
                nextGate = GATE_EVERY;
                nextSpawn = Math.max(nextSpawn, 12);
            }

            // physics
            vy -= 30 * dt;
            py = Math.max(0, py + vy * dt);
            if (py === 0) vy = 0;

            // move + collide
            for (const o of objects) {
                o.mesh.position.z += dz;
                if (o.type === 'crown') o.mesh.rotation.y += dt * 3;
                if (o.type === 'crystal') o.mesh.rotation.y += dt;
                if (o.type === 'gate') {
                    o.mesh.rotation.z += dt * 0.6;
                    if (!o.passed && o.mesh.position.z > 0) {
                        o.passed = true;
                        onGate(o.section);
                    }
                    continue;
                }
                if (o.hit || Math.abs(o.mesh.position.z) > 0.9 || o.lane !== lane) continue;
                if (o.type === 'crown' && Math.abs(py - o.y) < 1.1) {
                    o.hit = true;
                    o.mesh.visible = false;
                    crowns++;
                    onScore(crowns, Math.floor(dist));
                } else if (o.type === 'crystal' && py < 1.0) {
                    mode = 'over';
                    shake = 0.6;
                    rs.gesture = 'dizzy';
                    rs.gestureStart = t;
                    onOver(crowns, Math.floor(dist));
                }
            }
            objects = objects.filter((o) => {
                if (o.mesh.position.z > 12) {
                    removeObj(o);
                    return false;
                }
                return true;
            });
            grid.position.z = -110 + (dist % 2.5);
            if (Math.floor(dist) % 10 === 0) onScore(crowns, Math.floor(dist));
        } else if (mode === 'ready') {
            grid.position.z = -110 + ((t * 6) % 2.5);
        }

        px += (LANES[lane] - px) * Math.min(1, dt * 12);
        player.position.set(px, py, 0);
        rs.scrollVel = mode === 'play' ? Math.min(1, speed / 40) : 0;
        rig.update(t, rs);

        shake = Math.max(0, shake - dt);
        const sh = shake * 0.5;
        camera.position.set(px * 0.55 + (Math.random() - 0.5) * sh, 3.4 + py * 0.35 + (Math.random() - 0.5) * sh, 7.5);
        camera.lookAt(px * 0.4, 1 + py * 0.3, -8);
        stars.position.z = (t * 2) % 40;
        renderer.render(scene, camera);
    };
    frame();

    const onVisibility = () => (paused = document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return {
        start() {
            reset();
            mode = 'play';
            rs.gesture = null;
        },
        left() {
            if (mode !== 'play' || lane === 0) return;
            lane--;
            rs.vx = -1;
        },
        right() {
            if (mode !== 'play' || lane === 2) return;
            lane++;
            rs.vx = 1;
        },
        jump() {
            if (mode !== 'play' || py > 0.05) return;
            vy = 11;
            rs.trickStart = clock.elapsedTime;
        },
        setPaused(v) {
            paused = v;
        },
        dispose() {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
            document.removeEventListener('visibilitychange', onVisibility);
            objects.forEach(removeObj);
            [crystalGeo, crystalEdges, ringGeo, spikeGeo, gateGeo, floor.geometry, sGeo].forEach((g) => g.dispose());
            [crystalMat, edgeMat, goldMat, gateMat, floor.material, railMat, stars.material, grid.material].forEach((m) => m.dispose());
            rig.dispose();
            disposeStage();
            renderer.dispose();
        },
    };
}
