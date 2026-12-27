// Árbol de decisiones — Historia del Deportivo Cali (1912–2021)
const START_STATS = { dinero: 35, prestigio: 30, sospecha: 5, aficion: 55 };

const STAT_META = {
  dinero:    { label: '💰 Dinero',    color: 'linear-gradient(90deg,#f1c40f,#e67e22)' },
  prestigio: { label: '🏆 Prestigio', color: 'linear-gradient(90deg,#2ecc71,#1abc9c)' },
  sospecha:  { label: '🕵️ Sospecha',  color: 'linear-gradient(90deg,#e67e22,#e74c3c)' },
  aficion:   { label: '💚 Afición',   color: 'linear-gradient(90deg,#52be80,#27ae60)' },
};

const STORY = {
  start: {
    year: '1912', chapter: 'Prólogo · Los orígenes', place: 'cayzedo',
    title: 'Cali Football Club',
    text: [
      'Un grupo de jóvenes caleños funda el Cali Football Club. Décadas después, convertido en Asociación Deportivo Cali, el club pertenece a sus socios, no a un dueño.',
      'Eres elegido presidente por la Asamblea. La camiseta verde y blanca pesa más de lo que imaginabas.'
    ],
    choices: [
      { text: 'Prometer un club de socios, transparente y popular', fx: { aficion: 10, prestigio: 5 }, next: 'y1965' },
      { text: 'Buscar grandes inversionistas para crecer rápido', fx: { dinero: 15, sospecha: 5 }, next: 'y1965' },
    ],
  },

  y1965: {
    year: '1965', chapter: 'Capítulo I · La primera estrella', place: 'pascual',
    title: 'El grito de campeón',
    text: [
      'El Estadio Pascual Guerrero está a reventar. El Deportivo Cali pelea su primera estrella de liga tras años de espera.',
      'La junta directiva debate cómo afrontar el tramo final del torneo.'
    ],
    choices: [
      { text: 'Invertir en refuerzos y premios por el título', fx: { dinero: -12, prestigio: 16, aficion: 12 }, set: ['estrella65'], next: 'y1978' },
      { text: 'Cuidar las finanzas y confiar en el plantel actual', fx: { dinero: 10, prestigio: 8, aficion: 4 }, set: ['estrella65'], next: 'y1978' },
    ],
  },

  y1978: {
    year: '1978', chapter: 'Capítulo II · América del Sur', place: 'bombonera',
    title: 'Final de la Libertadores en La Bombonera',
    text: [
      'Con Carlos Salvador Bilardo en el banco, el Cali se convierte en el primer club colombiano en llegar a una final de Copa Libertadores. El partido decisivo es contra Boca Juniors en Buenos Aires.',
      'Antes de viajar, un empresario ofrece "premios extra" en efectivo sin explicar su origen.'
    ],
    choices: [
      { text: 'Rechazar el dinero y competir con las manos limpias', fx: { prestigio: 10, aficion: 8 }, next: 'y1985' },
      { text: 'Aceptar los premios extra para motivar al plantel', fx: { dinero: 20, sospecha: 18, prestigio: 6 }, set: ['dinerosucio'], next: 'y1985' },
    ],
  },

  y1985: {
    year: '1985', chapter: 'Capítulo III · La ciudad del cartel', place: 'torre',
    title: 'La oferta frente a la Torre de Cali',
    text: [
      'El América de Cali domina el país y llega a finales de Libertadores con financiación ligada al Cartel de Cali. En tu camerino brilla un joven de melena dorada: Carlos "El Pibe" Valderrama.',
      'En una oficina del centro, un intermediario del cartel deja un maletín sobre la mesa: "Podemos igualar la plata del América. Solo firme aquí."'
    ],
    choices: [
      { text: 'Aceptar el dinero del cartel', fx: { dinero: 40, prestigio: 10, sospecha: 28 }, set: ['narco'], next: 'derbi' },
      { text: 'Rechazarlo: el Cali es de los socios', fx: { aficion: 12, prestigio: 6, dinero: -10 }, set: ['limpio'], next: 'derbi' },
      { text: 'Rechazarlo y denunciarlo públicamente', fx: { aficion: 16, prestigio: 10, sospecha: -5 }, set: ['limpio', 'denunciante'], next: 'derbi' },
    ],
  },

  derbi: {
    year: '1986', chapter: 'Capítulo III · La ciudad del cartel', place: 'pascual',
    title: 'El Clásico Vallecaucano',
    text: [
      'Cali contra América en el Pascual Guerrero. La ciudad entera está partida en verde y rojo.',
      'Un intermediario te avisa que el árbitro está "disponible" si quieres asegurar el clásico.'
    ],
    choices: [
      { text: 'Jugar limpio y confiar en el Pibe y la hinchada', fx: { prestigio: 10, aficion: 12 }, next: 'y1995' },
      { text: 'Pagarle al árbitro para asegurar el triunfo', fx: { dinero: -15, sospecha: 25, aficion: -6 }, set: ['soborno'], next: 'y1995' },
    ],
  },

  y1995: {
    year: '1995', chapter: 'Capítulo IV · La caída del cartel', place: 'fiscalia',
    title: 'La Lista Clinton',
    text: [
      'Capturan a los jefes del Cartel de Cali y Estados Unidos incluye al América en la Lista Clinton. La fiscalía revisa ahora las cuentas de todos los clubes del Valle.',
      'Los investigadores llegan a tu puerta.'
    ],
    choices: [
      { text: 'Entregar los libros contables y colaborar', fx: { sospecha: -30, dinero: -22, prestigio: 6 }, set: ['testigo'], if: s => s.flags.narco || s.flags.dinerosucio, next: 'y1999' },
      { text: 'Abrir las cuentas: no tenemos nada que esconder', fx: { prestigio: 12, aficion: 8 }, if: s => !s.flags.narco && !s.flags.dinerosucio, next: 'y1999' },
      { text: 'Esconder documentos y negarlo todo', fx: { sospecha: 20, dinero: 10 }, set: ['encubrimiento'], next: 'y1999' },
    ],
  },

  y1999: {
    year: '1999', chapter: 'Capítulo V · Renacer verde', place: 'saopaulo',
    title: 'Otra final continental en São Paulo',
    text: [
      'Tras ganar las estrellas de 1996 y 1998, el Cali regresa a una final de Copa Libertadores contra el Palmeiras en Brasil.',
      'El club se juega la gloria continental y el presupuesto de la próxima década.'
    ],
    choices: [
      { text: 'Apostar todo al plantel profesional', fx: { dinero: -14, prestigio: 14, aficion: 10 }, next: 'y2008' },
      { text: 'Reservar fondos para el proyecto del estadio propio', fx: { dinero: 12, prestigio: 6, aficion: 4 }, next: 'y2008' },
    ],
  },

  y2008: {
    year: '2008', chapter: 'Capítulo VI · Casa propia', place: 'palmaseca',
    title: 'El Estadio Deportivo Cali',
    text: [
      'Tras la estrella de 2005, el club levanta su propio estadio en Palmaseca, una rareza en Colombia. Es el orgullo azucarero, pero las deudas aprietan.',
      'Un grupo inversor sin rostro ofrece pagar todo a cambio de quedarse con el control del club.'
    ],
    choices: [
      { text: 'Venderles el control para sanear las deudas', fx: { dinero: 35, aficion: -22, sospecha: 12 }, set: ['vendido'], next: 'y2021' },
      { text: 'Mantener el club y el estadio en manos de los socios', fx: { aficion: 14, dinero: -10, prestigio: 6 }, next: 'y2021' },
    ],
  },

  y2021: {
    year: '2021', chapter: 'Epílogo · La décima', place: 'palmaseca',
    title: 'La décima estrella',
    text: [
      'Tras el título de 2015, en diciembre de 2021 el Cali celebra su décima estrella.',
      'Desde la tribuna de Palmaseca miras los Farallones y un siglo de historia. Es hora de elegir tu legado.'
    ],
    choices: [
      { text: 'Entregar la presidencia y retirarte con honor', fx: { aficion: 10 }, next: 'END' },
      { text: 'Fundar una escuela de cantera para los barrios de Cali', fx: { prestigio: 10, aficion: 8, dinero: -6 }, next: 'END' },
      { text: 'Aferrarte al poder a cualquier precio', fx: { sospecha: 12, aficion: -15, dinero: 10 }, next: 'END' },
    ],
  },
};

