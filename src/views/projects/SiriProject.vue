<template>
  <div class="container py-2">
    <div class="row">
      <div class="col-12 col-lg-10 offset-lg-1">

        <router-link
          to="/#projects"
          class="back-link text-blue text-decoration-none"
        >
          <i class="fas fa-arrow-left"></i> Back to Projects
        </router-link>
        <h1 class="fw-bolder mb-2">
          SIRI — Projet Photogrammétrie
        </h1>

        <p class="intro text-gray mb-5">
          Un projet de photogrammétrie portant sur la reconstruction et le
          traitement d'objets réels afin de créer des modèles 3D interactifs.
        </p>

        <section class="project-section">

          <div class="project-heading">
            <span class="project-label">
              Projet académique · M1 ISICG
            </span>

            <h2>
              Reconstruction d'une chaussure
            </h2>

            <p class="text-gray">
              Reconstruction d'une chaussure à partir d'un ensemble de
              130 photographies à l'aide de techniques de photogrammétrie.
            </p>
          </div>

          <div
            ref="shoeContainerRef"
            class="model-viewer"
          ></div>

          <div
            id="loading-shoe-message"
            class="loading-message my-2"
          >
            Loading 3D model...
          </div>

          <div class="project-body">

            <div>
              <h3>
                De la photographie au modèle 3D
              </h3>

              <p class="text-gray">
                Le modèle a été généré à l'aide du logiciel
                <a
                  href="https://www.realityscan.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  RealityScan
                </a>.
                Plusieurs essais ont été nécessaires afin d'obtenir une
                reconstruction satisfaisante.
              </p>

              <p class="text-gray">
                Le meilleur résultat a été obtenu en plaçant la chaussure sur
                une feuille de papier blanc marquée de cercles et de croix.
                Ces repères ont fourni des références visuelles
                supplémentaires permettant au logiciel d'établir des
                correspondances plus précises entre les différentes images.
              </p>

              <p class="text-gray">
                Le modèle obtenu a ensuite été nettoyé et traité dans
                <a
                  href="https://www.blender.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Blender
                </a>,
                notamment à l'aide d'outils de modélisation et de sculpture.
              </p>

              <p class="text-gray">
                Le modèle original étant trop volumineux pour être hébergé
                sur GitHub Pages, il a été compressé afin de réduire sa taille.
                La compression Draco permet ensuite son chargement efficace
                dans Three.js.
              </p>

              <div class="mt-4 d-flex align-items-center gap-2">
                <span class="text-gray">
                  Projet :
                </span>

                <GithubLink :url="githubUrl" />
              </div>
            </div>

            <div>
              <h3>
                Technologies
              </h3>

              <div class="d-flex flex-wrap gap-2">
                <SkillBadgeList :skills="skills" />
              </div>
            </div>

          </div>
          <div class="comparison">

            <h3>
              Avant & après nettoyage
            </h3>

            <div class="row g-3">

              <div class="col-12 col-md-6">
                <img
                  :src="getImgUrl('siri_base_shoe.png')"
                  loading="lazy"
                  class="img-fluid rounded w-100"
                  alt="Modèle initial de la chaussure"
                />

                <small class="text-gray">
                  Reconstruction initiale
                </small>
              </div>

              <div class="col-12 col-md-6">
                <img
                  :src="getImgUrl('siri_clean_shoe.png')"
                  loading="lazy"
                  class="img-fluid rounded w-100"
                  alt="Modèle de la chaussure après nettoyage"
                />

                <small class="text-gray">
                  Modèle nettoyé dans Blender
                </small>
              </div>

            </div>

          </div>

        </section>

        <section class="project-section wall-section">

          <div class="project-heading">

            <span class="project-label">
              Projet personnel · Limoges
            </span>

            <h2>
              Reconstruction d'un mur
            </h2>

            <p class="text-gray">
              Une seconde expérimentation de photogrammétrie réalisée
              indépendamment lors d'une promenade le long de la Vienne
              à Limoges.
            </p>

          </div>

          <div
            ref="wallContainerRef"
            class="model-viewer"
          ></div>

          <div
            id="loading-wall-message"
            class="loading-message my-2"
          >
            Loading 3D model...
          </div>

          <div
            class="d-flex justify-content-between align-items-center mt-2"
          >

            <span class="text-gray">
              Photographie réalisée à Limoges
            </span>

            <a
              href="https://maps.app.goo.gl/LiXFnQ9zcrhFWgPJ7"
              target="_blank"
              rel="noopener noreferrer"
            >
              Voir l'emplacement →
            </a>

          </div>

          <div class="wall-section mt-5">
            <h3 class="fw-bold mb-3">Image de source</h3>

            <div class="row g-3">
              <div class="col-12 col-md-6">
                <img
                  :src="getImgUrl('wall_photo_1.jpg')"
                  class="img-fluid rounded wall-photo"
                  alt="The wall along the Vienne in Limoges"
                  loading="lazy"
                />
              </div>

              <div class="col-12 col-md-6">
                <img
                  :src="getImgUrl('wall_photo_2.jpg')"
                  class="img-fluid rounded wall-photo"
                  alt="Detail of the painted wall along the Vienne"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

        </section>

      </div>
    </div>
  </div>
