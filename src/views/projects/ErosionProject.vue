<template>
    <div class="simulation-page d-flex flex-column vh-100 py-3 px-4">
        <div class="app-layout flex-grow-1 overflow-hidden">

            <div class="main-column d-flex flex-column h-100 gap-3">
                <div ref="canvasContainerRef" class="model-viewer rounded shadow-sm flex-grow-1 position-relative">
                    <div v-if="isLoading" class="loading-overlay">
                        Initialising WebGPU...
                    </div>
                    <div v-if="gpuError" class="loading-overlay error-overlay">
                        {{ gpuError }}
                    </div>
                </div>

                <div class="timeline-bar p-3 rounded shadow-sm d-flex align-items-center gap-3 flex-shrink-0">
                    <button @click="toggleSimulation" class="btn" :class="isPlaying ? 'btn-danger' : 'btn-success'">
                        <i :class="isPlaying ? 'fas fa-pause' : 'fas fa-play'"></i>
                        {{ isPlaying ? 'Pause' : 'Start' }}
                    </button>

                    <div class="flex-grow-1 d-flex align-items-center gap-2">
                        <span class="text-gray small fw-bold">Time</span>
                        <input type="range" class="form-range flex-grow-1" :value="simulationTime" min="0" max="1000000"
                            step="1" disabled />
                        <span class="text-gray small font-monospace">{{ (simulationTime / 1000).toFixed(1) }} ky</span>
                        <span v-if="stepMs" class="text-gray small font-monospace">{{ stepMs.toFixed(1) }} ms GPU</span>
                    </div>

                    <button class="btn btn-outline-secondary btn-sm" @click="resetSimulation">
                        <i class="fas fa-redo"></i> Reset
                    </button>
                </div>
            </div>

            <div class="sidebar-column p-4 rounded shadow-sm overflow-auto h-100">
                <div class="d-flex justify-content-between">
                  <h3 class="h5 fw-bold mb-4 pb-2">Parameters</h3>
                  <RouterLink to="/#projects" class="text-blue text-decoration-none mb-3 d-inline-block">
                    <i class="fas fa-arrow-left"></i> Back to Projects
                  </RouterLink>
                </div>

                <div class="param-group mb-4">
                    <div v-for="def in paramDefs" :key="def.key" class="mb-2">
                        <label class="form-label d-flex justify-content-between small">
                            <span>{{ def.label }}</span>
                            <span class="text-gray">{{ formatParam(def) }} {{ def.unit || '' }}</span>
                        </label>
                        <input type="range" class="form-range" v-model.number="params[def.key]" :min="def.min"
                            :max="def.max" :step="def.step" />
                    </div>

                    <div class="mt-3 pt-3 border-top">
                        <label class="form-label small fw-bold">Active rates</label>
                        <div class="d-flex flex-column gap-1">
                            <div v-for="rate in rateLabel" :key="rate.key" class="form-check">
                                <input :id="`rate-${rate.key}`" type="checkbox" class="form-check-input"
                                    v-model="rates[rate.key]" />
                                <label :for="`rate-${rate.key}`" class="form-check-label small">
                                    {{ rate.label }}
                                </label>
                            </div>
                        </div>
                    </div>

                    <div class="mt-3 pt-3 border-top">
                        <label class="form-label small fw-bold">Momentum</label>
                        <div class="form-check">
                            <input id="mc-vel" type="checkbox" class="form-check-input" v-model="useMomentum" />
                            <label for="mc-vel" class="form-check-label small">
                                Momentum Conservation
                            </label>
                        </div>
                    </div>

                    <div class=" mt-3">
                        <label class="form-label small fw-bold">View</label>
                        <div class="form-check">
                            <input id="wf" type="checkbox" class="form-check-input" v-model="showWireframe" />
                            <label for="wf" class="form-check-label small">Wireframe</label>
                        </div>
                    </div>

                    <div class="mt-3 pt-3 border-top">
                        <label class="form-label small fw-bold">Debug</label>
                        <select class="form-select form-select-sm mb-2" v-model.number="debugMode">
                            <option :value="0">Off</option>
                            <option :value="1">Fluvial Erosion Rate (ef)</option>
                            <option :value="2">Fluvial Deposition Rate (df)</option>
                            <option :value="3">Debris Erosion Rate (ed)</option>
                            <option :value="4">Debris Deposition Rate (dd)</option>
                            <option :value="5">Landslide Rate (el)</option>
                            <option :value="6">Net Rate (Deposition - Erosion)</option>
                        </select>

                        <div v-if="debugMode > 0">
                            <label class="form-label d-flex justify-content-between small">
                                <span>Color Scale</span>
                                <span class="text-gray">{{ debugScale.toExponential(1) }}</span>
                            </label>
                            <input type="range" class="form-range" v-model.number="debugScaleExp" min="-7" max="3"
                                step="0.1" />
                        </div>
                    </div>
                </div>

                <h3 class="h5 fw-bold mb-3 pb-2 mt-5">Input Maps</h3>
                <div class="d-flex flex-wrap gap-3">
                    <div class="texture-card" @click="openPainter('uplift')">
                        <div class="texture-preview bg-dark"
                            :style="{ backgroundImage: textureMaps.uplift ? `url(${textureMaps.uplift})` : 'none' }">
                        </div>
                        <span class="small fw-bold mt-1 d-block text-center">Tectonic Uplift</span>
                    </div>

                    <div class="texture-card" @click="openPainter('rainfall')">
                        <div class="texture-preview bg-dark"
                            :style="{ backgroundImage: textureMaps.rainfall ? `url(${textureMaps.rainfall})` : 'none' }">
                        </div>
                        <span class="small fw-bold mt-1 d-block text-center">Rainfall</span>
                    </div>
                </div>
            </div>
        </div>

        <div v-if="showPainter" class="modal-backdrop d-flex align-items-center justify-content-center">
            <div class="painter-modal p-4 rounded shadow-lg bg-white">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h3 class="h5 mb-0">Editing {{ activeMapTitle }} Map</h3>
                    <button class="btn-close" @click="closePainter"></button>
                </div>

                <div class="d-flex gap-4">
                    <canvas ref="paintCanvasRef" width="512" height="512" class="paint-canvas border rounded"
                        @mousedown="startPainting" @mousemove="paint" @mouseup="stopPainting"
                        @mouseleave="stopPainting"></canvas>

                    <div class="brush-controls d-flex flex-column gap-3" style="width: 200px;">
                        <div>
                            <label class="form-label small fw-bold">Brush Size</label>
                            <input type="range" class="form-range" v-model.number="brushSize" min="1" max="50" />
                        </div>

                        <div>
                            <label class="form-label d-flex justify-content-between small fw-bold">
                                <span>Intensity (Grayscale)</span>
                                <span class="text-gray">{{ grayscaleValue }}</span>
                            </label>
                            <input type="range" class="form-range" v-model.number="grayscaleValue" min="0" max="255" />
                            <div
                                class="color-preview mt-2 border"
                                :style="{ backgroundColor: `rgb(${grayscaleValue}, ${grayscaleValue}, ${grayscaleValue})` }"
                            ></div>
                        </div>

                        <hr class="my-1">
                        <input type="file" ref="fileUploadRef" @change="handleImageUpload" accept="image/*"
                            class="d-none" />
                        <button class="btn btn-outline-secondary btn-sm" @click="() => fileUploadRef.click()">
                            <i class="fas fa-upload"></i> Upload Image
                        </button>

                        <button class="btn btn-outline-danger mt-auto" @click="clearCanvas">
                            Clear Canvas
                        </button>
                        <button class="btn btn-primary" @click="saveTextureMap">
                            Apply to Simulation
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
/* eslint-disable */

