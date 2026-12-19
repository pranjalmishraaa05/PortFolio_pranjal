import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/*
 * "The Chrome Emperor" — an original procedural mascot:
 * silver armour, gold crown-crested mask, amber eyes, violet-black cape,
 * riding a hover-surfboard. No external models or textures.
 */

const GLOW_LAYER = 1; // glow meshes: rendered, but ignored by hit-testing

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

export function setupStage(renderer, scene, { dpr = 1.5 } = {}) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, dpr));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(2, 4, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x9b6cff, 2.2);
    rim.position.set(-3, 2, -4);
    scene.add(rim);
    return () => {
        envTex.dispose();
        pmrem.dispose();
    };
}

export const newRigState = () => ({
    vx: 0, scrollVel: 0, mouse: { x: 0, y: 0 }, talking: false, facing: 1,
    trickStart: -10, gesture: null, gestureStart: -10, royal: false,
});

/* Builds the Emperor + board. Returns { root, update(t, state) }. */
export function buildRig({ motion = 1 } = {}) {
    // ---------- materials ----------
    const silver = new THREE.MeshStandardMaterial({ color: 0xd9dee5, metalness: 1, roughness: 0.2 });
    const silverBright = new THREE.MeshStandardMaterial({ color: 0xf2f4f7, metalness: 1, roughness: 0.12 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1a1c22, metalness: 0.9, roughness: 0.35 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xd8a94b, metalness: 1, roughness: 0.28 });
    const capeMat = new THREE.MeshStandardMaterial({ color: 0x2b0f40, roughness: 0.75, metalness: 0.15, side: THREE.DoubleSide });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffb21f, toneMapped: false });
    const glowCyan = new THREE.MeshBasicMaterial({ color: 0x7cf3ff, toneMapped: false });
    const additive = (color, opacity) =>
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });

    const mesh = (geo, mat, glow = false) => {
        const m = new THREE.Mesh(geo, mat);
        if (glow) m.layers.set(GLOW_LAYER);
        return m;
    };

    const root = new THREE.Group();

    // ---------- hover-surfboard ----------
    const board = new THREE.Group();
    root.add(board);
    const deck = mesh(new THREE.CapsuleGeometry(0.28, 1.05, 6, 20), darkMetal);
    deck.rotation.z = Math.PI / 2;
    deck.scale.set(0.22, 1, 1);
    board.add(deck);
    const stripe = mesh(new THREE.BoxGeometry(1.2, 0.012, 0.06), gold);
    stripe.position.y = 0.065;
    board.add(stripe);
    [-1, 1].forEach((side) => {
        const rail = mesh(new THREE.BoxGeometry(1.1, 0.025, 0.02), glowCyan, true);
        rail.position.set(0, 0, side * 0.27);
        board.add(rail);
    });
    const underGlow = mesh(new THREE.PlaneGeometry(1.6, 0.75), additive(0x7cf3ff, 0.35), true);
    underGlow.rotation.x = -Math.PI / 2;
    underGlow.position.y = -0.12;
    board.add(underGlow);
    const flames = [];
    [-0.12, 0.12].forEach((z) => {
        const nozzle = mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.14, 12), silver);
        nozzle.rotation.z = Math.PI / 2;
        nozzle.position.set(-0.82, -0.02, z);
        board.add(nozzle);
        const flame = mesh(new THREE.ConeGeometry(0.06, 0.35, 12, 1, true), additive(0x8ff6ff, 0.8), true);
        flame.geometry.translate(0, -0.175, 0);
        flame.rotation.z = -Math.PI / 2;
        flame.position.set(-0.89, -0.02, z);
        board.add(flame);
        flames.push(flame);
    });

    // ---------- rider ----------
    const rider = new THREE.Group();
    root.add(rider);
    const HIP_Y = 0.64;

    // legs (fixed stance along the board)
    [
        [0.3, 0.13],
        [-0.3, -0.13],
    ].forEach(([footX, hipX]) => {
        const top = new THREE.Vector3(hipX, HIP_Y, 0);
        const bottom = new THREE.Vector3(footX, 0.1, 0);
        const len = top.distanceTo(bottom);
        const leg = mesh(new THREE.CylinderGeometry(0.075, 0.09, len, 12), darkMetal);
        leg.position.copy(top).add(bottom).multiplyScalar(0.5);
        leg.rotation.z = Math.atan2(top.x - bottom.x, top.y - bottom.y) * -1;
        rider.add(leg);
        const knee = mesh(new THREE.SphereGeometry(0.075, 12, 10), silver);
        knee.position.copy(leg.position);
        rider.add(knee);
        const boot = mesh(new THREE.BoxGeometry(0.24, 0.1, 0.17), silver);
        boot.position.set(footX, 0.1, 0);
        rider.add(boot);
    });

    const hips = new THREE.Group();
    hips.position.y = HIP_Y;
    rider.add(hips);

    const belt = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 20), gold);
    hips.add(belt);
    const torso = mesh(new THREE.CylinderGeometry(0.27, 0.19, 0.5, 20), silver);
    torso.position.y = 0.29;
    hips.add(torso);
    const emblem = mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 24), gold);
    emblem.position.set(0, 0.34, 0.245);
    emblem.rotation.x = -0.12;
    hips.add(emblem);
    const gem = mesh(new THREE.OctahedronGeometry(0.04), eyeMat);
    gem.position.set(0, 0.34, 0.26);
    hips.add(gem);

    // cape (attached behind shoulders)
    const capeGeo = new THREE.PlaneGeometry(0.62, 1.05, 8, 14);
    capeGeo.translate(0, -0.525, 0);
    const capeBase = capeGeo.attributes.position.array.slice();
    const cape = mesh(capeGeo, capeMat);
    cape.position.set(0, 0.54, -0.2);
    hips.add(cape);
    const collar = mesh(new THREE.TorusGeometry(0.24, 0.03, 8, 24, Math.PI), gold);
    collar.position.set(0, 0.54, -0.02);
    collar.rotation.x = Math.PI / 2;
    collar.rotation.z = Math.PI;
    hips.add(collar);

    // arms
    const makeArm = (side) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.3, 0.5, 0);
        hips.add(pivot);
        const pauldron = mesh(new THREE.SphereGeometry(0.13, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), silverBright);
        pivot.add(pauldron);
        const trim = mesh(new THREE.TorusGeometry(0.13, 0.015, 6, 20), gold);
        trim.rotation.x = Math.PI / 2;
        pivot.add(trim);
        const upper = mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.34, 10), darkMetal);
        upper.position.y = -0.19;
        pivot.add(upper);
        const gauntlet = mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.14, 10), silver);
        gauntlet.position.y = -0.38;
        pivot.add(gauntlet);
        const fist = mesh(new THREE.SphereGeometry(0.065, 12, 10), silverBright);
        fist.position.y = -0.48;
        pivot.add(fist);
        return pivot;
    };
    const armL = makeArm(-1);
    const armR = makeArm(1);

    // head
    const head = new THREE.Group();
    head.position.y = 0.66;
    hips.add(head);
    const helmet = mesh(new THREE.SphereGeometry(0.2, 24, 18), silver);
    helmet.scale.set(1, 1.1, 1);
    head.add(helmet);
    const face = mesh(new THREE.CylinderGeometry(0.155, 0.11, 0.3, 6, 1), silverBright);
    face.rotation.y = Math.PI / 6;
    face.position.set(0, -0.01, 0.09);
    face.scale.set(1, 1, 0.75);
    head.add(face);
    const eyes = [];
    [-1, 1].forEach((side) => {
        const eye = mesh(new THREE.BoxGeometry(0.075, 0.022, 0.02), eyeMat);
        eye.position.set(side * 0.058, 0.045, 0.2);
        eye.rotation.z = side * -0.22; // stern brow
        head.add(eye);
        eyes.push(eye);
    });
    for (let i = -1; i <= 1; i++) {
        const slot = mesh(new THREE.BoxGeometry(0.012, 0.07, 0.02), darkMetal);
        slot.position.set(i * 0.035, -0.08, 0.19);
        head.add(slot);
    }
    const band = mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 32), gold);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.14;
    head.add(band);
    for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const spike = mesh(new THREE.ConeGeometry(0.035, i === 0 ? 0.17 : 0.11, 4), gold);
        spike.position.set(Math.sin(a) * 0.18, 0.2 + (i === 0 ? 0.03 : 0), Math.cos(a) * 0.18);
        head.add(spike);
    }
    const eyeLight = new THREE.PointLight(0xffa31a, 0.6, 1.2);
    eyeLight.position.set(0, 0.05, 0.35);
    head.add(eyeLight);

    // ---------- animation ----------
    const goldGlow = new THREE.Color(0xffd54a);
    const cyan = new THREE.Color(0x7cf3ff);
    const amber = new THREE.Color(0xffb21f);
    const royalRed = new THREE.Color(0xff3b2f);
    let roll = 0;
    let flip = 1;
    let headX = 0;
    let headY = 0;
    const pos = capeGeo.attributes.position;

    const updateCape = (t, speed) => {
        for (let i = 0; i < pos.count; i++) {
            const bx = capeBase[i * 3];
            const by = capeBase[i * 3 + 1];
            const d = -by / 1.05; // 0 at shoulders → 1 at hem
            const billow = d * d * (0.25 + speed * 0.9);
            const wave = Math.sin(t * 5 * motion + d * 4 + bx * 3) * 0.05 * d * motion;
            pos.setXYZ(i, bx * (1 + d * 0.35), by + d * d * speed * 0.15, -billow - wave);
        }
        pos.needsUpdate = true;
        capeGeo.computeVertexNormals();
    };

    const update = (t, state) => {
        const speed = Math.min(1, Math.abs(state.vx) + Math.abs(state.scrollVel) * 0.5);
        state.vx *= 0.94;
        state.scrollVel *= 0.9;

        roll = lerp(roll, -state.vx * 0.4 - state.scrollVel * 0.12, 0.08);
        flip = lerp(flip, state.facing, 0.08);

        // trick: jump + full spin
        const tp = Math.min(1, (t - state.trickStart) / 1.0);
        const spin = tp < 1 ? ease(tp) * Math.PI * 2 : 0;
        const jump = tp < 1 ? Math.sin(tp * Math.PI) * 0.45 : 0;

        // gestures last ~2.2s
        const gp = (t - state.gestureStart) / 2.2;
        const g = gp >= 0 && gp < 1 ? state.gesture : state.talking ? 'wave' : null;
        const gw = g ? Math.sin(Math.min(1, gp < 1 && gp >= 0 ? gp : 0.5) * Math.PI) : 0; // in/out envelope
        const dizzy = g === 'dizzy' ? Math.sin(t * 9) * 0.4 * gw : 0;

        root.scale.x = Math.sign(flip || 1) * Math.max(0.08, Math.abs(flip));
        root.rotation.y = (1 - Math.abs(flip)) * 1.1 + 0.28 * Math.sign(flip) + spin + dizzy;
        root.rotation.z = roll + dizzy * 0.3;
        root.position.y = Math.sin(t * 2.1) * 0.07 * motion + jump - 0.05;

        board.rotation.x = Math.sin(t * 1.3) * 0.06 * motion;
        board.rotation.z = Math.sin(t * 1.7) * 0.03 * motion;

        hips.rotation.z = -roll * 0.6 + Math.sin(t * 1.7) * 0.04 * motion;
        hips.rotation.x = lerp(hips.rotation.x, g === 'bow' ? 0.55 : 0, 0.12);
        hips.position.y = HIP_Y - 0.02 - Math.abs(roll) * 0.08 + Math.sin(t * 2.1 + 0.6) * 0.015 * motion - jump * 0.1;
        torso.scale.set(1 + Math.sin(t * 2) * 0.02 * motion, 1 + Math.sin(t * 2) * 0.015 * motion, 1);

        // arms: balance by default, gestures override
        let lz = -1.05 + roll * 0.8 + Math.sin(t * 1.5) * 0.12 * motion - jump * 0.6;
        let rz = 1.05 + roll * 0.8 + Math.sin(t * 1.5 + 1) * 0.12 * motion + jump * 0.6;
        let rx = 0;
        let lx = 0;
        if (g === 'wave') rz = 2.5 + Math.sin(t * 9) * 0.25;
        if (g === 'present') { rz = 1.2; rx = -1.1; }
        if (g === 'point') { rz = 1.62; rx = -0.3; }
        if (g === 'flex') { lz = -2.7 + Math.sin(t * 6) * 0.1; rz = 2.7 - Math.sin(t * 6) * 0.1; }
        if (g === 'bow') { lz = -0.35; rz = 0.35; lx = -0.6; rx = -0.6; }
        armL.rotation.z = lerp(armL.rotation.z, lz, 0.15);
        armR.rotation.z = lerp(armR.rotation.z, rz, 0.15);
        armL.rotation.x = lerp(armL.rotation.x, lx, 0.15);
        armR.rotation.x = lerp(armR.rotation.x, rx, 0.15);

        headY = lerp(headY, state.mouse.x * 0.6 * Math.sign(flip || 1), 0.08);
        headX = lerp(headX, state.mouse.y * 0.35, 0.08);
        head.rotation.y = headY;
        head.rotation.x = headX + (state.talking ? Math.sin(t * 12) * 0.05 : 0);
        head.rotation.z = dizzy * 0.5;

        eyeMat.color.copy(state.royal ? royalRed : amber);
        gem.material.color.copy(state.royal ? royalRed : amber);
        glowCyan.color.copy(state.royal ? goldGlow : cyan);
        const flare = state.talking ? 1.6 : 1;
        eyes.forEach((e) => (e.scale.y = flare + (state.talking ? Math.sin(t * 14) * 0.3 : 0)));
        eyeLight.intensity = 0.5 + (state.talking ? 0.9 : 0) + (state.royal ? 0.6 : 0) + Math.sin(t * 8) * 0.1 * motion;
        gem.rotation.y = t * 2 * motion;

        flames.forEach((f, i) => {
            f.scale.set(1, 0.8 + Math.abs(state.vx) * 1.6 + Math.sin(t * 30 + i) * 0.15 * motion, 1);
        });
        underGlow.material.color.copy(state.royal ? goldGlow : cyan);
        underGlow.material.opacity = 0.28 + Math.sin(t * 4) * 0.08 * motion + speed * 0.2;

        updateCape(t, speed);
    };

    const dispose = () =>
        root.traverse((o) => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) o.material.dispose();
        });

    return { root, update, dispose };
}

