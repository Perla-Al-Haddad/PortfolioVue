<template>
  <section
    class="container pt-5 mt-5" style="min-height: 90vh;"
    id="about"
  >
    <div
      class="d-flex flex-column flex-md-row align-items-center justify-content-center h-100 gap-4 gap-md-5"
    >
      <div class="about-text flex-grow-1 w-100">
        <h1 class="display-1 mb-3" style="font-weight: 900;">
          Perla Alhaddad
        </h1>

        <ul class="list-unstyled fs-5 fw-light text-gray">
          <li>Graphics Software Developer</li>
          <li>Computer Graphics Graduate Student</li>
          <li>Université de Limoges</li>
        </ul>

        <div
          class="fs-5 d-flex flex-column flex-sm-row gap-3 justify-content-between align-items-sm-center mb-4"
        >
          <a
            class="text-decoration-none"
            href="mailto:perlaalhaddad@gmail.com"
          >
            perlaalhaddad@gmail.com
          </a>

          <ul
            class="list-unstyled d-flex gap-3 mb-0 align-items-center"
          >
            <li class="accounts-links">
              <a
                class="text-light"
                target="_blank"
                href="https://github.com/Perla-Al-Haddad"
              >
                <font-awesome-icon
                  class="fa-2xl"
                  icon="fa-brands fa-github"
                />
              </a>
            </li>

            <li class="accounts-links">
              <a
                class="text-light"
                target="_blank"
                href="https://lb.linkedin.com/in/perla-al-haddad-092880242"
              >
                <font-awesome-icon
                  class="fa-2xl"
                  icon="fa-brands fa-linkedin"
                />
              </a>
            </li>
          </ul>
        </div>

        <p class="fs-5">
          I am a master's student in Computer Graphics at the University of
          Limoges and a software developer with experience in GPU programming,
          real-time rendering, and numerical simulation.
        </p>
      </div>

      <div class="about-video flex-grow-1 w-100">
        <video
          :src="lbmVideo"
          autoplay
          muted
          loop
          playsinline
          style="width: 100%; max-height: 70vh; object-fit: contain;"
        ></video>
      </div>
    </div>
  </section>
</template>

<script>
import lbmVideo from "@/assets/images/LBM Sim.mp4";

export default {
  name: "AboutSection",

  data() {
    return {
      lbmVideo,
    };
  },
};
</script>