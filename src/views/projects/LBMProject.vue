<template>
    <div class="container py-2">
        <div class="row">
            <div class="col-12 col-lg-10 offset-lg-1">

                <RouterLink to="/#projects" class="text-blue text-decoration-none mb-3 d-inline-block">
                    <i class="fas fa-arrow-left"></i> Back to Projects
                </RouterLink>

                <h1 class="fw-bolder mb-3">
                    GPU-Accelerated Fluid Simulation
                </h1>

                <p class="lead text-gray mb-5">
                    A GPU-accelerated fluid simulation system developed during my
                    research internship at XLIM, exploring single  and two-phase
                    flows using the Lattice Boltzmann Method (LBM).
                </p>

                <div class="mb-5">
                    <h3 class="fw-bold mb-3">Technologies</h3>

                    <div class="d-flex flex-wrap gap-2">
                        <SkillBadgeList :skills="skills" />
                    </div>
                </div>

                <section class="project-section mb-5">
                    <h2 class="fw-bold mb-3">Single Phase LBM</h2>

                    <p class="text-gray">
                        We started by implementing a basic single phase Lattice Boltzmann
                        Method simulation in Python. This provided a simple environment
                        for validating the method before moving towards GPU acceleration.
                        The simulation was visualized using OpenGL, with the classic
                        von Kármán vortex providing a useful test case for observing the
                        behavior of the fluid.
                    </p>

                    <div class="row g-4 mt-2">

                        <div class="col-12 col-md-6">
                            <div class="video-container">
                                <video :src="singlePhasePythonVideo" controls muted loop playsinline></video>
                            </div>

                            <p class="text-gray small mt-2">
                                Initial Python implementation — 100 × 50 resolution,
                                running at approximately 7 FPS.
                            </p>
                        </div>

                        <div class="col-12 col-md-6">
                            <div class="video-container">
                                <video :src="singlePhaseGpuVideo" controls muted loop playsinline></video>
                            </div>

                            <p class="text-gray small mt-2">
                                GPU-accelerated implementation — 1200 × 800 resolution,
                                running at approximately 100 FPS in real time.
                            </p>
                        </div>

                    </div>

                    <div class="performance-highlight mt-4">
                        <div>
                            <span class="highlight-value">100 × 50</span>
                            <span class="highlight-label">Initial resolution</span>
                        </div>

                        <div class="arrow">→</div>

                        <div>
                            <span class="highlight-value">1200 × 800</span>
                            <span class="highlight-label">GPU resolution</span>
                        </div>

                        <div class="divider"></div>

                        <div>
                            <span class="highlight-value">7 FPS</span>
                            <span class="highlight-label">Initial implementation</span>
                        </div>

                        <div class="arrow">→</div>

                        <div>
                            <span class="highlight-value">100 FPS</span>
                            <span class="highlight-label">GPU implementation</span>
                        </div>
                    </div>
                </section>

                <section class="project-section mb-5">
                    <h2 class="fw-bold mb-3">Two-Phase LBM</h2>

                    <p class="text-gray">
                        We then extended the simulation to two-phase flows. As with the
                        single phase implementation, we first developed a sequential
                        Python version before moving to a GPU-accelerated implementation
                        using NVIDIA Warp. This allowed us to simulate interactions between fluids and
                        reproduce behaviors such as bubbles forming and moving through
                        the fluid.
                    </p>

                    <div class="row g-4 mt-2">

                        <div class="col-12 col-md-6">
                            <div class="video-container">
                                <video :src="twoPhaseCeramiqueVideo" controls muted loop playsinline></video>
                            </div>

                            <p class="text-gray small mt-2">
                                Two-phase simulation in the Ceramique 2D configuration.
                            </p>
                        </div>

                        <div class="col-12 col-md-6">
                            <div class="video-container">
                                <video :src="twoPhaseFaucetVideo" controls muted loop playsinline></video>
                            </div>

                            <p class="text-gray small mt-2">
                                Two-phase faucet simulation demonstrating the resulting
                                bubbling and fluid behavior.
                            </p>
                        </div>

                    </div>

                    <p class="text-gray mt-4">
                        One of the challenges was parallelizing the bubble detection and
                        tracking algorithm. We ultimately used NVIDIA's CCL HA4
                        connected-component labeling approach to efficiently identify
                        and track the bubbles on the GPU.
                    </p>
                </section>

                <section class="project-section mb-5">
                    <h2 class="fw-bold mb-3">3D Simulation</h2>

                    <p class="text-gray">
                        We later moved the simulation to three dimensions, developing
                        the implementation in C++ with OpenGL for visualization and CUDA for GPU acceleration.
                        The ceramic structure was loaded from an OpenVDB file that was constructed from scans of a real-world ceramic object. 
                    </p>

                    <div class="row g-4 mt-2">

                        <div class="col-12 col-md-6">
                            <div class="video-container">
                                <video :src="threeDPointVideo" controls muted loop playsinline></video>
                            </div>

                            <p class="text-gray small mt-2">
                                3D fluid simulation using point-based visualization.
                            </p>
                        </div>

                        <div class="col-12 col-md-6">
                            <div class="video-container">
                                <video :src="threeDRayTracingVideo" controls muted loop playsinline></video>
                            </div>

                            <p class="text-gray small mt-2">
                                3D water rendered using ray tracing.
                            </p>
                        </div>

                    </div>
                </section>

                <section class="project-section mb-5">
                    <h2 class="fw-bold mb-3">Industrial Application</h2>

                    <p class="text-gray">
                        We also returned to the 2D simulation to explore a more
                        application-oriented problem. The goal was to study how two
                        air jets introduced into a tank could generate a current capable
                        of carrying sediment towards the surface, where it could then
                        be removed.
                    </p>

                    <div class="video-container mt-4">
                        <video :src="industrialApplicationVideo" controls muted loop playsinline></video>
                    </div>

                    <p class="text-gray small mt-2">
                        Simulation of the flow generated by two air jets inside a tank.
                    </p>
                </section>

                <section class="project-section mb-5">
                    <h2 class="fw-bold mb-3">Further Exploration</h2>

                    <p class="text-gray">
                        Finally, we briefly explored the possibility of introducing
                        dynamic solids into the simulation, allowing solid objects to
                        be pushed by the fluid while also influencing the surrounding
                        flow. This was an exploratory direction rather than a completed part
                        of the final system.
                    </p>

                    <div class="col-12">
                        <div class="video-container">
                            <video :src="floatingBallVideo" controls muted loop playsinline></video>
                        </div>

                        <p class="text-gray small mt-2">
                            Floating ball in a two-phase 2D simulation.
                        </p>
                    </div>

                </section>

                <section class="project-section mb-5">
                    <h2 class="fw-bold mb-3">References</h2>

                    <ul class="text-gray references">
                        <li>
                            Wei Li, Tongtong Wang, Zherong Pan, Xifeng Gao, Kui Wu, and Mathieu
                            Desbrun. 2023. <em>High-Order Moment-Encoded Kinetic Simulation of Tur-
                            bulent Flows. ACM Trans. Graph. 42, 6 (December 2023), 13 pages.</em> <a href="https://doi.org/10.1145/3618341" target="_blank" rel="noopener noreferrer">Paper</a>
                        </li>
                        <li>
                            Arthur Hennequin, Lionel Lacassagne, Laurent Cabaret, Quentin Meunier
                            <em>A New Direct Connected Component Labeling and Analysis Algorithms for GPUs</em>. <a href="https://hal.science/hal-01923784v1/document" target="_blank"
                                rel="noopener noreferrer">Paper</a>
                        </li>

                        <li>
                            Wei Li, Yihui Ma, Xiaopei Liu, and Mathieu Desbrun. 2022. <em>Efficient Ki-
                                netic Simulation of Two-Phase Flows. ACM Trans. Graph. 41, 4, Article 114
                                (July 2022), 17 pages.</em> <a href="https://doi.org/10.1145/3528223.3530132" target="_blank" rel="noopener noreferrer">Paper</a>
                        </li>
                        
                        <li>
                            Yixin Chen, Wei Li, Rui Fan, and Xiaopei Liu <em>GPU Optimization for High-Quality Kinetic Fluid Simulation</em> <a href="https://faculty.sist.shanghaitech.edu.cn/faculty/liuxp/projects/lbm-acc/index/lbm-gpu-acc.pdf" target="_blank" rel="noopener noreferrer">Paper</a>
                        </li>

                        <li>
                            Wei Li and Mathieu Desbrun. 2023. <em>Fluid-Solid Coupling in Kinetic Two-
                            Phase Flow Simulation. ACM Trans. Graph. 42, 4 (August 2023), 14 pages.</em> <a href="https://doi.org/10.1145/3592138" target="_blank" rel="noopener noreferrer">Paper</a>
                        </li>

                    </ul>
                </section>

            </div>
        </div>
    </div>