</template>


<script setup>
import { onMounted, onUnmounted, ref } from "vue";

import * as THREE from "three";

import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import SkillBadgeList from "../../components/utils/SkillBadgeList.vue";
import GithubLink from "../../components/utils/GithubLink.vue";

const githubUrl =
  "https://github.com/Perla-Al-Haddad/PortfolioVue/blob/main/src/views/projects/SiriProject.vue";

const skills = ref([
  { type: "text", label: "RealityScan" },
  { type: "text", label: "Blender" },
  { type: "text", label: "ThreeJs" },
]);


const wallContainerRef = ref(null);
const shoeContainerRef = ref(null);


const getImgUrl = (pic) => {
  return require("@/assets/images/" + pic);
};

let isScrolling = false;
let scrollTimeout = null;

const handleScroll = () => {
  isScrolling = true;

  clearTimeout(scrollTimeout);

  scrollTimeout = setTimeout(() => {
    isScrolling = false;
  }, 100);
};


const mountContainer = (containerRef, glbFile, loadingId) => {

  if (!containerRef.value) {
    return;
  }

  const width = containerRef.value.clientWidth;
  const height = window.innerHeight * 0.8;

  const scene = new THREE.Scene();


  const camera = new THREE.PerspectiveCamera(
    60,
    width / height,
    0.1,
    100
  );

  camera.position.set(
    -1.2,
    1,
    1.2
  );

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    powerPreference: "high-performance",
    precision: "mediump",
  });

  renderer.setSize(
    width,
    height
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  containerRef.value.appendChild(
    renderer.domElement
  );

  const controls = new OrbitControls(
    camera,
    renderer.domElement
  );

  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.autoRotate = false;

  controls.target.set(
    0,
    1,
    0
  );

  controls.update();

  const light = new THREE.DirectionalLight(
    0xffffff,
    2
  );

  light.position.set(
    2,
    2,
    2
  );

  scene.add(light);

  scene.add(
    new THREE.AmbientLight(
      0xffffff,
      0.5
    )
  );

  const dracoLoader = new DRACOLoader();

  dracoLoader.setDecoderPath(
    "/PortfolioVue/draco/"
  );

  const loader = new GLTFLoader();

  loader.setDRACOLoader(
    dracoLoader
  );


  loader.load(

    "/PortfolioVue/" + glbFile,

    (gltf) => {

      const model = gltf.scene;

      const box = new THREE.Box3()
        .setFromObject(model);

      const size = box.getSize(
        new THREE.Vector3()
      );

      const maxDim = Math.max(
        size.x,
        size.y,
        size.z
      );

      const scale = 2 / maxDim;

      model.scale.set(
        scale,
        scale,
        scale
      );

      box.setFromObject(model);

      const center = box.getCenter(
        new THREE.Vector3()
      );

      center.y -= 1;

      model.position.sub(
        center
      );


      scene.add(model);

      dracoLoader.dispose();

      const loadingElement =
        document.getElementById(
          loadingId
        );

      if (loadingElement) {
        loadingElement.style.display =
          "none";
      }

    },

    undefined,

    (error) => {

      console.error(
        "Error loading model:",
        error
      );

    }

  );


  const gridHelper =
    new THREE.GridHelper(
      10,
      10
    );

  scene.add(
    gridHelper
  );


  const axesHelper =
    new THREE.AxesHelper(
      2
    );

  scene.add(
    axesHelper
  );

  let isVisible = false;

  const observer =
    new IntersectionObserver(
      (entries) => {

        isVisible =
          entries[0].isIntersecting;

      }
    );

  observer.observe(
    containerRef.value
  );


  const animate = () => {

    if (
      !isVisible ||
      isScrolling
    ) {
      return;
    }

    controls.update();

    renderer.render(
      scene,
      camera
    );

  };

  renderer.setAnimationLoop(
    animate
  );


  const handleResize = () => {

    if (!containerRef.value) {
      return;
    }

    const newWidth =
      containerRef.value.clientWidth;

    const newHeight =
      window.innerHeight * 0.8;

    camera.aspect =
      newWidth / newHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
      newWidth,
      newHeight
    );

  };

  window.addEventListener(
    "resize",
    handleResize
  );

  return () => {

    window.removeEventListener(
      "resize",
      handleResize
    );

    observer.disconnect();

    renderer.setAnimationLoop(
      null
    );

    controls.dispose();

    renderer.dispose();

    if (
      containerRef.value &&
      renderer.domElement.parentNode ===
        containerRef.value
    ) {
      containerRef.value.removeChild(
        renderer.domElement
      );
    }

  };
};
let cleanupShoe = null;
let cleanupWall = null;

