<template>
  <section class="container pt-4 pb-5" id="projects">

    <h2 class="section-title fw-bold mb-5">Projects</h2>

    <div class="projects-grid">
      <article
        v-for="project in projects"
        :key="project.name"
        class="project-card"
      >
        <ProjectCarouselSimple :project="project" />

        <div class="project-content">
          <h3>{{ project.name }}</h3>

          <p>{{ project.description }}</p>

          <RouterLink
            :to="project.url"
            class="nav-link underline-hover-effect text-blue float-end" style="line-height: 1em;"
          >
            Learn more →
          </RouterLink>
        </div>
      </article>
    </div>

    <div class="professional-toggle">
      <button
        class="read-more-button"
        type="button"
        @click="showProfessionalProjects = !showProfessionalProjects"
      >
        {{ showProfessionalProjects ? "Show less" : "Read more about my professional work" }}
        <span :class="{ rotated: showProfessionalProjects }">↓</span>
      </button>
    </div>

    <div
      v-if="showProfessionalProjects"
      class="professional-section"
    >
      <p class="text-center pb-2"><em>A selection of projects I contributed to throughout my professional experience.</em></p>
      <FeaturedProject
        v-for="(project, index) in professionalProjects"
        :key="project.name"
        :project="project"
        :index="index"
      />
    </div>

  </section>
</template>


<script>
import ProjectCarouselSimple from "./projects/featured_project_components/ProjectCarouselSimple.vue";
import FeaturedProject from "./projects/FeaturedProject.vue";

import lbmVideo from "@/assets/images/LBM Sim.mp4";
import lbmImage1 from "@/assets/images/lbm1.mp4";
import lbmImage2 from "@/assets/images/lbm2.mp4";
import lbmImage3 from "@/assets/images/lbm3.mp4";

import ants from "@/assets/images/ants.mp4";

import engineImage1 from "@/assets/images/projet_shadow_color.png";
import engineImage2 from "@/assets/images/projet_terrain_coloring.png";

import raytracerImage1 from "@/assets/images/TP6.jpg";
import raytracerImage2 from "@/assets/images/TP4.jpg";
import raytracerImage3 from "@/assets/images/kirby.png";
import raytracerImage4 from "@/assets/images/final_trees.png";

import siriImage1 from "@/assets/images/siri_wall.webp";
import siriImage2 from "@/assets/images/siri_shoe.webp";
import superresolutionImage1 from "@/assets/images/superresolution.png";

import erosionImage1 from "@/assets/images/5_sediment_deposits_final_result.png";
import erosionImage2 from "@/assets/images/6_desert_terrain_with_teta_20.png";
import erosionImage3 from "@/assets/images/7_01_guass_uplift_test.png";
import erosionImage4 from "@/assets/images/7_02_guass_uplift_test_net_erosion_debris.png";
import erosionVideo1 from "@/assets/images/erosionVideo.mp4";

import SMWVideo1 from "@/assets/images/DonutPlains1.mp4";
import SMWVideo2 from "@/assets/images/YoshiIsland1.mp4";
import SMWVideo3 from "@/assets/images/YoshiIsland2Validation.mp4";

