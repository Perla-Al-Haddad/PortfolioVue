<template>
  <section class="container pt-5 mb-6" id="education">
    <h2 class="section-title fw-bold">Education</h2>

    <div
      v-for="(degree, index) in degrees"
      :key="index"
      class="experience-entry"
    >
      <div class="experience-date">
        {{ degree.daterange }}
      </div>

      <div class="experience-content">
        <h4>{{ degree.degree }}</h4>

        <a
          :href="degree.institutionUrl"
          target="_blank"
          class="employer text-blue"
        >
          {{ degree.institutionName }}
        </a>

        <p>
          {{ degree.description }}
        </p>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: "EducationSection",

  data() {
    return {
      degrees: [
        {
          degree: "Master of Science in Computer Graphics",
          institutionName: "University of Limoges, France",
          institutionUrl: "https://www.sciences.unilim.fr/",
          daterange: "Sep 2025 – Present",
          description:
            "Completed M1 with High Honors, ranked 1st in my cohort (Class of 2027).",
        },
        {
          degree: "Bachelor of Science in Applied Mathematics (Informatics Track)",
          institutionName: "Lebanese University Faculty of Sciences, Fanar, Lebanon",
          institutionUrl: "https://ul.edu.lb/en",
          daterange: "Sep 2019 – Jun 2022",
          description:
            "Graduated with high honors.",
        },
      ],
    };
  },
};
</script>

<style scoped>

.experience-entry {
  display: grid;
  grid-template-columns: 180px 1fr;
  gap: 2rem;
  padding: 1.5rem 0;
  border-top: 1px solid currentColor;
}

.experience-date {
  font-style: italic;
}

.experience-content h4 {
  margin-bottom: 0.25rem;
}

.employer {
  font-style: italic;
  text-decoration: none;
}

.employer:hover {
  text-decoration: underline;
}

.experience-content p {
  margin-top: 0.75rem;
  max-width: 700px;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .experience-entry {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
}
</style>