import { ref, reactive, computed, watch, onMounted, onUnmounted } from "vue";
import * as THREE from "three/webgpu";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import defaultUpliftMap from "@/assets/images/uplift_maps/01.png";
import defaultRainfallMap from "@/assets/images/rainfall_maps/01.png";
import {
    createTerrainSim,
} from "../../components/simulation/sim.js";
import {
    GRID_RES, VERTEX_COUNT, MAP_RES, SCENE_SIZE, DT, U_MAX,
    TETA,
    GRAVITY,
    WATER_DENSITY,
    DEBRIS_DENSITY,
    LANDSLIDE_SUSPENSION_RATE,
    DEBRIS_SUSPENSION_RATE,
    DEBRIS_DEPOSITION_RATE,
    FRICTION_FACTOR,
    FLUVIAL_EROSION_EXPONENT,
    DEBRIS_SURFACE_YIELF_STRESS,
    EVAPOTRANSPIRATION_RATE,
    FRICTION_DEPTH_FLOOR,
    FLUVIAL_SUSPENSION_COEFFICIENT,
    FLUVIAL_DEPOSITION_COEFFICIENT,
    DYNAMIC_VISCOSITY_FLUVIAL,
    DYNAMIC_VISCOSITY_DEBRIS,
    PRECIPITATION_RATE
} from "../../components/simulation/constants.js";
import { useMapPainter } from "../../components/simulation/painter.js";


