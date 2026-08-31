<template>
  <section class="container pt-5 mb-6" id="experience">
    <h2 class="section-title fw-bold">Experience</h2>

    <div
      v-for="(job, index) in jobExperiences"
      :key="index"
      class="experience-entry"
    >
      <div class="experience-date">
        {{ job.daterange }}
      </div>

      <div class="experience-content">
        <h4>{{ job.jobTitle }}</h4>

        <a
          :href="job.employerUrl"
          target="_blank"
          class="employer text-blue"
        >
          {{ job.employerName }}
        </a>

        <p>
          {{ job.description }}
        </p>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: "ExperienceSection",

  data() {
    return {
      jobExperiences: [
        {
          jobTitle: "Research Intern",
          employerName: "XLIM – Research Institute",
          employerUrl: "https://www.xlim.fr/",
          daterange: "May 2026 – July 2026",
          description:
            "GPU-accelerated fluid simulation and scientific visualization using C++, CUDA, OpenGL, Python, and the Lattice Boltzmann Method.",
        },
        {
          jobTitle: "Software Engineering Team Lead",
          employerName: "Liaison International",
          employerUrl: "https://www.liaisonedu.com/",
          daterange: "Sep 2024 – Aug 2025",
          description:
            "Technical architecture and development of high-traffic web platforms, with a focus on performance, maintainability, and software engineering practices.",
        },
        {
          jobTitle: "Backend Developer",
          employerName: "Liaison International",
          employerUrl: "https://www.liaisonedu.com/",
          daterange: "Dec 2023 – Sep 2024",
          description:
            "Development of web platforms, APIs, and search infrastructure using Python, Django, Java, Quarkus, and OpenSearch.",
        },
        {
          jobTitle: "Full-Stack Developer",
          employerName: "United Nations ESCWA",
          employerUrl: "https://www.unescwa.org/",
          daterange: "Nov 2021 – Sep 2023",
          description:
            "Development of open-data platforms, web applications, data pipelines, and cloud-based infrastructure.",
        },
        {
          jobTitle: "Student Intern",
          employerName: "United Nations ESCWA",
          employerUrl: "https://www.unescwa.org/",
          daterange: "Sep 2021 – Nov 2021",
          description:
            "Developed Python web scrapers for the Future of Work project, collecting and processing data from diverse online sources.",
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