/* Small transparent canvas used by the travelling mascot. */
export function createEmperor(canvas, { reduceMotion = false } = {}) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    const scene = new THREE.Scene();
    const disposeStage = setupStage(renderer, scene);
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 1.3, 5.1);
    camera.lookAt(0, 0.85, 0);
    camera.layers.enable(GLOW_LAYER);

    const rig = buildRig({ motion: reduceMotion ? 0 : 1 });
    scene.add(rig.root);
    const state = newRigState();
    const clock = new THREE.Clock();
    let raf = 0;
    let running = true;

    const frame = () => {
        if (!running) return;
        raf = requestAnimationFrame(frame);
        rig.update(clock.getElapsedTime(), state);
        renderer.render(scene, camera);
    };
    const onVisibility = () => {
        if (document.hidden) {
            running = false;
            cancelAnimationFrame(raf);
        } else if (!running) {
            running = true;
            frame();
        }
    };
    document.addEventListener('visibilitychange', onVisibility);
    frame();

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    return {
        state,
        setSize(px) {
            renderer.setSize(px, px, false);
        },
        trick() {
            state.trickStart = clock.getElapsedTime();
        },
        gesture(name) {
            state.gesture = name;
            state.gestureStart = clock.getElapsedTime();
        },
        hitTest(x, y) {
            ndc.set(x, y);
            raycaster.setFromCamera(ndc, camera);
            return raycaster.intersectObject(rig.root, true).length > 0;
        },
        dispose() {
            running = false;
            cancelAnimationFrame(raf);
            document.removeEventListener('visibilitychange', onVisibility);
            rig.dispose();
            disposeStage();
            renderer.dispose();
        },
    };
}

export { GLOW_LAYER };
