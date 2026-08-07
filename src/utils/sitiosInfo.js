/**
 * SITIOS_INFO - Metadatos adicionales para cada uno de los sitios prioritarios de la Bahía Histórica.
 * Contiene información de dirección, horarios, costo/tipo de acceso y una descripción sintética.
 * Se accede indexado por la posición de visualización del sitio en la interfaz.
 * 
 * @type {Array<{name: string, direccion: string, horario: string, acceso: string, descripcion: string}>}
 */
export const SITIOS_INFO = [
  {
    name: "El Malecón",
    direccion: "Corredor Muelle - Malecón, frente al Zócalo y Playa Tlacopanocha",
    horario: "Espacio peatonal abierto al público durante todo el día",
    acceso: "Acceso libre",
    descripcion: "Este corredor fue el punto clave para la llegada y movimiento de mercancías del Galeón de Manila, además de funcionar como área estratégica de vigilancia del puerto. Su diseño abierto hacia el mar y adaptado al clima permitió el desarrollo de actividades comerciales y sociales. Actualmente conserva su esencia tradicional, ofreciendo vistas hacia la Terminal Marítima, la actividad de los pescadores locales y un agradable recorrido peatonal junto al mar."
  },
  {
    name: "Marinabus",
    direccion: "Estación Zócalo/Fuerte, frente a la Terminal Marítima. Estación Puerto Marqués",
    horario: "Consulta los horarios en taquilla o en sus redes sociales",
    acceso: "Con costo",
    descripcion: "Este servicio de transporte marítimo conecta de forma práctica y escénica el centro histórico con Puerto Marqués. Durante el recorrido es posible disfrutar del contraste entre la vida tradicional de los pescadores, las playas y la modernidad del puerto, en una experiencia cómoda y accesible para descubrir Acapulco desde el mar."
  },
  {
    name: "Jardín del Puerto",
    direccion: "Avenida Costera Miguel Alemán, junto al Malecón y la Terminal Marítima",
    horario: "De 07:00 a 22:00 horas",
    acceso: "Acceso libre",
    descripcion: "Este mirador frente al mar es un lugar ideal para relajarse y disfrutar de la brisa marina, el sonido de las olas y una de las mejores vistas panorámicas de la bahía. Además de ser un espacio perfecto para descansar y caminar al atardecer, forma parte de la historia de Acapulco, ya que en esta zona se establecieron algunas de las primeras familias fundadoras de la ciudad. Su diseño abierto hacia el océano lo ha convertido en un símbolo de tranquilidad y conexión con el mar."
  },
  {
    name: "Fuerte de San Diego",
    direccion: "Calle Hornitos sin número, frente a la Terminal Marítima",
    horario: "Martes a domingo de 09:00 a 18:00 horas",
    acceso: "Sin costo para adultos, domingos acceso gratuito. Acceso gratuito a estudiantes, profesores y adultos mayores con credencial del INAPAM, niños menores de 13 años y personas con discapacidad",
    descripcion: "Esta majestuosa fortificación pentagonal no es solo un monumento, sino la fortaleza más importante del Océano Pacífico, su diseño de traza estrellada protegía el flujo de riquezas como seda y porcelana que conectaba a Asia con Europa a través de la Nueva España. Reconocido por la UNESCO como Sitio de Memoria de las Rutas de las Personas Esclavizadas, constituye la joya de la ingeniería militar más importante del Océano Pacífico."
  },
  {
    name: "Museo de las Ocho Regiones",
    direccion: "Calle Hornitos sin número, a un costado del Fuerte de San Diego",
    horario: "Martes a domingo de 10:00 a 15:00 horas",
    acceso: "Acceso gratuito",
    descripcion: "(Complejo Cultural Siete Regiones) Este museo reúne la riqueza cultural y la identidad de las ocho regiones de Guerrero en un solo espacio en Acapulco. Destaca el mural \"Alegoría: La Divina Danza del Sur\" de Hafid Álvarez Camargo, una obra que celebra las tradiciones, danzas y expresiones comunitarias del estado. Durante la visita, puedes admirar el mural y disfrutar de muestras de arte guerrerense."
  },
  {
    name: "Museo de la Máscara",
    direccion: "Calle Hornitos sin número, dentro del Complejo Siete Regiones",
    horario: "Martes a domingo de 10:00 a 17:00 horas",
    acceso: "Acceso gratuito",
    descripcion: "Inaugurado en 2018, este museo custodia mil piezas rituales y decorativas que representan la dualidad de la vida y la muerte. El recinto pone especial énfasis en la identidad guerrerense y en la herencia africana."
  },
  {
    name: "Museo Histórico Naval de Acapulco",
    direccion: "Calle Hornitos sin número, Nave 3 del Corredor Cultural Siete Regiones",
    horario: "Martes a sábado de 10:00 a 17 horas",
    acceso: "Con costo y acceso gratuito para niños",
    descripcion: "Este recinto explica la importancia de Acapulco como punto clave del comercio transpacífico y la historia de las rutas del Galeón de Manila. A través de salas temáticas y talleres de réplicas navales, los visitantes descubren más de 450 años de exploración marítima, navegación y construcción naval."
  },
  {
    name: "Edificio Oviedo",
    direccion: "Avenida Costera Miguel Alemán 207, junto al Zócalo",
    horario: "",
    acceso: "Acceso sujeto a la administración del sitio",
    descripcion: "Construido entre 1945 y 1948, este edificio del Zócalo fue pionero en Acapulco al integrar comercio, oficinas y hotel en un mismo espacio. Su estilo neocolonial y su avanzada estructura de concreto y acero lo convirtieron en un símbolo de la modernización turística del puerto y en una obra resistente al paso del tiempo, sismos y huracanes."
  },
  {
    name: "Plaza Juan Álvarez / Zócalo",
    direccion: "Independencia 1 esquina Quebrada, frente al Zócalo",
    horario: "Lunes a domingo de 07:00 a 20:00 horas",
    acceso: "Acceso libre",
    descripcion: "El centro histórico de Acapulco destaca por su singular diseño colonial como una plaza abierta al mar, creada para facilitar el comercio de la Nao de China y la defensa del puerto. Conocido popularmente como \"Zócalo\", hoy es un símbolo de resistencia y el corazón social y cultural del Acapulco tradicional."
  },
  {
    name: "Catedral de Nuestra Señora de la Soledad",
    direccion: "Independencia 1 esquina Quebrada, frente al Zócalo",
    horario: "Lunes a domingo de 07:00 a 20:00 horas",
    acceso: "Acceso libre",
    descripcion: "Diseñada en los años 40 por Federico Mariscal, destaca por su estilo ecléctico con influencias neocoloniales, moriscas y bizantinas, reconocible por sus distintivas cúpulas azules, que se integra abiertamente al entorno del Zócalo sin muros perimetrales. Además, refleja la historia de Acapulco como la antigua \"Ciudad de los Reyes\"."
  },
  {
    name: "Murales de Sofía Bassi",
    direccion: "Roberto Posada sin número, auditorio del Antiguo Ayuntamiento del Centro",
    horario: "Lunes a viernes de 09:00 a 17:00 horas",
    acceso: "Acceso gratuito",
    descripcion: "Esta obra maestra del surrealismo mexicano es un testimonio de libertad intelectual, ya que fue pintada por la artista Sofía Bassi en 1969 mientras se encontraba en prisión. Contó con la colaboración de grandes maestros como Alberto Gironella, José Luis Cuevas, Rafael Coronel y Francisco Corzas, quienes se unieron a Bassi para crear una pieza que hoy es patrimonio cultural de Guerrero."
  },
  {
    name: "Hotel Misión",
    direccion: "Calle Profesor José Felipe Valle 12, a una cuadra del Zócalo",
    horario: "",
    acceso: "Acceso sujeto a la administración del sitio",
    descripcion: "Este hotel marca el inicio de una nueva era para el puerto: el momento exacto en que Acapulco dejó de ser solo un puerto comercial para convertirse en un destino turístico pensado para recibir visitantes. Fundado en 1930 por Alfonso Sayago, el hotel no se construyó desde cero, sino que se adaptó sobre una edificación tradicional con muros de adobe y techos de teja, conservando la esencia de la arquitectura local y transformándola en el primer modelo de turismo organizado de la ciudad."
  },
  {
    name: "Monumento al Galeón de Manila",
    direccion: "Plaza de la Quebrada, accesible a pie desde el Zócalo",
    horario: "",
    acceso: "Acceso libre",
    descripcion: "Inaugurado en 1936, este conjunto de concreto rinde homenaje a los 250 años de la ruta marítima que conectó a Acapulco con Filipinas y China. Es un monumento que celebra el intercambio de especias, sedas y porcelanas, pero también de personas y tradiciones que nos trajeron el arroz, el cocotero y la herencia de las \"Nao de China\" que hoy es parte vital de nuestra cultura."
  },
  {
    name: "Hotel El Mirador",
    direccion: "Zona de acantilados de La Quebrada, junto al monumento al Galeón de Manila",
    horario: "",
    acceso: "Acceso sujeto a la administración del sitio",
    descripcion: "Construido sobre los acantilados de La Quebrada, destaca por su arquitectura escalonada por convertirse en un exclusivo refugio del jet-set internacional durante las décadas de los 40 y 50. Hoy es un símbolo de la época dorada de Acapulco, reconocido por sus vistas al mar, su histórica alberca y su funicular sobre los acantilados."
  },
  {
    name: "La Quebrada",
    direccion: "Avenida Adolfo López Mateos sin número, Barrio 3 Pocitos",
    horario: "Funciones habituales a las 13:00, 19:30, 20:30 y 21:30 horas",
    acceso: "Con costo",
    descripcion: "Aunque parece una formación natural, es un corte artificial realizado en el siglo XVIII para refrescar el centro de Acapulco.\n\nDesde 1934, sus clavadistas la convirtieron en un símbolo cultural de Guerrero, realizando impresionantes saltos de 35 metros sincronizados con el oleaje."
  }
];