</template>


<script setup>
import SkillBadgeList from "../../components/utils/SkillBadgeList.vue";

import singlePhasePythonVideo from "@/assets/images/LBM_phase_one_vortex.mp4";
import singlePhaseGpuVideo from "@/assets/images/lbm1.mp4";

import twoPhaseCeramiqueVideo from "@/assets/images/phase2faucetandbubbles.mp4";
import twoPhaseFaucetVideo from "@/assets/images/phase2bubblesgurgling.mp4";

import threeDPointVideo from "@/assets/images/3Dinjectbubblesclickceilingvent.mp4";
import threeDRayTracingVideo from "@/assets/images/uiupdate.mp4";

import industrialApplicationVideo from "@/assets/images/lbm3.mp4";
import floatingBallVideo from "@/assets/images/floatingball.mp4";


const skills = [
    { type: "text", label: "C++" },
    { type: "text", label: "CUDA" },
    { type: "text", label: "Python" },
    { type: "text", label: "OpenGL" },
    { type: "text", label: "GLSL" },
    { type: "text", label: "NVIDIA Warp" },
    { type: "text", label: "OpenVDB" },
    { type: "text", label: "LBM" },
];
</script>


<style scoped>
.project-section {
    margin-top: 4rem;
}

.project-section h2 {
    font-size: 1.7rem;
}

.video-container {
    width: 100%;
    overflow: hidden;
    border-radius: 5px;
    background-color: rgb(20, 20, 27);
}

.video-container video {
    display: block;
    width: 100%;
    height: auto;
    max-height: 600px;
}

.performance-highlight {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 1.5rem;
    padding: 1.5rem;
    border-top: 1px solid currentColor;
    border-bottom: 1px solid currentColor;
}

.performance-highlight>div {
    text-align: center;
}

.highlight-value {
    display: block;
    color: #38b6ff;
    font-size: 1.4rem;
    font-weight: 700;
}

.highlight-label {
    display: block;
    color: rgb(135, 142, 184);
    font-size: 0.8rem;
    margin-top: 0.25rem;
}

.arrow {
    color: #38b6ff;
    font-size: 1.4rem;
}

.divider {
    width: 1px;
    height: 40px;
    background-color: currentColor;
}

.references {
    padding-left: 1.5rem;
}

.references li {
    margin-bottom: 0.75rem;
}

@media (max-width: 576px) {

    .performance-highlight {
        gap: 1rem;
    }

    .divider {
        display: none;
    }

}
</style>