function computeEnding(s) {
  const { dinero, prestigio, sospecha, aficion } = s.stats;
  const f = s.flags;
  if (sospecha >= 70) return { place: 'carcel', kicker: 'Final · Prisión', title: 'Junto a la Lista Clinton', text: 'Tu nombre aparece en los mismos expedientes que los capos. Escuchas los partidos del Cali por radio desde Villahermosa.' };
  if (f.testigo) return { place: 'palmaseca', kicker: 'Final · Redención', title: 'El testigo verde', text: 'Confesaste y ayudaste a limpiar el fútbol del Valle. El Deportivo Cali quedó libre de la sombra del cartel.' };
  if (f.vendido && aficion < 40) return { place: 'palmaseca', kicker: 'Final · Traición', title: 'El club ya no es de los socios', text: 'Los inversores sin rostro deciden todo. Hay plata, pero en las tribunas se canta contra tu gestión.' };
  if (f.narco && dinero >= 65) return { place: 'torre', kicker: 'Final · Oscuro', title: 'Plata verde, conciencia roja', text: 'Igualaste al rival con la misma plata que lo hundió. Tienes trofeos y escoltas, pero no paz.' };
  if (aficion < 25) return { place: 'palmaseca', kicker: 'Final · Olvido', title: 'Palmaseca vacío', text: 'El estadio propio luce vacío. La hinchada te dio la espalda.' };
  if (f.limpio && prestigio >= 55) return { place: 'palmaseca', kicker: 'Final · Leyenda', title: 'El presidente de los socios', text: 'En la ciudad del cartel mantuviste al Cali limpio. Hoy tu foto cuelga en la sede y la hinchada dice tu nombre con orgullo.' };
  return { place: 'palmaseca', kicker: 'Final · Supervivencia', title: 'Corazón azucarero', text: 'Ni héroe ni villano. Atravesaste un siglo de fútbol, plata y pólvora, y el Deportivo Cali sigue en pie.' };
}
