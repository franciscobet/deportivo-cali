// Árbol de decisiones — Historia del Deportivo Cali (1912–2021)
// Incluye coreografías cinematográficas 3D (Mafia III) para todas las 20 decisiones y 7 finales.
const START_STATS = { dinero: 35, prestigio: 30, sospecha: 5, aficion: 55 };

const STAT_META = {
  dinero:    { label: 'DINERO',    color: 'linear-gradient(90deg,#b87d24,#e3a942)' },
  prestigio: { label: 'PRESTIGIO', color: 'linear-gradient(90deg,#c9c0b1,#ede6d8)' },
  sospecha:  { label: 'SOSPECHA',  color: 'linear-gradient(90deg,#9c1d1d,#df322d)' },
  aficion:   { label: 'AFICIÓN',   color: 'linear-gradient(90deg,#1a7842,#2eb866)' },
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
      {
        text: 'Prometer un club de socios, transparente y popular',
        fx: { aficion: 10, prestigio: 5 },
        next: 'y1965',
        cine: {
          tone: 'clean',
          stamp: 'ARCHIVO 1912 · ASAMBLEA DE SOCIOS',
          shots: [
            {
              anim: 'command',
              subtitle: 'Plaza de Cayzedo, 1912. La asamblea escucha la promesa frente a las palmas y el cabildo.',
              camFrom: [-16, 3.2, 16], camTo: [-8, 5.2, 18],
              targetFrom: [4, 4.5, 0], targetTo: [10, 6.0, -2],
              fovFrom: 50, fovTo: 42, dur: 8.5,
            },
            {
              anim: 'celebrate',
              stamp: 'ARCHIVO 1912 · PACTO POPULAR',
              subtitle: 'El Deportivo Cali nace con dueño colectivo y sangre popular.',
              camFrom: [-4, 10.5, 22], camTo: [8, 14.0, 26],
              targetFrom: [0, 3.0, 0], targetTo: [14, 9.5, -4],
              fovFrom: 44, fovTo: 38, dur: 5.3,
            },
          ],
        },
      },
      {
        text: 'Buscar grandes inversionistas para crecer rápido',
        fx: { dinero: 15, sospecha: 5 },
        next: 'y1965',
        cine: {
          tone: 'dark',
          stamp: 'ARCHIVO 1912 · CAPITAL PRIVADO',
          shots: [
            {
              anim: 'tense',
              subtitle: 'Detrás de las puertas coloniales corren los primeros cheques en silencio.',
              camFrom: [-20, 4.0, -8], camTo: [-12, 4.8, 6],
              targetFrom: [0, 3.5, 0], targetTo: [-10, 4.5, -6],
              fovFrom: 48, fovTo: 40, rollFrom: -2, rollTo: -4.5, dur: 5.6,
            },
            {
              anim: 'tense',
              stamp: 'ARCHIVO 1912 · SOSPECHA INICIAL',
              subtitle: 'El club crece rápido, pero las miradas en la plaza ya desconfían.',
              camFrom: [-8, 6.2, 14], camTo: [-3, 9.5, 20],
              targetFrom: [-14, 5.0, -10], targetTo: [0, 4.0, 0],
              fovFrom: 40, fovTo: 36, rollFrom: -4.5, rollTo: -2, dur: 5.7,
            },
          ],
        },
      },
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
      {
        text: 'Invertir en refuerzos y premios por el título',
        fx: { dinero: -12, prestigio: 16, aficion: 12 },
        set: ['estrella65'],
        next: 'y1978',
        cine: {
          tone: 'glory',
          stamp: 'DICIEMBRE 1965 · PRIMERA ESTRELLA',
          shots: [
            {
              anim: 'command',
              subtitle: 'Minuto noventa en el Pascual Guerrero. La tribuna contiene el aliento.',
              camFrom: [18, 2.6, 12], camTo: [8, 4.2, 16],
              targetFrom: [-14, 4.0, -2], targetTo: [0, 3.5, 0],
              fovFrom: 52, fovTo: 44, dur: 5.7,
            },
            {
              anim: 'celebrate',
              stamp: 'CAMPEÓN 1965 · SANTIAGO DE CALI',
              subtitle: '¡Estalla el estadio en verde y blanco! El Deportivo Cali grita campeón por primera vez.',
              camFrom: [4, 7.5, 18], camTo: [-8, 19.5, 28],
              targetFrom: [0, 4.0, 0], targetTo: [0, 7.5, -8],
              fovFrom: 46, fovTo: 38, dur: 7.1,
            },
          ],
        },
      },
      {
        text: 'Cuidar las finanzas y confiar en el plantel actual',
        fx: { dinero: 10, prestigio: 8, aficion: 4 },
        set: ['estrella65'],
        next: 'y1978',
        cine: {
          tone: 'clean',
          stamp: 'DICIEMBRE 1965 · DISCIPLINA FINANCIERA',
          shots: [
            {
              anim: 'command',
              subtitle: 'Con la nómina de casa y las cuentas en orden, el equipo aguanta la presión.',
              camFrom: [16, 4.2, 16], camTo: [22, 8.0, 12],
              targetFrom: [0, 2.5, 0], targetTo: [-10, 4.5, -2],
              fovFrom: 48, fovTo: 44, dur: 6.1,
            },
            {
              anim: 'celebrate',
              subtitle: 'El pitazo final consagra la primera estrella sin hipotecar el futuro del club.',
              camFrom: [22, 8.0, 12], camTo: [28, 13.5, 8],
              targetFrom: [-10, 4.5, -2], targetTo: [-18, 6.0, -4],
              fovFrom: 44, fovTo: 40, dur: 6.5,
            },
          ],
        },
      },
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
      {
        text: 'Rechazar el dinero y competir con las manos limpias',
        fx: { prestigio: 10, aficion: 8 },
        next: 'y1985',
        cine: {
          tone: 'glory',
          stamp: 'NOVIEMBRE 1978 · LA BOMBONERA',
          subtitle: 'El Cali salta al césped de Buenos Aires sin manchas. Aunque la Copa se escapa, toda Sudamérica respeta la camiseta verde.',
          camFrom: [-14, 2.6, 11], camTo: [-24, 17.5, 22],
          targetFrom: [16, 8.0, -2], targetTo: [22, 14.0, 0],
          fovFrom: 52, fovTo: 40, dur: 9.6,
        },
      },
      {
        text: 'Aceptar los premios extra para motivar al plantel',
        fx: { dinero: 20, sospecha: 18, prestigio: 6 },
        set: ['dinerosucio'],
        next: 'y1985',
        cine: {
          tone: 'dark',
          stamp: 'EXPEDIENTE 1978 · FONDOS SIN ORIGEN',
          subtitle: 'Los sobres circulan en silencio antes del pitazo inicial. El dinero compra coraje una noche, pero abre una grieta difícil de cerrar.',
          camFrom: [-8, 3.0, 14], camTo: [10, 5.5, 16],
          targetFrom: [18, 7.0, 0], targetTo: [-16, 10.0, -14],
          fovFrom: 48, fovTo: 35, dur: 10.4,
        },
      },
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
      {
        text: 'Aceptar el dinero del cartel',
        fx: { dinero: 40, prestigio: 10, sospecha: 28 },
        set: ['narco'],
        next: 'derbi',
        cine: {
          tone: 'dark',
          stamp: 'CALI 1985 · PACTO EN LA TORRE',
          subtitle: 'La firma cae sobre el papel bajo la lluvia roja de la Torre de Cali. Ahora el club tiene millones... y un socio que jamás olvida.',
          camFrom: [-14, 3.2, 18], camTo: [-28, 34.0, 32],
          targetFrom: [0, 12.0, -2], targetTo: [0, 44.0, -6],
          fovFrom: 54, fovTo: 38, dur: 9.3,
        },
      },
      {
        text: 'Rechazarlo: el Cali es de los socios',
        fx: { aficion: 12, prestigio: 6, dinero: -10 },
        set: ['limpio'],
        next: 'derbi',
        cine: {
          tone: 'clean',
          stamp: 'CALI 1985 · PUERTA CERRADA',
          subtitle: 'Cierras el maletín y sales a la avenida mojada. El presupuesto aprieta, pero la conciencia cruza el Río Cali intacta.',
          camFrom: [-10, 2.8, 16], camTo: [14, 8.5, 34],
          targetFrom: [0, 14.0, -2], targetTo: [-6, 16.0, -4],
          fovFrom: 52, fovTo: 42, dur: 9.6,
        },
      },
      {
        text: 'Rechazarlo y denunciarlo públicamente',
        fx: { aficion: 16, prestigio: 10, sospecha: -5 },
        set: ['limpio', 'denunciante'],
        next: 'derbi',
        cine: {
          tone: 'raid',
          stamp: 'CALI 1985 · DENUNCIA PÚBLICA',
          subtitle: 'Tus declaraciones sacuden los micrófonos de todo el Valle. Te ganas el corazón de la hinchada y enemigos que vigilan desde las sombras.',
          camFrom: [16, 5.5, 32], camTo: [-26, 22.0, 42],
          targetFrom: [0, 16.0, -4], targetTo: [0, 28.0, -4],
          fovFrom: 50, fovTo: 38, dur: 10.4,
        },
      },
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
      {
        text: 'Jugar limpio y confiar en el Pibe y la hinchada',
        fx: { prestigio: 10, aficion: 12 },
        next: 'y1995',
        cine: {
          tone: 'glory',
          stamp: 'CALI 1986 · CLÁSICO VALLECAUCANO',
          subtitle: 'El Pibe levanta la cabeza y filtra un pase imposible. El Pascual ruge: en la cancha manda el fútbol, no los sobornos.',
          camFrom: [14, 2.5, 10], camTo: [-16, 11.0, 18],
          targetFrom: [-12, 3.5, -2], targetTo: [-22, 6.0, 0],
          fovFrom: 54, fovTo: 40, dur: 9.3,
        },
      },
      {
        text: 'Pagarle al árbitro para asegurar el triunfo',
        fx: { dinero: -15, sospecha: 25, aficion: -6 },
        set: ['soborno'],
        next: 'y1995',
        cine: {
          tone: 'betrayal',
          stamp: 'EXPEDIENTE 1986 · SILBATO COMPRADO',
          subtitle: 'Un penal dudoso decide el clásico entre silbidos y murmullos. Ganaste los puntos, pero algo se pudrió en el césped.',
          camFrom: [18, 3.0, -8], camTo: [4, 7.0, 18],
          targetFrom: [-18, 2.5, 0], targetTo: [0, 4.5, 0],
          fovFrom: 48, fovTo: 36, dur: 9.0,
        },
      },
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
      {
        text: 'Entregar los libros contables y colaborar',
        fx: { sospecha: -30, dinero: -22, prestigio: 6 },
        set: ['testigo'],
        if: s => s.flags.narco || s.flags.dinerosucio,
        next: 'y1999',
        cine: {
          tone: 'raid',
          stamp: 'FISCALÍA 1995 · DECLARACIÓN BAJO RESERVA',
          subtitle: 'Entregas los libros bajo las sirenas del Palacio de Justicia. Duele en la caja, pero salva al club del abismo de la Lista Clinton.',
          camFrom: [-4, 2.6, 22], camTo: [-18, 12.0, 28],
          targetFrom: [0, 8.5, -8], targetTo: [0, 11.0, -10],
          fovFrom: 52, fovTo: 40, dur: 9.8,
        },
      },
      {
        text: 'Abrir las cuentas: no tenemos nada que esconder',
        fx: { prestigio: 12, aficion: 8 },
        if: s => !s.flags.narco && !s.flags.dinerosucio,
        next: 'y1999',
        cine: {
          tone: 'clean',
          stamp: 'FISCALÍA 1995 · AUDITORÍA LIMPIA',
          subtitle: 'Los auditores revisan cada folio bajo la lluvia y cierran el expediente sin cargos. El Deportivo Cali sale fortalecido.',
          camFrom: [0, 2.8, 24], camTo: [14, 14.0, 30],
          targetFrom: [0, 9.0, -10], targetTo: [0, 12.0, -8],
          fovFrom: 50, fovTo: 40, dur: 9.8,
        },
      },
      {
        text: 'Esconder documentos y negarlo todo',
        fx: { sospecha: 20, dinero: 10 },
        set: ['encubrimiento'],
        next: 'y1999',
        cine: {
          tone: 'dark',
          stamp: 'FISCALÍA 1995 · OBSTRUCCIÓN',
          subtitle: 'Las carpetas desaparecen en la madrugada mientras las patrullas iluminan las columnas. Ahora los fiscales te siguen de cerca.',
          camFrom: [14, 3.5, 18], camTo: [-16, 7.5, 22],
          targetFrom: [0, 6.0, -6], targetTo: [0, 10.0, -12],
          fovFrom: 50, fovTo: 36, dur: 9.9,
        },
      },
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
      {
        text: 'Apostar todo al plantel profesional',
        fx: { dinero: -14, prestigio: 14, aficion: 10 },
        next: 'y2008',
        cine: {
          tone: 'glory',
          stamp: 'JUNIO 1999 · PALESTRA ITÁLIA',
          subtitle: 'Bajo la lluvia de São Paulo, el Cali lleva la final hasta los penales con un corazón gigante. América vuelve a mirar hacia Cali.',
          camFrom: [16, 2.8, 12], camTo: [-14, 16.0, 24],
          targetFrom: [-14, 4.5, -2], targetTo: [0, 8.0, -6],
          fovFrom: 52, fovTo: 40, dur: 9.7,
        },
      },
      {
        text: 'Reservar fondos para el proyecto del estadio propio',
        fx: { dinero: 12, prestigio: 6, aficion: 4 },
        next: 'y2008',
        cine: {
          tone: 'clean',
          stamp: '1999 · PLANOS DE PALMASECA',
          subtitle: 'Mientras el estadio paulista se vacía bajo la llovizna, guardas los planos de un sueño inédito en Colombia: construir casa propia.',
          camFrom: [18, 5.0, 18], camTo: [-32, 34.0, 42],
          targetFrom: [0, 6.0, 0], targetTo: [0, 12.0, -4],
          fovFrom: 50, fovTo: 42, dur: 9.9,
        },
      },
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
      {
        text: 'Venderles el control para sanear las deudas',
        fx: { dinero: 35, aficion: -22, sospecha: 12 },
        set: ['vendido'],
        next: 'y2021',
        cine: {
          tone: 'betrayal',
          stamp: 'PALMASECA 2008 · CESIÓN DE CONTROL',
          subtitle: 'Las deudas desaparecen de un plumazo, pero las llaves del estadio cambian de manos. En las gradas empieza a enfriarse el canto.',
          camFrom: [16, 3.2, 12], camTo: [46, 32.0, 48],
          targetFrom: [-10, 6.0, -2], targetTo: [0, 14.0, 24],
          fovFrom: 50, fovTo: 38, dur: 9.7,
        },
      },
      {
        text: 'Mantener el club y el estadio en manos de los socios',
        fx: { aficion: 14, dinero: -10, prestigio: 6 },
        next: 'y2021',
        cine: {
          tone: 'glory',
          stamp: 'PALMASECA 2008 · CASA DE LOS SOCIOS',
          subtitle: 'El sol cae detrás de los Farallones iluminando el coloso verde. Costará sudor pagarlo, pero cada ladrillo pertenece a su gente.',
          camFrom: [18, 2.8, 10], camTo: [-8, 18.0, 26],
          targetFrom: [-22, 6.5, -4], targetTo: [0, 10.0, -18],
          fovFrom: 54, fovTo: 40, dur: 10.1,
        },
      },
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
      {
        text: 'Entregar la presidencia y retirarte con honor',
        fx: { aficion: 10 },
        next: 'END',
        cine: {
          tone: 'glory',
          stamp: 'DICIEMBRE 2021 · LA DÉCIMA ESTRELLA',
          subtitle: 'El marcador brilla en la noche vallecaucana: CALI 2 - 0 TOL. Dejas la silla presidencial entre aplausos y banderas verdes.',
          camFrom: [14, 2.6, 8], camTo: [-14, 15.0, 22],
          targetFrom: [-30, 8.0, 0], targetTo: [-46, 14.0, 0],
          fovFrom: 52, fovTo: 38, dur: 9.8,
        },
      },
      {
        text: 'Fundar una escuela de cantera para los barrios de Cali',
        fx: { prestigio: 10, aficion: 8, dinero: -6 },
        next: 'END',
        cine: {
          tone: 'clean',
          stamp: 'DICIEMBRE 2021 · SEMILLERO AZUCARERO',
          subtitle: 'El último decreto asegura el futuro: los niños de los barrios de Cali tendrán cancha, escuela y camiseta verde asegurada.',
          camFrom: [16, 3.0, 12], camTo: [4, 14.0, -12],
          targetFrom: [0, 3.0, 0], targetTo: [-24, 9.0, -8],
          fovFrom: 52, fovTo: 42, dur: 9.8,
        },
      },
      {
        text: 'Aferrarte al poder a cualquier precio',
        fx: { sospecha: 12, aficion: -15, dinero: 10 },
        next: 'END',
        cine: {
          tone: 'dark',
          stamp: 'DICIEMBRE 2021 · PRESIDENCIA VITALICIA',
          subtitle: 'La fiesta de la décima se celebra afuera, mientras tú aseguras votos a puerta cerrada en los palcos de cristal.',
          camFrom: [12, 4.0, 14], camTo: [24, 18.0, 36],
          targetFrom: [0, 12.0, 32], targetTo: [0, 18.0, 40],
          fovFrom: 50, fovTo: 36, dur: 8.6,
        },
      },
    ],
  },
};

