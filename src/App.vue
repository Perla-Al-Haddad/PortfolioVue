<template>
  <div id="appContent" :class="{ light: isLightMode }">
    <MainHeader 
      v-if="!$route.meta.hideNavigation" 
      @toggle-light-mode="toggleIsLightMode()" 
    />
    
    <router-view></router-view>
    
    <MainFooter 
      v-if="!$route.meta.hideNavigation" 
    />
  </div>
</template>

<script>
import MainHeader from "./components/MainHeader.vue";
import MainFooter from "./components/MainFooter.vue";

export default {
  name: "App",
  components: {
    MainHeader,
    MainFooter,
  },
  data() {
    return {
      isLightMode: false,
    };
  },
  methods: {
    toggleIsLightMode() {
      this.isLightMode = !this.isLightMode;
    },
  },
};
</script>

<style>
body {
  background-color: rgb(27, 27, 35);
}

section {
  scroll-margin-top: 90px;
}

#appContent {
  font-family: "Source Sans 3", sans-serif;
  background-color: rgb(27, 27, 35);
  color: rgb(188, 199, 215);
  transition: 0.1s ease-in-out;
  font-size: 80%;
}

a {
  color: #38b6ff;
}

.text-blue {
  color: #38b6ff;
}

.bg-blue {
  background-color: #38b6ff;
}

.bg-dark {
  background-color: rgb(36, 41, 78) !important;
}

.text-light {
  color: rgb(188, 199, 215) !important;
}

.text-gray {
  color: rgb(135, 142, 184) !important;
}

.text-dark {
  color: rgb(76, 79, 133) !important;
}

.accounts-links {
  transition: 0.2s ease-in-out;
}

.accounts-links:hover {
  transform: translate(0px, -3px);
}

.accounts-links a {
  transition: 0.2s ease-in-out;
}

.accounts-links:hover a {
  color: #38b6ff !important;
}

.highlight-text {
  /* text-transform: uppercase; */
  color: rgb(188, 199, 215) !important;
  /* font-weight: 700; */
  text-decoration: underline;
}

.link-hover-light,
.link-hover-light a {
  transition: 0.2s;
}

.link-hover-light:hover,
.link-hover-light:hover a {
  color: white;
  border-color: white;
  cursor: pointer;
}

.link-hover-light:hover {
  background-color: #38b6ff50;
}

.fs-7 {
  font-size: 0.9rem !important;
}

#appContent.light header {
  background-color: #f6fcff !important;
}

#appContent.light {
  background-color: #f6fcff;
  color: rgb(76, 79, 133);
}

#appContent.light .text-gray {
  color: rgb(76, 79, 133) !important;
}

#appContent.light .highlight-text {
  color: #38b6ff !important;
}

#appContent.light .text-dark {
  color: rgb(135, 142, 184) !important;
}

#appContent.light .bg-dark {
  background-color: #daf1fe !important;
  border: none;
}

#appContent.light .text-light {
  color: #38b6ff !important;
}

#appContent.light .btn-contact {
  color: #38b6ff;
}

#appContent.light .btn-contact:hover {
  color: white;
}

#appContent.light .hexagon path {
  display: none;
}

.section-title {
  font-size: 2.5rem;
  margin-bottom: 3rem;
}

@media (max-width: 576px) {
  .mb-6 {
    margin-bottom: 3.5rem !important;
  }
}

@media (min-width: 576px) {
  #appContent {
    font-size: 100%;
  }
}

a.underline-hover-effect {
  text-decoration: none;
}

.underline-hover-effect {
  display: inline-block;
  padding-bottom: 0.25rem;
  position: relative;
}

.underline-hover-effect::before {
  content: "";
  position: absolute;
  left: 0;
  bottom: -4px;
  width: 0;
  height: 2px;    
  background-color: #38b6ff;
  transition: width 0.25s ease-out;
}

.underline-hover-effect:hover::before {
  width: 100%;
}

.nav-link {
  transition: color 0.3s ease-in-out;
  cursor: pointer;
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.1em;
}

.nav-link:hover {
  color: #38b6ff !important;
}

</style>