export const SITIOS_INFO_EN = [
  {
    name: "The Malecon",
    direccion: "Pier - Malecon Corridor, across from the Zocalo and Tlacopanocha Beach",
    horario: "Pedestrian space open to the public all day",
    acceso: "Free access",
    descripcion: "This corridor was the key point for the arrival and movement of goods from the Manila Galleon, in addition to functioning as a strategic surveillance area for the port. Its open design towards the sea, adapted to the climate, allowed the development of commercial and social activities. Today it retains its traditional essence, offering views of the Maritime Terminal, local fishermen's activities, and a pleasant pedestrian walk by the sea."
  },
  {
    name: "Marinabus",
    direccion: "Zocalo/Fort Station, across from the Maritime Terminal. Puerto Marques Station",
    horario: "Check schedules at the ticket office or on their social media",
    acceso: "Paid access",
    descripcion: "This maritime transport service offers a practical and scenic connection between the historic center and Puerto Marques. During the journey, you can enjoy the contrast between the traditional life of the fishermen, the beaches, and the modern port, in a comfortable and accessible experience to discover Acapulco from the sea."
  },
  {
    name: "Garden of the Port",
    direccion: "Costera Miguel Aleman Avenue, next to the Malecon and Maritime Terminal",
    horario: "From 07:00 to 22:00 hours",
    acceso: "Free access",
    descripcion: "This oceanfront viewpoint is an ideal place to relax and enjoy the sea breeze, the sound of the waves, and one of the best panoramic views of the bay. Besides being a perfect spot to rest and walk at sunset, it is part of Acapulco's history, as some of the first founding families settled in this area. Its open design towards the ocean has made it a symbol of tranquility and connection with the sea."
  },
  {
    name: "Fort of San Diego",
    direccion: "Hornitos Street, across from the Maritime Terminal",
    horario: "Tuesday to Sunday from 09:00 to 18:00 hours",
    acceso: "Free for adults. Free access on Sundays. Free access for students, teachers, and seniors with INAPAM credential, children under 13, and people with disabilities",
    descripcion: "This majestic pentagonal fortification is not just a monument, but the most important fortress of the Pacific Ocean. Its star-shaped design protected the flow of riches like silk and porcelain that connected Asia with Europe through New Spain. Recognized by UNESCO as a Site of Memory of the Routes of Enslaved People, it is the most important jewel of military engineering in the Pacific Ocean."
  },
  {
    name: "Museum of the Eight Regions",
    direccion: "Hornitos Street, next to the Fort of San Diego",
    horario: "Tuesday to Sunday from 10:00 to 15:00 hours",
    acceso: "Free access",
    descripcion: '(Seven Regions Cultural Complex) This museum brings together the cultural richness and identity of the eight regions of Guerrero in a single space in Acapulco. The mural "Allegory: The Divine Dance of the South" by Hafid Alvarez Camargo stands out, a work that celebrates the traditions, dances, and community expressions of the state. During your visit, you can admire the mural and enjoy samples of Guerrero art.'
  },
  {
    name: "Museum of the Mask",
    direccion: "Hornitos Street, inside the Seven Regions Complex",
    horario: "Tuesday to Sunday from 10:00 to 17:00 hours",
    acceso: "Free access",
    descripcion: "Inaugurated in 2018, this museum guards a thousand ritual and decorative pieces representing the duality of life and death. The venue places special emphasis on Guerrero's identity and African heritage."
  },
  {
    name: "Naval Historical Museum of Acapulco",
    direccion: "Hornitos Street, Nave 3 of the Seven Regions Cultural Corridor",
    horario: "Tuesday to Saturday from 10:00 to 17:00 hours",
    acceso: "Paid access, free for children",
    descripcion: "This venue explains the importance of Acapulco as a key point of transpacific trade and the history of the Manila Galleon routes. Through thematic rooms and naval replica workshops, visitors discover over 450 years of maritime exploration, navigation, and shipbuilding."
  },
  {
    name: "Oviedo Building",
    direccion: "207 Costera Miguel Aleman Avenue, next to the Zocalo",
    horario: "",
    acceso: "Access subject to site administration",
    descripcion: "Built between 1945 and 1948, this building in the Zocalo was a pioneer in Acapulco by integrating commerce, offices, and a hotel in the same space. Its neocolonial style and advanced concrete and steel structure made it a symbol of the port's tourist modernization and a work resilient to the passage of time, earthquakes, and hurricanes."
  },
  {
    name: "Juan Alvarez Square / Zocalo",
    direccion: "1 Independencia corner Quebrada, facing the Zocalo",
    horario: "Monday to Sunday from 07:00 to 20:00 hours",
    acceso: "Free access",
    descripcion: 'The historic center of Acapulco stands out for its unique colonial design as a square open to the sea, created to facilitate the trade of the Nao of China and the defense of the port. Popularly known as the "Zocalo", today it is a symbol of resistance and the social and cultural heart of traditional Acapulco.'
  },
  {
    name: "Cathedral of Our Lady of Solitude",
    direccion: "1 Independencia corner Quebrada, facing the Zocalo",
    horario: "Monday to Sunday from 07:00 to 20:00 hours",
    acceso: "Free access",
    descripcion: 'Designed in the 1940s by Federico Mariscal, it stands out for its eclectic style with neocolonial, Moorish, and Byzantine influences, recognizable by its distinctive blue domes, integrating openly into the Zocalo environment without perimeter walls. Additionally, it reflects Acapulco\'s history as the ancient "City of Kings".'
  },
  {
    name: "Murals of Sofia Bassi",
    direccion: "Roberto Posada Street, auditorium of the Old Downtown City Hall",
    horario: "Monday to Friday from 09:00 to 17:00 hours",
    acceso: "Free access",
    descripcion: "This masterpiece of Mexican surrealism is a testimony to intellectual freedom, as it was painted by artist Sofia Bassi in 1969 while she was in prison. It featured the collaboration of great masters like Alberto Gironella, Jose Luis Cuevas, Rafael Coronel, and Francisco Corzas, who joined Bassi to create a piece that is today Guerrero's cultural heritage."
  },
  {
    name: "Hotel Mision",
    direccion: "12 Professor Jose Felipe Valle Street, one block from the Zocalo",
    horario: "",
    acceso: "Access subject to site administration",
    descripcion: "This hotel marks the beginning of a new era for the port: the exact moment when Acapulco ceased to be just a commercial port to become a tourist destination designed to welcome visitors. Founded in 1930 by Alfonso Sayago, the hotel was not built from scratch, but was adapted over a traditional building with adobe walls and tile roofs, preserving the essence of local architecture and transforming it into the city's first organized tourism model."
  },
  {
    name: "Manila Galleon Monument",
    direccion: "Plaza de la Quebrada, accessible on foot from the Zocalo",
    horario: "",
    acceso: "Free access",
    descripcion: 'Inaugurated in 1936, this concrete ensemble pays homage to the 250 years of the maritime route that connected Acapulco with the Philippines and China. It is a monument that celebrates the exchange of spices, silks, and porcelains, but also of people and traditions that brought us rice, the coconut tree, and the heritage of the "Nao of China" which today is a vital part of our culture.'
  },
  {
    name: "Hotel El Mirador",
    direccion: "La Quebrada cliffs area, next to the Manila Galleon monument",
    horario: "",
    acceso: "Access subject to site administration",
    descripcion: "Built on the cliffs of La Quebrada, it stands out for its staggered architecture, becoming an exclusive refuge for the international jet-set during the 1940s and 50s. Today it is a symbol of Acapulco's golden era, renowned for its ocean views, historic pool, and funicular over the cliffs."
  },
  {
    name: "La Quebrada",
    direccion: "Adolfo Lopez Mateos Avenue, Barrio 3 Pocitos",
    horario: "Regular shows at 13:00, 19:30, 20:30, and 21:30 hours",
    acceso: "Paid access",
    descripcion: "Although it looks like a natural formation, it is an artificial cut made in the 18th century to cool down downtown Acapulco.\n\nSince 1934, its cliff divers have turned it into a cultural symbol of Guerrero, performing impressive 35-meter jumps synchronized with the waves."
  }
];