let terrainMesh = null;
let scene, camera, renderer, controls;
let debugScene, debugCamera;
let animationFrameId;
let disposed = false;
let gpuBusy = false;
let frameCounter = 0;

const canvasContainerRef = ref(null);
const fileUploadRef = ref(null);

const isLoading = ref(true);
const gpuError = ref("");
const isPlaying = ref(false);
const simulationTime = ref(0);
const stepMs = ref(0);
const showWireframe = ref(false);

const debugMode = ref(0);
const debugScaleExp = ref(2);
const debugScale = computed(() => Math.pow(10, debugScaleExp.value));

const defaultScaleExps = {
    1: -4, 2: -4, 3: -4, 4: -4, 5: -4, 6: -4
};
watch(debugMode, (mode) => {
    if (defaultScaleExps[mode] !== undefined) {
        debugScaleExp.value = defaultScaleExps[mode];
    }
});

const useMomentum = ref(true);

const textureMaps = reactive({
    uplift: null,
    rainfall: null,
});

const rates = reactive({
    ef: true,
    df: true,
    el: true,
    ed: false,
    dd: false,
});

const rateLabel = [
    { key: "ef", label: "Fluvial Erosion (ef)" },
    { key: "df", label: "Fluvial Deposition (df)" },
    { key: "el", label: "Landslides (el)" },
    { key: "ed", label: "Debris Erosion (ed)" },
    { key: "dd", label: "Debris Deposition (dd)" },
];

const params = reactive({
    angleRepose: TETA,
    waterDensity: WATER_DENSITY,
    debrisDensity: DEBRIS_DENSITY,
    gravity: GRAVITY,
    fD: FRICTION_FACTOR,
    a: FLUVIAL_EROSION_EXPONENT,
    kFluvial: FLUVIAL_SUSPENSION_COEFFICIENT,
    kLandslide: LANDSLIDE_SUSPENSION_RATE,
    kDf: FLUVIAL_DEPOSITION_COEFFICIENT,
    kD: DEBRIS_SUSPENSION_RATE,
    kDd: DEBRIS_DEPOSITION_RATE,
    pMax: PRECIPITATION_RATE,
    tauY: DEBRIS_SURFACE_YIELF_STRESS,
    muF: DYNAMIC_VISCOSITY_FLUVIAL,
    muD: DYNAMIC_VISCOSITY_DEBRIS,
    kE: EVAPOTRANSPIRATION_RATE,
    hFloor: FRICTION_DEPTH_FLOOR,
});

