<template>
  <AboutSection />
  <ProjectSection />
  <ExperienceSection />
  <EducationSection />
</template>

<script>
import AboutSection from "../components/home_components/AboutSection.vue";
import ExperienceSection from "../components/home_components/ExperienceSection.vue";
import ProjectSection from "../components/home_components/ProjectSection.vue";
import EducationSection from "../components/home_components/EducationSection.vue";

export default {
  name: "HomeView",
  components: {
    AboutSection,
    ExperienceSection,
    ProjectSection,
    EducationSection,
  },
};
</script>