export default {
  name: "ProjectsSection",

  components: {
    ProjectCarouselSimple,
    FeaturedProject,
  },

  data() {
    return {
      showProfessionalProjects: false,

      projects: [
        {
          name: "GPU-Accelerated Fluid Simulation",

          description:
            "A GPU-accelerated fluid simulation system supporting 2D and 3D single- and two-phase flows using the Lattice Boltzmann Method.",

          url: "/projects/lbm",

          media: [
            { type: "video", src: lbmImage1 },
            { type: "video", src: lbmImage3 },
            { type: "video", src: lbmImage2 },
            { type: "video", src: lbmVideo },
          ],

          skills: [
            "C++",
            "CUDA",
            "Python",
            "OpenGL",
            "GLSL",
            "NVIDIA Warp",
            "OpenVDB",
          ],
        },

        {
          name: "Real-Time Mountain Erosion Simulation",

          description:
            "An interactive, GPU-accelerated mountain erosion simulation running in the browser with Three.js, WebGPU, and Three.js Shading Language (TSL).",

          url: "/projects/erosion",

          media: [
            { type: "video", src: erosionVideo1 },
            { type: "image", src: erosionImage1 },
            { type: "image", src: erosionImage2 },
            { type: "image", src: erosionImage3 },
            { type: "image", src: erosionImage4 },
          ],

          skills: [
            "Three.js",
            "WebGPU",
            "TSL",
          ],
        },

        {
          name: "SMW Deep Learning Model Training",

          description:
            "A reinforcement learning agent trained to play Super Mario World using Proximal Policy Optimization (PPO), built with Python, PyTorch, and Gymnasium.",

          url: "/coming-soon",

          media: [
            { type: "video", src: SMWVideo1 },
            { type: "video", src: SMWVideo2 },
            { type: "video", src: SMWVideo3 },
          ],

          skills: [
            "PyTorch",
            "Gymnasium",
            "PPO",
            "Python",
          ],
        },

        {
          name: "3D Reconstruction",

          description:
            "A photogrammetry project involving the reconstruction of a real-world object into a 3D model using RealityScan, Blender, and Three.js.",

          url: "/projects/siri",

          media: [
            { type: "image", src: siriImage1 },
            { type: "image", src: siriImage2 },
          ],

          skills: [
            "Photogrammetry",
            "RealityScan",
            "Blender",
            "Three.js",
          ],
        },

        {
          name: "Ant Tracking and Pheromone Detection Software",

          description:
            "A computer vision and visualization system for tracking ants and analyzing pheromone-related behavior.",

          url: "/coming-soon",

          media: [
            { type: "video", src: ants },
          ],

          skills: [
            "C++",
            "OpenGL",
            "Computer Vision",
            "3D Visualization",
          ],
        },

        {
          name: "Modern OpenGL 3D Engine",

          description:
            "A real-time 3D rendering engine featuring mesh loading, camera controls, texture and normal mapping, multiple lighting models, soft shadows, and terrain generation.",

          url: "/coming-soon",

          media: [
            { type: "image", src: engineImage1 },
            { type: "image", src: engineImage2 },
          ],

          skills: [
            "C++",
            "OpenGL",
            "GLSL",
            "3D Rendering",
          ],
        },

        {
          name: "Ray Tracer",

          description:
            "A ray tracer supporting geometric primitives and signed distance fields, reflections, refractions, shadows, texture mapping, depth of field, and physically based materials.",

          url: "/coming-soon",

          media: [
            { type: "image", src: raytracerImage1 },
            { type: "image", src: raytracerImage2 },
            { type: "image", src: raytracerImage3 },
            { type: "image", src: raytracerImage4 },
          ],

          skills: [
            "C++",
            "Ray Tracing",
            "PBR",
            "BRDF",
            "CUDA",
          ],
        },
        {
          name: "Super Resolution Image Reconstruction",

          description:
            "A deep learning-based approach for enhancing the resolution of low-quality images.",

          url: "/coming-soon",

          media: [
            { type: "image", src: superresolutionImage1 },
          ],

          skills: [
            "Python",
            "Deep Learning",
            "Image Processing",
            "Neural Networks",
            "TensorFlow",
          ],
        },
      ],

      professionalProjects: [
        {
          name: "Explore Health Careers",

          url: "https://explorehealthcareers.org/",

          description:
            "ExploreHealthCareers.org is a comprehensive platform allowing users to explore over 100 healthcare career paths, with detailed job profiles, educational pathways, salary expectations, and a Career Search Tool.",

          skills: [
            { type: "text", label: "Django" },
            { type: "text", label: "Python" },
            { type: "link", label: "Wagtail", url: "https://wagtail.org/" },
            { type: "text", label: "Hotwire / TurboJS / StimulusJS" },
            { type: "text", label: "HTML / CSS / SCSS / Javascript" },
            { type: "text", label: "Tailwind" },
            { type: "text", label: "PostgreSQL" },
            { type: "text", label: "Redis" },
            { type: "text", label: "Docker" },
            { type: "text", label: "AWS" },
            { type: "text", label: "OpenSearch" },
          ],

          images: [
            "ehc_01.webp",
            "ehc_02.webp",
            "ehc_03.webp",
            "ehc_04.webp",
            "ehc_05.webp",
          ],
        },

        {
          name: "ResidencyCAS.com",

          url: "https://residencycas.com/",

          description:
            "A resource hub created to guide applicants, program directors, clerkship advisors, and medical schools through the residency selection process.",

          skills: [
            { type: "text", label: "Django" },
            { type: "text", label: "Python" },
            { type: "link", label: "Wagtail", url: "https://wagtail.org/" },
            { type: "text", label: "Hotwire / TurboJS / StimulusJS" },
            { type: "text", label: "HTML / CSS / SCSS / Javascript" },
            { type: "text", label: "Tailwind" },
            { type: "text", label: "PostgreSQL" },
            { type: "text", label: "Redis" },
            { type: "text", label: "Docker" },
            { type: "text", label: "AWS" },
          ],

          images: [
            "rescas_01.webp",
            "rescas_02.webp",
            "rescas_03.webp",
          ],
        },

        {
          name: "MyLiaison",

          url: "https://myliaison.com/",

          description:
            "A platform allowing students to search for schools and undergraduate and graduate programs, manage educational information, and explore student resources.",

          skills: [
            { type: "text", label: "Django" },
            { type: "text", label: "Python" },
            { type: "text", label: "Java" },
            { type: "link", label: "Quarkus", url: "https://quarkus.io/" },
            { type: "link", label: "Wagtail", url: "https://wagtail.org/" },
            { type: "text", label: "Hotwire / TurboJS / StimulusJS" },
            { type: "text", label: "PostgreSQL" },
            { type: "text", label: "Redis" },
            { type: "text", label: "Docker" },
            { type: "text", label: "AWS" },
            { type: "text", label: "OpenSearch" },
          ],

          images: [
            "myl_01.webp",
            "myl_02.webp",
            "myl_03.webp",
            "myl_04.webp",
            "myl_05.webp",
          ],
        },

        {
          name: "UN RCP Open Data Catalog",

          url: "https://datacatalog.unescwa.org/",

          description:
            "A platform aggregating and displaying diverse datasets from online sources, providing users with tools to access, visualize, and search curated data.",

          skills: [
            { type: "link", label: "CKAN", url: "https://ckan.org/" },
            { type: "text", label: "Flask" },
            { type: "text", label: "PostgreSQL" },
            { type: "text", label: "Docker" },
            { type: "text", label: "Solr" },
            { type: "text", label: "Spark" },
            { type: "text", label: "Azure" },
          ],

          images: [
            "dc_01.webp",
            "dc_02.webp",
            "dc_03.webp",
          ],
        },

        {
          name: "UN Arab Region Data and Policy Support Hub",

          url: "https://dataportal.unescwa.org/",

          description:
            "A data platform showcasing indicators across Arab countries to support understanding of regional trends and evidence-based policy development.",

          skills: [
            { type: "text", label: ".NET" },
            { type: "text", label: "MSSQL" },
            { type: "text", label: "Docker" },
            { type: "text", label: "D3.js" },
            { type: "text", label: "Apache ECharts" },
            { type: "text", label: "Azure Functions" },
            { type: "text", label: "Databricks" },
          ],

          images: [
            "dp_01.webp",
            "dp_02.webp",
            "dp_03.webp",
            "dp_04.webp",
          ],
        },
      ],
    };
  },
};
</script>


<style scoped>

.projects-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 4rem 2rem;
}

.project-card {
  min-width: 0;
}

.project-content {
  padding-top: 1rem;
}

.project-content h3 {
  font-size: 1.4rem;
  margin-bottom: 0.5rem;
}

.project-content p {
  line-height: 1.5;
  margin-bottom: 0.75rem;
}

.project-link {
  color: inherit;
  font-style: italic;
  text-decoration: none;
}

.project-link:hover {
  text-decoration: underline;
}

.professional-toggle {
  display: flex;
  justify-content: center;
  margin: 4rem 0 2rem;
}

.read-more-button {
  background: none;
  border: none;
  padding: 0.5rem 0;
  color: inherit;
  font-family: inherit;
  font-size: 1rem;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.read-more-button:hover {
  opacity: 0.65;
}

.read-more-button span {
  display: inline-block;
  margin-left: 0.5rem;
  transition: transform 0.25s ease;
}

.read-more-button span.rotated {
  transform: rotate(180deg);
}

.professional-projects {
  padding-top: 1rem;
  animation: fadeIn 0.3s ease;
}

.professional-title {
  text-align: center;
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 2rem;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (min-width: 768px) {
  .projects-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

</style>