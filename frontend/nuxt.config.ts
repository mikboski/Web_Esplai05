import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2026-06-04",
  css: ["~/assets/css/main.css"],
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE ||
        (process.env.NODE_ENV === "development" ? "http://127.0.0.1:3001/api" : "/api")
    }
  },
  vite: {
    plugins: [tailwindcss()]
  },
  app: {
    head: {
      htmlAttrs: {
        lang: "ca"
      },
      title: "Esplai 05 - Parroquia del Sant Esperit - Terrassa",
      meta: [
        {
          name: "description",
          content:
            "Web de l'Esplai 05 de Terrassa amb activitats, colonies, contacte i inscripcions per a families."
        },
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1"
        }
      ],
      link: [
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Baloo+2:wght@400;600;700;800&display=swap"
        }
      ]
    }
  }
});