onMounted(() => {

  window.addEventListener(
    "scroll",
    handleScroll,
    { passive: true }
  );

  cleanupShoe = mountContainer(
    shoeContainerRef,
    "shoe_clean.compressed.glb",
    "loading-shoe-message"
  );


  cleanupWall = mountContainer(
    wallContainerRef,
    "wallpainted-optimized.glb",
    "loading-wall-message"
  );

});

onUnmounted(() => {

  window.removeEventListener(
    "scroll",
    handleScroll
  );

  clearTimeout(
    scrollTimeout
  );

  if (cleanupShoe) {
    cleanupShoe();
  }

  if (cleanupWall) {
    cleanupWall();
  }

});
</script>


<style scoped>

.back-link {
  display: inline-block;
  margin-bottom: 2rem;
}

.intro {
  max-width: 700px;
  font-size: 1.1rem;
  line-height: 1.7;
}

.project-section {
  margin-top: 5rem;
  padding-top: 2rem;
  border-top: 1px solid currentColor;
}

.project-heading {
  margin-bottom: 1.5rem;
}

.project-label {
  display: block;
  margin-bottom: 0.5rem;

  font-family: monospace;
  font-size: 0.85rem;

  text-transform: uppercase;
  letter-spacing: 0.08em;

  color: #38b6ff;
}

.project-heading h2 {
  margin-bottom: 0.5rem;
  font-size: 2rem;
}

.model-viewer {
  width: 100%;
  min-height: 500px;
}

.loading-message {
  color: rgb(135, 142, 184);
}

.project-body {
  display: grid;

  grid-template-columns:
    2fr 1fr;

  gap: 4rem;

  margin-top: 2rem;
}

.project-body h3,
.comparison h3 {
  font-size: 1.25rem;
  margin-bottom: 1rem;
}

.project-body p {
  line-height: 1.7;
}

.comparison {
  margin-top: 3rem;
}

.comparison small {
  display: block;
  margin-top: 0.5rem;
}


.wall-section {
  margin-top: 6rem;
}
.wall-photo {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

@media (max-width: 768px) {

  .project-body {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .model-viewer {
    min-height: 400px;
  }

  .project-heading h2 {
    font-size: 1.7rem;
  }

}

</style>