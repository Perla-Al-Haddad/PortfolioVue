<template>
  <article class="project-card">
    <div
      :id="`carousel-${project.id}`"
      class="carousel slide project-carousel"
    >
      <div class="carousel-inner">

        <div
          v-for="(media, index) in project.media"
          :key="index"
          class="carousel-item"
          :class="{ active: index === 0 }"
        >
          <img
            v-if="media.type === 'image'"
            :src="media.src"
            :alt="`${project.title} image ${index + 1}`"
          />

          <video
            v-else-if="media.type === 'video'"
            :src="media.src"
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
        :data-bs-target="`#carousel-${project.id}`"
        data-bs-slide="prev"
      >
        <span class="carousel-control-prev-icon"></span>
      </button>

      <button
        v-if="project.media.length > 1"
        class="carousel-control-next"
        type="button"
        :data-bs-target="`#carousel-${project.id}`"
        data-bs-slide="next"
      >
        <span class="carousel-control-next-icon"></span>
      </button>

      <div
        v-if="project.media.length > 1"
        class="carousel-indicators"
      >
        <button
          v-for="(media, index) in project.media"
          :key="index"
          type="button"
          :data-bs-target="`#carousel-${project.id}`"
          :data-bs-slide-to="index"
          :class="{ active: index === 0 }"
        ></button>
      </div>
    </div>

    <div class="project-content">
      <h3>{{ project.title }}</h3>

      <p>{{ project.description }}</p>

      <RouterLink
        :to="project.url"
        class="project-link"
      >
        View project →
      </RouterLink>
    </div>
  </article>
</template>

<script>
export default {
  name: "ProjectCard",

  props: {
    project: {
      type: Object,
      required: true,
    },
  },
};
</script>

<style scoped>
.project-card {
  padding-top: 1rem;
}

.project-carousel {
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
}

.carousel-inner,
.carousel-item {
  width: 100%;
  height: 100%;
}

.carousel-item img,
.carousel-item video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.project-content {
  padding-top: 1.25rem;
}

.project-content h3 {
  font-size: 1.6rem;
  margin-bottom: 0.5rem;
}

.project-content p {
  line-height: 1.6;
  margin-bottom: 1rem;
}

.project-link {
  color: inherit;
  font-style: italic;
  text-decoration: none;
}

.project-link:hover {
  text-decoration: underline;
}
</style>