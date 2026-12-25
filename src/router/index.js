import { createRouter, createWebHashHistory } from "vue-router"

import ComingSoon from "../views/ComingSoon"
import HomeView from "../views/HomeView"
import SiriProject from "../views/projects/SiriProject"
import LBMProject from "../views/projects/LBMProject"
import ErosionProject from "../views/projects/ErosionProject"
import GalleryView from "../views/GalleryView"

const routes = [
    {
        path: '/',
        name: "HomeView",
        component: HomeView
    },
    {
        path: "/coming-soon",
        name: "ComingSoon",
        component: ComingSoon
    },
    {
        path: "/projects/siri",
        name: "SiriProject",
        component: SiriProject
    },
    {
        path: "/projects/lbm",
        name: "LBMProject",
        component: LBMProject
    },
    {
        path: "/projects/erosion",
        name: "ErosionProject",
        component: ErosionProject,
        meta: { hideNavigation: true }
    },
    {
        path: "/gallery",
        name: "GalleryView",
        component: GalleryView
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes,
    scrollBehavior(to) {
        if (to.hash) {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const element = document.querySelector(to.hash);
                    if (element) {
                        element.scrollIntoView({ behavior: "smooth" });
                        resolve();
                    }
                }, 100);
            });
        }
        return {
            top: 0,
            behavior: "smooth",
        };
    }
})

export default router