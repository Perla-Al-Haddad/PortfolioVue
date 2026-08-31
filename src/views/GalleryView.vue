<template>
  <section class="gallery-page pb-3">

    <div class="container">
      <h2 class="section-title fw-bold mb-2">Gallery</h2>
      <p>Welcome to my gallery! Here are some of my personal artworks.</p>
    </div>

    <div class="container gallery-grid">
      <button
        v-for="(image, index) in images"
        :key="index"
        class="gallery-item"
        @click="openImage(index)"
      >
        <img :src="image" :alt="`Artwork ${index + 1}`" />
      </button>
    </div>

    <div
      v-if="selectedImage !== null"
      class="lightbox"
      @click.self="closeImage"
    >
      <button class="close-button" @click="closeImage">
        ×
      </button>

      <button
        class="navigation-button previous"
        @click.stop="previousImage"
      >
        ‹
      </button>

      <img
        :src="images[selectedImage]"
        :alt="`Artwork ${selectedImage + 1}`"
        class="lightbox-image"
      />

      <button
        class="navigation-button next"
        @click.stop="nextImage"
      >
        ›
      </button>
    </div>
  </section>
</template>

<script>
import artwork1 from "@/assets/images/color_study_1.jpg";
import artwork2 from "@/assets/images/color_study_2.jpg";
import artwork3 from "@/assets/images/color_study_3.png";
import artwork4 from "@/assets/images/bird.webp";
import artwork5 from "@/assets/images/figure drawing.png";
import artwork6 from "@/assets/images/greenpath colored sm.png";
import artwork7 from "@/assets/images/hand study.png";
import artwork8 from "@/assets/images/landscape practice 2 sm.png";
import artwork9 from "@/assets/images/landscape practice 3 sm.png";
import artwork10 from "@/assets/images/landscape practice 4 sm.png";
import artwork11 from "@/assets/images/landscape practice 5 sm.png";
import artwork12 from "@/assets/images/robot.jpg";


export default {
  name: "GalleryView",

  data() {
    return {
      images: [
        artwork11,
        artwork10,
        artwork8,
        artwork9,
        artwork3,
        artwork2,
        artwork1,
        artwork4,
        artwork5,
        artwork6,
        artwork7,
        artwork12,
      ],

      selectedImage: null,
    };
  },

  methods: {
    openImage(index) {
      this.selectedImage = index;
      document.body.style.overflow = "hidden";
    },

    closeImage() {
      this.selectedImage = null;
      document.body.style.overflow = "";
    },

    previousImage() {
      this.selectedImage =
        (this.selectedImage - 1 + this.images.length) %
        this.images.length;
    },

    nextImage() {
      this.selectedImage =
        (this.selectedImage + 1) % this.images.length;
    },
  },

  beforeUnmount() {
    document.body.style.overflow = "";
  },
};
</script>

<style scoped>
.gallery-page {
  width: 100%;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0;
}

.gallery-item {
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  padding: 0;
  border: none;
  border-radius: 0;
  overflow: hidden;
  background: none;
  cursor: pointer;
}

.gallery-item img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.25s ease;
}

.gallery-item:hover img {
  transform: scale(1.03);
}

.lightbox {
  position: fixed;
  inset: 0;
  z-index: 9999;

  display: flex;
  align-items: center;
  justify-content: center;

  background: rgba(0, 0, 0, 0.92);
}

.lightbox-image {
  max-width: 90vw;
  max-height: 90vh;
  object-fit: contain;
}

.close-button {
  position: absolute;
  top: 1.5rem;
  right: 2rem;

  border: none;
  background: none;
  color: white;
  font-size: 3rem;
  line-height: 1;
  cursor: pointer;
}

.navigation-button {
  position: absolute;

  border: none;
  background: none;
  color: white;

  font-size: 4rem;
  line-height: 1;
  cursor: pointer;

  padding: 1rem;
}

.navigation-button:hover,
.close-button:hover {
  opacity: 0.7;
}

.previous {
  left: 1rem;
}

.next {
  right: 1rem;
}

@media (max-width: 576px) {

  .gallery-grid {
    grid-template-columns: repeat(2, 1fr);
    padding:0;
  }

  .navigation-button {
    font-size: 3rem;
  }

  .lightbox-image {
    max-width: 95vw;
    max-height: 85vh;
  }
}
</style>