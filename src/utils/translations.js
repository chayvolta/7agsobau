/**
 * Traducciones de la aplicación — español (es) e inglés (en).
 * Cada clave corresponde a un texto visible en la interfaz.
 */
export const TRANSLATIONS = {
  es: {
    hello: "Hola",
    profile: "Perfil",
    records: "Registros",
    learnMore: "Conoce más",

    // Sección de descarga del PDF (botón rojo y textos sobre la imagen de fondo)
    downloadPdf: "Da clic aquí",
    downloadPdfTitle: "Descarga nuestro PDF",
    downloadPdfSubtitle: "Guarda tu pasaporte y llévalo contigo.",
    downloadPdfBtn: "Da clic aquí",

    // Título y descripción que aparecen arriba de las cards del recorrido
    rutaHistoricaTitle: "RUTA HISTÓRICA",
    rutaHistoricaDescription: "Explora la Bahía, descubre sus rincones más emblemáticos y completa los 15 puntos del Pasaporte Turístico para vivir una experiencia llena de historia, cultura y paisajes inolvidables.",
    close: "Cerrar",
    noRank: "SIN RANGO",
    noRankDesc: "Hasta obtener más sellos se te asignará tu rango.",
    ranks: {
      guardian: {
        title: "Guardián Ancestral de Acapulco",
        subtitle: "¡ASCENSIÓN ABSOLUTA COMPLETADA!",
        desc: "Los 15 pilares de Acapulco te reconocen. Has llegado a la cima del mundo para reclamar tu lugar eterno como la Deidad Suprema de la Costa.",
        animal: "Jaguar"
      },
      soberano: {
        title: "Soberano de la Costa",
        subtitle: "¡IMPERIO MARÍTIMO ASEGURADO!",
        desc: "10 zonas han caído bajo tu control. Has descifrado las corrientes del océano y te consagras como el único Soberano de la Costa.",
        animal: "Abaniquillo de Puerto Marqués"
      },
      viajante: {
        title: "Viajante Rompeolas",
        subtitle: "¡DOMINIO DE LA COSTA ALCANZADO!",
        desc: "Has conquistado los primeros 5 sitios de la bahía. Tu fuerza ha sido probada: el título de Viajante Rompeolas es legítimamente tuyo.",
        animal: "Tortuga Golfina"
      }
    },
    tour: {
      next: "Siguiente →",
      prev: "← Anterior",
      done: "Finalizar",
      skip: "Saltar",
      steps: [
        {
          title: "La aventura comienza en Acapulco",
          description: "<b>Descubre los 15 puntos de la Ruta Histórica.</b>\nInteractúa con el mapa, colecciona sellos y desbloquea insignias en cada visita."
        },
        {
          title: "Mapa interactivo de la Bahía",
          description: "Desliza o toca los puntos numerados para explorar y descubrir cada sitio de la ruta."
        },
        {
          title: "Ruta Histórica",
          description: "Explora cada parada para conocer su historia, registra tu visita y completa tu pasaporte digital."
        },
        {
          title: "Tu perfil",
          description: "Consulta tu progreso, revisa los sellos e insignias que has desbloqueado y sigue avanzando en tu recorrido."
        }
      ]
    },
    modal: {
      horario: "Horario:",
      acceso: "Acceso:",
      direccion: "Dirección:"
    },
    geo: {
      validating: "Validando tu ubicación...",
      howItWorks: "¿Cómo funciona? Se te otorgará una medalla y puntos al estar físicamente en la ubicación de este sitio histórico marcado en el mapa.",
      success: "¡Felicidades Explorador, llegaste al sitio!",
      notInRange: "No estás en la ubicación",
      noGeo: "Geolocation no está disponible en este navegador",
      noCoords: "No se encontraron coordenadas para este sitio"
    },
    profileModal: {
      progress: "Tu Progreso",
      sitesOf: "de 15 sitios",
      medals: "Medallas",
      logbook: "Bitácora de Viaje",
      earned: "¡GANADO!",
      getBadge: "Obtener insignia"
    },
    badges: {
      tortuga: {
        name: "Viajante Rompeolas",
        desc: "Visita 5 sitios y se convierte en tortuga"
      },
      soberano: {
        name: "Soberano de la Costa",
        desc: "Visita 10 sitios y se convierte en Abaniquillo de Puerto Marqués"
      },
      guardian: {
        name: "GUARDÍAN ANCESTRAL DE ACAPULCO",
        desc: "Visita 15 sitios y se convierte en guardián ancestral"
      }
    }
  },
  en: {
    hello: "Hello",
    profile: "Profile",
    records: "Records",
    learnMore: "Learn More",
    downloadPdf: "Click here",
    downloadPdfTitle: "Download our PDF",
    downloadPdfSubtitle: "Save your passport and take it with you.",
    downloadPdfBtn: "Click here",
    rutaHistoricaTitle: "HISTORIC ROUTE",
    rutaHistoricaDescription: "Explore the Bay, discover its most emblematic spots, and complete all 15 points of the Tourist Passport to live an experience full of history, culture, and unforgettable landscapes.",
    close: "Close",
    noRank: "NO RANK",
    noRankDesc: "Keep collecting stamps to earn your explorer rank.",
    ranks: {
      guardian: {
        title: "Ancestral Guardian of Acapulco",
        subtitle: "ABSOLUTE ASCENSION COMPLETE!",
        desc: "The 15 pillars of Acapulco acknowledge you. You have reached the top of the world to claim your eternal place as the Supreme Deity of the Coast.",
        animal: "Jaguar"
      },
      soberano: {
        title: "Sovereign of the Coast",
        subtitle: "MARITIME EMPIRE SECURED!",
        desc: "10 zones have fallen under your control. You have deciphered the ocean currents and established yourself as the sole Sovereign of the Coast.",
        animal: "Puerto Marqués Anole"
      },
      viajante: {
        title: "Breakwater Traveler",
        subtitle: "COASTAL DOMINION ACHIEVED!",
        desc: "You have conquered the first 5 sites of the bay. Your strength has been tested: the title of Breakwater Traveler is rightfully yours.",
        animal: "Olive Ridley Sea Turtle"
      }
    },
    tour: {
      next: "Next →",
      prev: "← Previous",
      done: "Done",
      skip: "Skip",
      steps: [
        {
          title: "The adventure begins in Acapulco",
          description: "<b>Discover the 15 points of the Historical Route.</b>\nInteract with the map, collect stamps, and unlock badges on every visit."
        },
        {
          title: "Interactive Map of the Bay",
          description: "Swipe or tap the numbered points to explore and discover each site along the route."
        },
        {
          title: "Historical Route",
          description: "Explore each stop to learn its history, check in your visit, and complete your digital passport."
        },
        {
          title: "Your profile",
          description: "Check your progress, review the stamps and badges you have unlocked, and keep moving forward on your journey."
        }
      ]
    },
    modal: {
      horario: "Hours:",
      acceso: "Access:",
      direccion: "Address:"
    },
    geo: {
      validating: "Validating your location...",
      howItWorks: "How does it work? You will be awarded a medal and points when you are physically at the location of this historical site marked on the map.",
      success: "Congratulations Explorer, you arrived at the site!",
      notInRange: "You are not at the location",
      noGeo: "Geolocation is not available in this browser",
      noCoords: "No coordinates found for this site"
    },
    profileModal: {
      progress: "Your Progress",
      sitesOf: "of 15 sites",
      medals: "Medals",
      logbook: "Travel Log",
      earned: "EARNED!",
      getBadge: "Get badge"
    },
    badges: {
      tortuga: {
        name: "Breakwater Traveler",
        desc: "Visit 5 sites and become a turtle"
      },
      soberano: {
        name: "Sovereign of the Coast",
        desc: "Visit 10 sites and become a Puerto Marqués Anole"
      },
      guardian: {
        name: "Ancestral Guardian of Acapulco",
        desc: "Visit 15 sites and become an ancestral guardian"
      }
    }
  }
};