const paramDefs = [
    { key: "angleRepose", label: "Angle of Repose", unit: "degree", min: 20, max: 89, step: 1 },
    { key: "kFluvial", label: "Fluvial coefficient (k_f)", min: 1e-9, max: 2e-7, step: 1e-9, exp: true },
    { key: "kLandslide", label: "Landslide coefficient (k_l)", min: 1e-3, max: 0.025 * 80, step: 1e-8 },
    { key: "a", label: "Fluvial exponent (a)", min: 1, max: 3, step: 0.1 },
    { key: "fD", label: "Friction factor (f_D)", min: 0.01, max: 0.2, step: 0.01 },
    { key: "waterDensity", label: "Water density (p_f)", unit: "kg/m3", min: 900, max: 1300, step: 10 },
    { key: "debrisDensity", label: "Debris density (p_d)", unit: "kg/m3", min: 1000, max: 4000, step: 50 },
    { key: "pMax", label: "Precipitation (P_f)", unit: "m/y", min: 0.1, max: 100, step: 0.1 },
    { key: "hFloor", label: "Friction depth floor", unit: "m", min: 1e-4, max: 0.05, step: 1e-4, exp: true },
];

const formatParam = (def) => {
    const v = params[def.key];
    return def.exp ? Number(v).toExponential(2) : v;
};

const sim = createTerrainSim({ ...params });

const applyMapToSimulation = (type, imageData) => {
    const target = type === "uplift" ? sim.arrays.uplift : sim.arrays.rainfall;
    for (let y = 0; y < VERTEX_COUNT; y++) {
        for (let x = 0; x < VERTEX_COUNT; x++) {
            const px = Math.round((x / (VERTEX_COUNT - 1)) * (MAP_RES - 1));
            const py = Math.round((y / (VERTEX_COUNT - 1)) * (MAP_RES - 1));
            const intensity = imageData[(py * MAP_RES + px) * 4] / 255.0;
            target[y * VERTEX_COUNT + x] = type === "uplift" ? intensity * U_MAX : intensity;
        }
    }
    sim.markDirty(type);
};

const {
  showPainter,
  activeMapType,
  paintCanvasRef,
  brushSize,
  grayscaleValue,
  brushColor,
  activeMapTitle,
  openPainter,
  closePainter,
  startPainting,
  stopPainting,
  paint,
  clearCanvas,
  handleImageUpload,
  saveTextureMap,
} = useMapPainter(textureMaps, applyMapToSimulation);

const loadDefaultMap = (src, type) => {
    const img = new Image();
    img.onload = () => {
        const c = document.createElement("canvas");
        c.width = MAP_RES;
        c.height = MAP_RES;
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0, MAP_RES, MAP_RES);
        textureMaps[type] = c.toDataURL();
        applyMapToSimulation(type, g.getImageData(0, 0, MAP_RES, MAP_RES).data);
    };
    img.src = src;
};


watch(showWireframe, (v) => {
    if (terrainMesh) terrainMesh.material.wireframe = v;
});

const initThreeJS = async () => {
    loadDefaultMap(defaultUpliftMap, "uplift");
    loadDefaultMap(defaultRainfallMap, "rainfall");

    if (!canvasContainerRef.value) return;

    if (!navigator.gpu) {
        throw new Error("Webgpu is not available in this browser.");
    }

    const width = canvasContainerRef.value.clientWidth;
    const height = canvasContainerRef.value.clientHeight;

    renderer = new THREE.WebGPURenderer({ antialias: true, powerPreference: "high-performance", trackTimestamp: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    canvasContainerRef.value.appendChild(renderer.domElement);

    await renderer.init();
    if (disposed) return;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(50, 50, 50);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    const geometry = new THREE.PlaneGeometry(SCENE_SIZE, SCENE_SIZE, GRID_RES, GRID_RES);
    geometry.rotateX(-Math.PI / 2);

    terrainMesh = new THREE.Mesh(geometry, sim.createMaterial({ wireframe: showWireframe.value }));
    terrainMesh.frustumCulled = false;
    scene.add(terrainMesh);

    debugScene = new THREE.Scene();
    debugCamera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, -1, 1);
    const debugQuad = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        sim.createDebugMaterial()
    );
    debugScene.add(debugQuad);

    const light = new THREE.DirectionalLight(0xffffff, 1.5);
    light.position.set(10, 20, 10);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    isLoading.value = false;
    animateLoop();
};