function computeEnding(s) {
  const { dinero, prestigio, sospecha, aficion } = s.stats;
  const f = s.flags;
  if (sospecha >= 70) {
    return {
      place: 'carcel',
      kicker: 'Final · Prisión',
      title: 'Junto a la Lista Clinton',
      text: 'Tu nombre aparece en los mismos expedientes que los capos. Escuchas los partidos del Cali por radio desde Villahermosa.',
      cine: {
        tone: 'raid',
        stamp: 'SENTENCIA FINAL · VILLAHERMOSA',
        shots: [
          {
            anim: 'tense',
            subtitle: 'Sirenas rojas y azules sobre el patio mojado de Villahermosa.',
            camFrom: [8, 3.0, 16], camTo: [4, 4.5, 11],
            targetFrom: [-6, 4.5, -4], targetTo: [0, 3.0, 0],
            fovFrom: 52, fovTo: 42, rollFrom: -3, rollTo: -6, dur: 1.9,
          },
          {
            anim: 'defeat',
            stamp: 'EXPEDIENTE JUDICIAL · LISTA CLINTON',
            subtitle: 'Tu nombre figura junto al de los capos en la carpeta federal.',
            camFrom: [-10, 4.2, 8], camTo: [-16, 8.5, 18],
            targetFrom: [0, 3.0, 0], targetTo: [-4, 5.5, -4],
            fovFrom: 42, fovTo: 38, rollFrom: -6, rollTo: -2, dur: 1.9,
          },
          {
            anim: 'defeat',
            stamp: 'SENTENCIA FINAL · VILLAHERMOSA',
            subtitle: 'Un siglo de fútbol termina tras los muros de concreto y el eco lejano de una radio.',
            camFrom: [-16, 12.0, 22], camTo: [-28, 24.0, 36],
            targetFrom: [0, 6.0, -2], targetTo: [0, 8.0, -4],
            fovFrom: 44, fovTo: 40, rollFrom: 0, rollTo: 0, dur: 2.0,
          },
        ],
      },
    };
  }
  if (f.testigo) {
    return {
      place: 'palmaseca',
      kicker: 'Final · Redención',
      title: 'El testigo verde',
      text: 'Confesaste y ayudaste a limpiar el fútbol del Valle. El Deportivo Cali quedó libre de la sombra del cartel.',
      cine: {
        tone: 'clean',
        stamp: 'CASO CERRADO · REDENCIÓN',
        shots: [
          {
            anim: 'command',
            subtitle: 'La verdad costó caro, pero hoy el expediente queda limpio ante el país.',
            camFrom: [18, 3.2, 12], camTo: [10, 4.8, 14],
            targetFrom: [-12, 5.0, -4], targetTo: [0, 3.5, 0],
            fovFrom: 52, fovTo: 42, dur: 1.8,
          },
          {
            anim: 'walk',
            subtitle: 'Vuelves a pisar el césped de Palmaseca sin escoltas ni sobres ocultos.',
            camFrom: [8, 4.5, 18], camTo: [24, 14.0, 26],
            targetFrom: [0, 3.5, 0], targetTo: [-6, 6.0, -6],
            fovFrom: 44, fovTo: 42, dur: 1.8,
          },
          {
            anim: 'celebrate',
            stamp: 'CASO CERRADO · PALMASECA LIMPIO',
            subtitle: 'Palmaseca respira aire limpio frente a los Farallones.',
            camFrom: [28, 18.0, 32], camTo: [56, 38.0, 56],
            targetFrom: [-4, 6.0, -8], targetTo: [0, 8.0, -14],
            fovFrom: 46, fovTo: 40, dur: 2.0,
          },
        ],
      },
    };
  }
  if (f.vendido && aficion < 40) {
    return {
      place: 'palmaseca',
      kicker: 'Final · Traición',
      title: 'El club ya no es de los socios',
      text: 'Los inversores sin rostro deciden todo. Hay plata, pero en las tribunas se canta contra tu gestión.',
      cine: {
        tone: 'betrayal',
        stamp: 'CASO CERRADO · PROPIEDAD PRIVADA',
        shots: [
          {
            anim: 'defeat',
            subtitle: 'Las cuentas cuadran en los escritorios de vidrio, lejos de la cancha.',
            camFrom: [-18, 8.0, 20], camTo: [-8, 5.2, 14],
            targetFrom: [0, 14.0, 34], targetTo: [0, 4.0, 0],
            fovFrom: 48, fovTo: 40, rollFrom: 2, rollTo: 4.5, dur: 1.9,
          },
          {
            anim: 'defeat',
            subtitle: 'En las tribunas resuena el rechazo de los socios desplazados.',
            camFrom: [6, 6.0, 18], camTo: [22, 18.0, 30],
            targetFrom: [0, 4.0, 0], targetTo: [0, 10.0, 16],
            fovFrom: 42, fovTo: 38, rollFrom: 4.5, rollTo: 2, dur: 1.8,
          },
          {
            anim: 'defeat',
            stamp: 'CASO CERRADO · ALMA PERDIDA',
            subtitle: 'Hay plata en la caja, pero el alma popular abandonó las graderías.',
            camFrom: [24, 22.0, 36], camTo: [46, 36.0, 54],
            targetFrom: [0, 10.0, 12], targetTo: [0, 8.0, 6],
            fovFrom: 42, fovTo: 38, rollFrom: 0, rollTo: 0, dur: 1.9,
          },
        ],
      },
    };
  }
  if (f.narco && dinero >= 65) {
    return {
      place: 'torre',
      kicker: 'Final · Oscuro',
      title: 'Plata verde, conciencia roja',
      text: 'Igualaste al rival con la misma plata que lo hundió. Tienes trofeos y escoltas, pero no paz.',
      cine: {
        tone: 'dark',
        stamp: 'CASO CERRADO · LA TORRE NO OLVIDA',
        shots: [
          {
            anim: 'tense',
            subtitle: 'Lluvia negra sobre la Torre de Cali. El teléfono no deja de sonar.',
            camFrom: [24, 46.0, 38], camTo: [12, 26.0, 26],
            targetFrom: [0, 34.0, -6], targetTo: [0, 18.0, -2],
            fovFrom: 48, fovTo: 40, rollFrom: -3, rollTo: -5.5, dur: 1.9,
          },
          {
            anim: 'tense',
            subtitle: 'Igualaste al rival con la misma plata que lo hundió.',
            camFrom: [-10, 6.0, 16], camTo: [-20, 10.0, 26],
            targetFrom: [0, 4.0, 0], targetTo: [0, 12.0, -4],
            fovFrom: 42, fovTo: 38, rollFrom: -5.5, rollTo: -2.5, dur: 1.9,
          },
          {
            anim: 'tense',
            stamp: 'CASO CERRADO · SIN PAZ',
            subtitle: 'Tienes trofeos y escoltas, pero nunca volverás a caminar tranquilo por Cali.',
            camFrom: [-22, 12.0, 30], camTo: [-36, 22.0, 54],
            targetFrom: [0, 14.0, -4], targetTo: [0, 22.0, -4],
            fovFrom: 42, fovTo: 36, rollFrom: -2, rollTo: 0, dur: 2.0,
          },
        ],
      },
    };
  }
  if (aficion < 25) {
    return {
      place: 'palmaseca',
      kicker: 'Final · Olvido',
      title: 'Palmaseca vacío',
      text: 'El estadio propio luce vacío. La hinchada te dio la espalda.',
      cine: {
        tone: 'betrayal',
        stamp: 'CASO CERRADO · SILENCIO EN LA TRIBUNA',
        shots: [
          {
            anim: 'defeat',
            subtitle: 'Los reflectores iluminan un césped solitario en medio de la noche.',
            camFrom: [0, 4.0, 14], camTo: [12, 8.0, 18],
            targetFrom: [-18, 6.0, -4], targetTo: [0, 4.0, 0],
            fovFrom: 50, fovTo: 42, rollFrom: 2, rollTo: 3.5, dur: 1.8,
          },
          {
            anim: 'defeat',
            subtitle: 'La hinchada te dio la espalda; solo responde el eco de las gradas vacías.',
            camFrom: [16, 12.0, 24], camTo: [48, 36.0, 48],
            targetFrom: [0, 5.0, 0], targetTo: [0, 6.0, 0],
            fovFrom: 44, fovTo: 40, rollFrom: 3.5, rollTo: 0, dur: 2.2,
          },
        ],
      },
    };
  }
  if (f.limpio && prestigio >= 55) {
    return {
      place: 'palmaseca',
      kicker: 'Final · Leyenda',
      title: 'El presidente de los socios',
      text: 'En la ciudad del cartel mantuviste al Cali limpio. Hoy tu foto cuelga en la sede y la hinchada dice tu nombre con orgullo.',
      cine: {
        tone: 'glory',
        stamp: 'CASO CERRADO · LEYENDA AZUCARERA',
        shots: [
          {
            anim: 'command',
            subtitle: 'En la ciudad del cartel mantuviste al Deportivo Cali con las manos limpias.',
            camFrom: [20, 3.0, 10], camTo: [10, 4.5, 14],
            targetFrom: [-28, 7.0, 0], targetTo: [0, 4.0, 0],
            fovFrom: 54, fovTo: 44, dur: 1.8,
          },
          {
            anim: 'celebrate',
            stamp: 'ORGULLO VERDIBLANCO',
            subtitle: 'Hoy tu foto cuelga en la sede y la hinchada corea tu nombre.',
            camFrom: [8, 6.0, 18], camTo: [26, 18.0, 32],
            targetFrom: [0, 4.0, 0], targetTo: [0, 8.0, -6],
            fovFrom: 46, fovTo: 42, dur: 1.9,
          },
          {
            anim: 'celebrate',
            stamp: 'CASO CERRADO · LEYENDA AZUCARERA',
            subtitle: 'Un siglo de gloria. Palmaseca entero ilumina la noche por el presidente de los socios.',
            camFrom: [30, 22.0, 36], camTo: [54, 42.0, 58],
            targetFrom: [0, 8.0, -6], targetTo: [0, 10.0, -10],
            fovFrom: 44, fovTo: 40, dur: 2.1,
          },
        ],
      },
    };
  }
  return {
    place: 'palmaseca',
    kicker: 'Final · Supervivencia',
    title: 'Corazón azucarero',
    text: 'Ni héroe ni villano. Atravesaste un siglo de fútbol, plata y pólvora, y el Deportivo Cali sigue en pie.',
    cine: {
      tone: 'clean',
      stamp: 'CASO CERRADO · UN SIGLO EN PIE',
      shots: [
        {
          anim: 'walk',
          subtitle: 'Ni héroe ni villano. Atravesaste un siglo de fútbol, plata y pólvora.',
          camFrom: [22, 6.0, 16], camTo: [14, 9.5, 22],
          targetFrom: [-14, 5.0, -2], targetTo: [0, 4.5, 0],
          fovFrom: 50, fovTo: 44, dur: 1.9,
        },
        {
          anim: 'command',
          subtitle: 'Entre luces y sombras, el escudo verde y blanco sigue en pie.',
          camFrom: [20, 14.0, 28], camTo: [58, 40.0, 56],
          targetFrom: [0, 5.0, -2], targetTo: [0, 8.0, -6],
          fovFrom: 46, fovTo: 40, dur: 2.2,
        },
      ],
    },
  };
}
