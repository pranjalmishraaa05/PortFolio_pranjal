import * as THREE from 'three';
import { GLOW_LAYER, buildRig, newRigState, setupStage } from './scene';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const outExpo = (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
// Custom geometric display letterforms (outline + optional hole), 1.4 units tall
const GLYPHS = {
    P: { w: 1.0, o: [[0, 0], [0, 1.4], [0.8, 1.4], [1, 1.2], [1, 0.8], [0.8, 0.6], [0.3, 0.6], [0.3, 0]], h: [[0.3, 0.86], [0.68, 0.86], [0.68, 1.14], [0.3, 1.14]] },
    R: { w: 1.05, o: [[0, 0], [0, 1.4], [0.8, 1.4], [1, 1.2], [1, 0.8], [0.84, 0.64], [1.05, 0], [0.72, 0], [0.54, 0.6], [0.3, 0.6], [0.3, 0]], h: [[0.3, 0.86], [0.68, 0.86], [0.68, 1.14], [0.3, 1.14]] },
    A: { w: 1.1, o: [[0, 0], [0.38, 1.4], [0.72, 1.4], [1.1, 0], [0.8, 0], [0.72, 0.32], [0.38, 0.32], [0.3, 0]], h: [[0.45, 0.58], [0.65, 0.58], [0.55, 1.0]] },
    N: { w: 1.05, o: [[0, 0], [0, 1.4], [0.3, 1.4], [0.75, 0.56], [0.75, 1.4], [1.05, 1.4], [1.05, 0], [0.75, 0], [0.3, 0.84], [0.3, 0]] },
    J: { w: 1.0, o: [[0.7, 1.4], [1, 1.4], [1, 0.3], [0.72, 0], [0.24, 0], [0, 0.24], [0, 0.5], [0.3, 0.5], [0.3, 0.36], [0.36, 0.3], [0.64, 0.3], [0.7, 0.36]] },
    L: { w: 0.95, o: [[0, 0], [0, 1.4], [0.3, 1.4], [0.3, 0.3], [0.95, 0.3], [0.95, 0]] },
};
const glyphShape = (g) => {
    const shape = new THREE.Shape(g.o.map(([x, y]) => new THREE.Vector2(x, y)));
    if (g.h) shape.holes.push(new THREE.Path(g.h.map(([x, y]) => new THREE.Vector2(x, y))));
    return shape;
};

const inOut = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

/*
 * Cinematic opening: metallic 3D "PRANJAL" assembles from the dark,
 * bursts into particles, then the Emperor surfs in and speaks.
 * Cues: 'impact' (letters lock), 'arrive' (emperor lands), 'line' (show bubble), 'done'.
 */
export function createIntro(canvas, { mobile = false, onCue = () => {}, bubbleEl = null, text = 'PRANJAL' } = {}) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.Fog(0x000000, 12, 34);
    const disposeStage = setupStage(renderer, scene, { dpr: mobile ? 1.25 : 1.75 });

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.layers.enable(GLOW_LAYER);

    const flash = new THREE.PointLight(0xffd27a, 0, 30);
    flash.position.set(0, 1, 4);
    scene.add(flash);
    const spot = new THREE.SpotLight(0xffffff, 40, 40, 0.5, 0.6);
    spot.position.set(0, 8, 8);
    scene.add(spot);

    // ---------- 3D typography ----------
    const metal = new THREE.MeshStandardMaterial({ color: 0xe6e9ee, metalness: 1, roughness: 0.16 });
    const letters = [];
    const word = new THREE.Group();
    scene.add(word);
    let cursor = 0;
    const SIZE = 1.35;
    for (const ch of text) {
        const glyph = GLYPHS[ch];
        const geo = new THREE.ExtrudeGeometry(glyphShape(glyph), {
            depth: 0.42, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.035, bevelSegments: mobile ? 2 : 4,
        });
        geo.scale(SIZE / 1.4, SIZE / 1.4, 1);
        const w = (glyph.w * SIZE) / 1.4;
        geo.translate(-w / 2, -SIZE / 2, -0.21);
        const m = new THREE.Mesh(geo, metal);
        const target = new THREE.Vector3(cursor + w / 2, 0, 0);
        cursor += w + 0.16;
        const from = new THREE.Vector3((Math.random() - 0.5) * 22, (Math.random() - 0.5) * 12, -18 - Math.random() * 10);
        const rot = new THREE.Euler(Math.random() * 6 - 3, Math.random() * 6 - 3, Math.random() * 2 - 1);
        word.add(m);
        letters.push({ m, target, from, rot });
    }
    const wordWidth = cursor - 0.16;
    letters.forEach((l) => (l.target.x -= wordWidth / 2));
    word.position.y = 0.4;

    // ---------- particles ----------
    const N = mobile ? 700 : 1800;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(N * 3);
    const pVel = new Float32Array(N * 3);
    const pCol = new Float32Array(N * 3);
    const gold = new THREE.Color(0xffc95a);
    const white = new THREE.Color(0xffffff);
    const violet = new THREE.Color(0x9b6cff);
    for (let i = 0; i < N; i++) {
        const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
        const speed = 4 + Math.random() * 12;
        pVel.set([dir.x * speed * 1.4, dir.y * speed, dir.z * speed], i * 3);
        pPos.set([(Math.random() - 0.5) * wordWidth, 0.4 + (Math.random() - 0.5) * 1.2, 0], i * 3);
        const c = [gold, white, violet][i % 3];
        pCol.set([c.r, c.g, c.b], i * 3);
    }
    const pStart = pPos.slice();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
        size: mobile ? 0.09 : 0.07, vertexColors: true, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const burst = new THREE.Points(pGeo, pMat);
    scene.add(burst);

    // ambient star dust
    const S = mobile ? 300 : 900;
    const sPos = new Float32Array(S * 3);
    for (let i = 0; i < S; i++) sPos.set([(Math.random() - 0.5) * 60, (Math.random() - 0.5) * 30, -Math.random() * 40], i * 3);
    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    const stars = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 0.05, color: 0x8a8a9a, transparent: true, opacity: 0.6 }));
    scene.add(stars);

    // ---------- the Emperor ----------
    const rig = buildRig();
    const rigState = newRigState();
    const emperor = new THREE.Group();
    emperor.scale.setScalar(1.25);
    emperor.add(rig.root);
    scene.add(emperor);
    emperor.position.set(-16, -2.85, 1.5);

    // ---------- layout / resize ----------
    let camZ = 11;
    let portrait = false;
    const resize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        const fitW = (wordWidth * 1.25) / (2 * Math.tan(THREE.MathUtils.degToRad(20)) * camera.aspect);
        camZ = Math.max(11, fitW);
        portrait = camera.aspect < 0.8;
        scene.fog.near = camZ + 1;
        scene.fog.far = camZ + 26;
        emperor.scale.setScalar(portrait ? 2.6 : 1.25);
    };
    resize();
    window.addEventListener('resize', resize);

    // ---------- timeline ----------
    const clock = new THREE.Clock();
    const fired = new Set();
    const cue = (name) => {
        if (fired.has(name)) return;
        fired.add(name);
        onCue(name);
    };
    const head = new THREE.Vector3();
    let raf = 0;
    let lastT = 0;

    const frame = () => {
        raf = requestAnimationFrame(frame);
        const t = clock.getElapsedTime();
        const dt = Math.min(0.05, t - lastT);
        lastT = t;

        // camera dolly + gentle orbit, final push-in
        const outro = clamp01((t - 7.0) / 1.0);
        const dolly = inOut(clamp01(t / 3.2));
        camera.position.set(
            Math.sin(t * 0.35) * 1.2 * dolly,
            0.6 + (1 - dolly) * 2.5,
            camZ + 9 * (1 - dolly) - outro * outro * (camZ - 1.5)
        );
        camera.lookAt(0, 0.1, 0);

        // letters fly in and lock
        letters.forEach((l, i) => {
            const p = outExpo(clamp01((t - 0.35 - i * 0.13) / 1.3));
            l.m.position.lerpVectors(l.from, l.target, p);
            l.m.rotation.set(l.rot.x * (1 - p), l.rot.y * (1 - p) + Math.sin(t * 0.8 + i) * 0.04 * p, l.rot.z * (1 - p));
            l.m.position.y += Math.sin(t * 1.6 + i * 0.6) * 0.06 * p;
        });
        const impactT = 0.35 + (letters.length - 1) * 0.13 + 1.0;
        if (t > impactT) cue('impact');

        // particle explosion
        const pe = t - impactT;
        if (pe > 0) {
            const drag = Math.min(pe, 1.8);
            for (let i = 0; i < N * 3; i++) pPos[i] = pStart[i] + pVel[i] * (drag - drag * drag * 0.22);
            pGeo.attributes.position.needsUpdate = true;
            pMat.opacity = Math.max(0, 1 - pe / 2.4);
            flash.intensity = Math.max(0, 60 * (1 - pe / 0.6));
        }
        stars.rotation.y = t * 0.01;

        // emperor surfs in, tricks, lands, speaks
        const arriveStart = impactT + 0.4;
        const ap = clamp01((t - arriveStart) / 1.6);
        const prevX = emperor.position.x;
        const landX = portrait ? 0.6 : 2.4;
        emperor.position.x = -16 + (16 + landX) * outExpo(ap);
        emperor.position.y = (portrait ? -7.3 : -2.85) + Math.sin(ap * Math.PI) * 1.2;
        rigState.vx = ap < 1 ? Math.min(1, ((emperor.position.x - prevX) / Math.max(dt, 0.001)) / 14) : rigState.vx;
        rigState.facing = ap < 0.98 ? 1 : -1; // turn to face the name
        if (ap > 0.15) cue('arrive');
        if (t > arriveStart + 1.7 && !fired.has('trick')) {
            cue('trick');
            rigState.trickStart = t;
        }
        if (t > arriveStart + 2.4) {
            if (!fired.has('line')) {
                rigState.gesture = 'flex';
                rigState.gestureStart = t;
                rigState.talking = true;
            }
            cue('line');
        }
        rigState.mouse.x = -0.6;
        rigState.mouse.y = -0.3;
        rig.update(t, rigState);

        if (bubbleEl) {
            head.set(0, 1.45, 0);
            rig.root.localToWorld(head);
            head.project(camera);
            const x = (head.x * 0.5 + 0.5) * window.innerWidth;
            const y = (-head.y * 0.5 + 0.5) * window.innerHeight;
            bubbleEl.style.transform = `translate(${x}px, ${y}px)`;
            if (portrait) {
                bubbleEl.style.transform = `translate(${window.innerWidth / 2}px, ${y - 48}px)`;
                bubbleEl.dataset.side = 'center';
            } else bubbleEl.dataset.side = x > window.innerWidth * 0.55 ? 'left' : 'right';
        }

        if (t > 8.0) cue('done');
        renderer.render(scene, camera);
    };
    frame();

    return {
        dispose() {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
            letters.forEach((l) => l.m.geometry.dispose());
            metal.dispose();
            pGeo.dispose();
            pMat.dispose();
            sGeo.dispose();
            stars.material.dispose();
            rig.dispose();
            disposeStage();
            renderer.dispose();
        },
    };
}