const simulateErosionStep = () => {
    sim.step(renderer);

    gpuBusy = true;
    const queue = renderer.backend?.device?.queue;
    if (queue?.onSubmittedWorkDone) queue.onSubmittedWorkDone().then(() => { gpuBusy = false; });
    else gpuBusy = false;
};

const animateLoop = () => {
    animationFrameId = requestAnimationFrame(animateLoop);

    sim.syncUniforms({
        ...params,
        momentumConservation: useMomentum.value,
        kFluvial: rates.ef ? params.kFluvial : 0,
        kDf: rates.df ? params.kDf : 0,
        kLandslide: rates.el ? params.kLandslide : 0,
        kD: rates.ed ? params.kD : 0,
        kDd: rates.dd ? params.kDd : 0,
    });

    if (isPlaying.value && !gpuBusy) {
        simulationTime.value += DT;
        simulateErosionStep();
    }

    controls.update();
    renderer.render(scene, camera);

    sim.setDebugView(debugMode.value, debugScale.value);

    if (debugMode.value > 0 && debugScene && debugCamera) {
        const size = 240;
        const pad = 16;
        renderer.autoClear = false;
        renderer.setScissorTest(true);
        renderer.setViewport(pad, pad, size, size);
        renderer.setScissor(pad, pad, size, size);
        renderer.render(debugScene, debugCamera);
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, canvasContainerRef.value.clientWidth, canvasContainerRef.value.clientHeight);
        renderer.autoClear = true;
    }

    if (++frameCounter % 30 === 0) {
        Promise.all([renderer.resolveTimestampsAsync("compute"), renderer.resolveTimestampsAsync("render")])
            .then(() => { if (isPlaying.value) stepMs.value = renderer.info.compute.timestamp; })
            .catch(() => { });
    }
};

const handleResize = () => {
    if (!canvasContainerRef.value || !camera || !renderer) return;
    const width = canvasContainerRef.value.clientWidth;
    const height = canvasContainerRef.value.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
};

const toggleSimulation = () => {
    isPlaying.value = !isPlaying.value;
};

const resetSimulation = () => {
    isPlaying.value = false;
    simulationTime.value = 0;
    if (renderer) sim.reset(renderer);
};

onMounted(async () => {
    window.addEventListener("resize", handleResize);
    try {
        await initThreeJS();
    } catch (err) {
        console.error(err);
        gpuError.value = err.message || String(err);
        isLoading.value = false;
    }
});

onUnmounted(() => {
    disposed = true;
    window.removeEventListener("resize", handleResize);
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    if (terrainMesh) {
        terrainMesh.geometry.dispose();
        terrainMesh.material.dispose();
        terrainMesh = null;
    }
    if (renderer) renderer.dispose();
    if (controls) controls.dispose();
});
</script>

<style scoped>
.app-layout {
    display: grid;
    grid-template-columns: 1fr 380px;
    gap: 1.5rem;
}

.model-viewer {
    background-color: #e5e7eb;
    overflow: hidden;
}

.loading-overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 2rem;
    font-weight: bold;
    z-index: 10;
}

.error-overlay {
    color: #ffb4b4;
}

.timeline-bar {
    height: 60px;
}

.texture-card {
    width: 45%;
    cursor: pointer;
    transition: transform 0.2s;
}

.texture-card:hover {
    transform: translateY(-2px);
}

.texture-preview {
    width: 100%;
    aspect-ratio: 1;
    border: 2px solid transparent;
    transition: border-color 0.2s;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
}

.texture-card:hover .texture-preview {
    border-color: #38b6ff;
}

.modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1050;
    backdrop-filter: blur(2px);
}

.painter-modal {
    width: 800px;
    max-width: 95vw;
}

.paint-canvas {
    background: #fff;
    cursor: crosshair;
    touch-action: none;
}

.color-preview {
    width: 100%;
    height: 30px;
}

@media (max-width: 992px) {
    .app-layout {
        grid-template-columns: 1fr;
        grid-template-rows: 60vh auto;
        overflow: auto;
    }

    .sidebar-column {
        overflow: visible;
        height: auto;
    }
}
</style>