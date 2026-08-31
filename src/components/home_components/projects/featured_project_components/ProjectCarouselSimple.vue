<template>
  <div
    :id="id"
    class="carousel slide"
    data-bs-ride="carousel"
  >
    <div class="carousel-inner project-media">
      <div
        v-for="(media, index) in project.media"
        :key="index"
        :class="`carousel-item ${index === 0 ? 'active' : ''}`"
        data-bs-interval="4000"
      >
        <img
          v-if="media.type === 'image'"
          :src="media.src"
          class="d-block w-100"
          :alt="`${project.name} image ${index + 1}`"
        />

        <video
          v-else-if="media.type === 'video'"
          :src="media.src"
          class="d-block w-100"
          autoplay
          muted
          loop
          playsinline
        ></video>
      </div>
    </div>

    <button
      v-if="project.media.length > 1"
      class="carousel-control-prev"
      type="button"
      :data-bs-target="`#${id}`"
      data-bs-slide="prev"
    >
      <span
        class="carousel-control-prev-icon"
        aria-hidden="true"
      ></span>

      <span class="visually-hidden">Previous</span>
    </button>

    <button
      v-if="project.media.length > 1"
      class="carousel-control-next"
      type="button"
      :data-bs-target="`#${id}`"
      data-bs-slide="next"
    >
      <span
        class="carousel-control-next-icon"
        aria-hidden="true"
      ></span>

      <span class="visually-hidden">Next</span>
    </button>
  </div>
</template>

<script>
export default {
  name: "ProjectCarousel",

  props: {
    project: {
      type: Object,
      required: true,
    },
  },

  data() {
    const id =
      this.project.name.toLowerCase().replaceAll(" ", "-") +
      "-" +
      Math.floor(Math.random() * 100000);

    return {
      id,
    };
  },
};
</script>

<style scoped>
.project-media {
  border-radius: 5px;
  overflow: hidden;
}

.carousel-item img,
.carousel-item video {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}

.carousel-control-next,
.carousel-control-prev {
  z-index: 2;
}
</style>