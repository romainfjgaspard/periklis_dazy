/*
 * Every text of the site, in the five languages Periklis speaks. The layout code in app.js only
 * renders what is here, so the CV is updated by editing this file alone.
 *
 * A translatable text is an object with one key per language code of `languages` below
 * ({ en, fr, el, es, de }); a plain string is the same in every language (names, places that do
 * not change, dates). app.js warns in the console about any translation that is missing.
 *
 * A contact field left at null renders as a visible placeholder, so that a missing detail is
 * noticed before the site is published. Reference phone numbers are deliberately absent: the
 * page is public, and the references give their numbers on request.
 *
 * Block types, for the "main" and "aside" columns of a profile, and for its optional "wide" list,
 * whose blocks run across both columns under them:
 *   log         rows of { when, title, org, href, orgInTitle, place, detail, points, duration }, all
 *               optional but title; href makes the org a link to its page, and orgInTitle sets the
 *               org after the title, on its line, rather than on a line of its own
 *   list        items: texts
 *   text        text: one paragraph
 *   note        text: one paragraph set apart, for what is available on request
 *   links       items of { label, detail, href }: external pages to listen to or watch; a work found
 *               on several platforms takes { label, links: [{ name, href }] } instead, one row for all
 *   references  people: names; note: how to reach them
 *   reviews     intro; items of { originalLanguage, quote, source }; links. A quote is shown as
 *               written in its original language, and labelled as a translation in any other.
 *   logbook     the passages of js/logbook.js on a map, then as a table folded under it, newest
 *               first; the block holds the words around them: intro, map, column names, and the
 *               roles, purposes and their groups, rigs and sea states.
 *
 * A count of the logbook is { logbook, where, per, roundTo }: the total of the logbook column
 * `logbook` over the passages whose fields match every field of `where` (all passages without it),
 * divided by `per`, then rounded to the nearest `roundTo`, or else down to a whole number. A
 * figure's value is a text or such a count; a log row's duration is a text or such a count with
 * `unit`, the { one, other } forms of its unit holding {count}.
 *
 * Flags of the hoists use the Latin letters of the International Code of Signals, so the Greek
 * version spells the English words.
 */

// Weeks skippering charters, from the days of the logbook: a figure, and the duration of its log row.
const skipperCharterWeeks = { logbook: "days", where: { role: "skipper", purpose: "charter" }, per: 7 };

// The pages of the companies that rows of more than one profile or block name.
const circusILoveYouPage = {
  en: "https://circusiloveyou.com/en/",
  fr: "https://circusiloveyou.com/fr/",
  el: "https://circusiloveyou.com/en/",
  es: "https://circusiloveyou.com/en/",
  de: "https://circusiloveyou.com/en/",
};
const seaclownPage = "https://seaclowncircus.wordpress.com/";

window.CV_DATA = {
  languages: [
    { code: "en", label: "EN", name: "English", flag: "gb" },
    { code: "fr", label: "FR", name: "Français", flag: "fr" },
    { code: "el", label: "ΕΛ", name: "Ελληνικά", flag: "gr" },
    { code: "es", label: "ES", name: "Español", flag: "es" },
    { code: "de", label: "DE", name: "Deutsch", flag: "de" },
  ],

  ui: {
    languageGroup: { en: "Language", fr: "Langue", el: "Γλώσσα", es: "Idioma", de: "Sprache" },
    profilesNav: { en: "Profiles", fr: "Profils", el: "Προφίλ", es: "Perfiles", de: "Profile" },
    saveAsPdf: { en: "Save as PDF", fr: "Enregistrer en PDF", el: "Αποθήκευση PDF", es: "Guardar en PDF", de: "Als PDF speichern" },
    saveAsPdfShort: "PDF",
    saveAsPdfHint: {
      en: "Opens the print dialog: choose Save as PDF",
      fr: "Ouvre la fenêtre d’impression : choisir Enregistrer au format PDF",
      el: "Ανοίγει το παράθυρο εκτύπωσης: επιλέξτε Αποθήκευση ως PDF",
      es: "Abre el cuadro de impresión: elige Guardar como PDF",
      de: "Öffnet den Druckdialog: „Als PDF speichern“ wählen",
    },
    email: { en: "Email", fr: "E-mail", el: "Email", es: "Correo", de: "E-Mail" },
    phone: { en: "Phone", fr: "Téléphone", el: "Τηλέφωνο", es: "Teléfono", de: "Telefon" },
    location: { en: "Based in", fr: "Basé en", el: "Έδρα", es: "Ubicación", de: "Standort" },
    languages: { en: "Languages", fr: "Langues", el: "Γλώσσες", es: "Idiomas", de: "Sprachen" },
    notProvided: { en: "Not provided yet", fr: "Pas encore renseigné", el: "Δεν έχει συμπληρωθεί", es: "Aún sin indicar", de: "Noch nicht angegeben" },
    lookingFor: { en: "Looking for", fr: "Recherche", el: "Αναζητώ", es: "Busco", de: "Suche" },
    colon: { en: ": ", fr: " : ", el: ": ", es: ": ", de: ": " },
    translatedFrom: {
      en: "translated from {language}",
      fr: "traduit {language}",
      el: "μετάφραση από {language}",
      es: "traducido {language}",
      de: "aus dem {language} übersetzt",
    },
    // The language a quote was written in, worded to fit the translatedFrom sentence.
    sourceLanguages: {
      en: { en: "English", fr: "de l’anglais", el: "τα αγγλικά", es: "del inglés", de: "Englischen" },
      fr: { en: "French", fr: "du français", el: "τα γαλλικά", es: "del francés", de: "Französischen" },
      es: { en: "Spanish", fr: "de l’espagnol", el: "τα ισπανικά", es: "del español", de: "Spanischen" },
    },
    hoistLabel: {
      en: "{word} in International Code of Signals flags",
      fr: "{word} en pavillons du Code international des signaux",
      el: "{word} με σημαίες του Διεθνούς Κώδικα Σημάτων",
      es: "{word} en banderas del Código Internacional de Señales",
      de: "{word} in Flaggen des Internationalen Signalbuchs",
    },
    detailsLabel: {
      en: "{profile}: more details",
      fr: "{profile} : détails",
      el: "{profile}: λεπτομέρειες",
      es: "{profile}: más detalles",
      de: "{profile}: weitere Details",
    },
    documentTitle: {
      en: "{name} – {profile} CV",
      fr: "{name} – CV {profile}",
      el: "{name} – Βιογραφικό, {profile}",
      es: "{name} – CV {profile}",
      de: "{name} – Lebenslauf {profile}",
    },
  },

  person: {
    name: "Periklis DAZY",
    tagline: {
      en: "Skipper by trade, musician at heart, engineer by training.",
      fr: "Skipper de métier, musicien de cœur, ingénieur de formation.",
      el: "Σκίπερ στο επάγγελμα, μουσικός στην ψυχή, μηχανικός στις σπουδές.",
      es: "Patrón de profesión, músico de corazón, ingeniero de formación.",
      de: "Skipper von Beruf, Musiker aus Leidenschaft, Ingenieur von Haus aus.",
    },
    contact: {
      email: "periklisdazy@gmail.com",
      // International format, with no-break spaces so the number never wraps.
      phone: "+33 6 58 86 29 32",
      location: { en: "France", fr: "France", el: "Γαλλία", es: "Francia", de: "Frankreich" },
    },
    languages: [
      {
        level: { en: "Native", fr: "Langues maternelles", el: "Μητρικές", es: "Lenguas maternas", de: "Muttersprachen" },
        names: { en: "French, Greek", fr: "français, grec", el: "γαλλικά, ελληνικά", es: "francés, griego", de: "Französisch, Griechisch" },
      },
      {
        level: { en: "Fluent", fr: "Courant", el: "Άριστα", es: "Fluido", de: "Fließend" },
        names: { en: "English, Spanish", fr: "anglais, espagnol", el: "αγγλικά, ισπανικά", es: "inglés, español", de: "Englisch, Spanisch" },
      },
      {
        level: { en: "Intermediate", fr: "Intermédiaire", el: "Καλά", es: "Intermedio", de: "Gute Kenntnisse" },
        names: { en: "German", fr: "allemand", el: "γερμανικά", es: "alemán", de: "Deutsch" },
      },
    ],
    // Shown under the tagline, since it holds for every profile.
    approach: {
      title: { en: "How I work", fr: "Ma façon de travailler", el: "Πώς δουλεύω", es: "Cómo trabajo", de: "Wie ich arbeite" },
      text: {
        en: "strong interpersonal skills, problem solving, quick learning and adapting, customer oriented.",
        fr: "excellent relationnel, résolution de problèmes, apprentissage et adaptation rapides, sens du client.",
        el: "ισχυρές διαπροσωπικές δεξιότητες, επίλυση προβλημάτων, γρήγορη μάθηση και προσαρμογή, προσανατολισμός στον πελάτη.",
        es: "grandes dotes de relación, resolución de problemas, aprendizaje y adaptación rápidos, orientación al cliente.",
        de: "ausgeprägte soziale Kompetenz, Problemlösung, schnelles Lernen und Anpassen, Kundenorientierung.",
      },
    },
    // Shown in a band at the foot of every profile.
    offWatch: {
      title: { en: "Off watch", fr: "Hors quart", el: "Εκτός βάρδιας", es: "Fuera de guardia", de: "Freiwache" },
      text: {
        en: "Running, playing music, swimming, travelling, trekking, the great outdoors, cooking.",
        fr: "Course à pied, musique, natation, voyages, randonnée, grand air, cuisine.",
        el: "Τρέξιμο, μουσική, κολύμπι, ταξίδια, πεζοπορία, φύση, μαγειρική.",
        es: "Correr, música, natación, viajes, senderismo, naturaleza, cocina.",
        de: "Laufen, Musizieren, Schwimmen, Reisen, Trekking, Natur, Kochen.",
      },
      links: [
        {
          label: { en: "10 km road race in 42′40″", fr: "10 km sur route en 42′40″", el: "10 χλμ. δρόμου σε 42′40″", es: "10 km en ruta en 42′40″", de: "10 km Straßenlauf in 42:40" },
          detail: {
            en: "French Athletics Federation results",
            fr: "Résultats, Fédération française d’athlétisme",
            el: "Αποτελέσματα, Γαλλική Ομοσπονδία Στίβου",
            es: "Resultados, Federación Francesa de Atletismo",
            de: "Ergebnisse, Französischer Leichtathletikverband",
          },
          href: "https://www.athle.fr/athletes/1511999/resultats",
        },
      ],
    },
  },

  profiles: [
    {
      id: "sailing",
      label: { en: "Sailing", fr: "Voile", el: "Ιστιοπλοΐα", es: "Navegación", de: "Segeln" },
      signal: { en: "SKIPPER", fr: "SKIPPER", el: "SKIPPER", es: "PATRON", de: "SKIPPER" },
      headline: { en: "Multilingual skipper", fr: "Skipper multilingue", el: "Πολύγλωσσος σκίπερ", es: "Patrón multilingüe", de: "Mehrsprachiger Skipper" },
      standfirst: {
        en: "RYA Cruising Instructor and Yachtmaster Ocean, commercially endorsed.",
        fr: "RYA Cruising Instructor et Yachtmaster Ocean, avec mention commerciale.",
        el: "RYA Cruising Instructor και Yachtmaster Ocean, με επαγγελματική επικύρωση.",
        es: "RYA Cruising Instructor y Yachtmaster Ocean, con habilitación comercial.",
        de: "RYA Cruising Instructor und Yachtmaster Ocean, mit gewerblicher Berechtigung.",
      },
      seeking: {
        en: "skipper positions: day, weekly and longer-term charters, and cultural or scientific projects.",
        fr: "des postes de skipper : charters à la journée, à la semaine ou plus longs, et projets culturels ou scientifiques.",
        el: "θέσεις σκίπερ: ημερήσιες, εβδομαδιαίες και μακροχρόνιες ναυλώσεις, καθώς και πολιτιστικά ή επιστημονικά προγράμματα.",
        es: "puestos de patrón: chárteres de un día, semanales o más largos, y proyectos culturales o científicos.",
        de: "Stellen als Skipper: Tages-, Wochen- und längere Charter sowie kulturelle oder wissenschaftliche Projekte.",
      },
      // Miles, days and charter weeks are counted in js/logbook.js, so they follow the logbook.
      figures: [
        {
          value: { logbook: "miles", roundTo: 100 },
          label: { en: "nautical miles sailed", fr: "milles nautiques parcourus", el: "ναυτικά μίλια", es: "millas náuticas navegadas", de: "Seemeilen gesegelt" },
        },
        {
          value: { logbook: "days" },
          label: { en: "days at sea", fr: "jours en mer", el: "ημέρες στη θάλασσα", es: "días en el mar", de: "Tage auf See" },
        },
        {
          value: "28–62 ft",
          label: { en: "yachts, mainly monohulls", fr: "bateaux, surtout des monocoques", el: "σκάφη, κυρίως μονόγαστρα", es: "barcos, sobre todo monocascos", de: "Yachten, meist Einrumpfboote" },
        },
        {
          value: skipperCharterWeeks,
          label: { en: "weeks skippering charters", fr: "semaines de charter comme skipper", el: "εβδομάδες ως σκίπερ σε ναυλώσεις", es: "semanas como patrón de chárter", de: "Wochen als Charterskipper" },
        },
      ],
      main: [
        {
          type: "log",
          title: { en: "The route so far", fr: "La route parcourue", el: "Η πορεία μέχρι σήμερα", es: "La ruta hasta hoy", de: "Die bisherige Route" },
          rows: [
            {
              when: { en: "Sept 2026", fr: "sept. 2026", el: "Σεπτ. 2026", es: "sept. 2026", de: "Sept. 2026" },
              title: { en: "First mate", fr: "Second", el: "Ύπαρχος", es: "Primer oficial", de: "Erster Maat" },
              detail: {
                en: "Passage from the Azores to Gibraltar",
                fr: "Convoyage des Açores à Gibraltar",
                el: "Διάπλους από τις Αζόρες στο Γιβραλτάρ",
                es: "Travesía de las Azores a Gibraltar",
                de: "Überführung von den Azoren nach Gibraltar",
              },
              duration: { en: "8 days", fr: "8 jours", el: "8 ημέρες", es: "8 días", de: "8 Tage" },
            },
            {
              when: "2023–2026",
              title: { en: "Skipper, weekly charters", fr: "Skipper, charters à la semaine", el: "Σκίπερ, εβδομαδιαίες ναυλώσεις", es: "Patrón, chárteres semanales", de: "Skipper, Wochencharter" },
              detail: {
                en: "Greece: Cyclades, Saronic Gulf and Ionian Sea",
                fr: "Grèce : Cyclades, golfe Saronique et mer Ionienne",
                el: "Ελλάδα: Κυκλάδες, Σαρωνικός και Ιόνιο",
                es: "Grecia: Cícladas, golfo Sarónico y mar Jónico",
                de: "Griechenland: Kykladen, Saronischer Golf und Ionisches Meer",
              },
              duration: {
                ...skipperCharterWeeks,
                unit: {
                  one: { en: "{count} week", fr: "{count} semaine", el: "{count} εβδομάδα", es: "{count} semana", de: "{count} Woche" },
                  other: { en: "{count} weeks", fr: "{count} semaines", el: "{count} εβδομάδες", es: "{count} semanas", de: "{count} Wochen" },
                },
              },
            },
            {
              when: "2020, 2022",
              title: { en: "Skipper", fr: "Skipper", el: "Σκίπερ", es: "Patrón", de: "Skipper" },
              org: "Seaclown Sailing Circus",
              href: seaclownPage,
              orgInTitle: true,
              detail: {
                en: "Greece: Ionian Sea in 2020, Sporades in 2022",
                fr: "Grèce : mer Ionienne en 2020, Sporades en 2022",
                el: "Ελλάδα: Ιόνιο το 2020, Σποράδες το 2022",
                es: "Grecia: mar Jónico en 2020, Espóradas en 2022",
                de: "Griechenland: Ionisches Meer 2020, Sporaden 2022",
              },
              duration: { en: "13 weeks", fr: "13 semaines", el: "13 εβδομάδες", es: "13 semanas", de: "13 Wochen" },
            },
            {
              when: "2018",
              title: { en: "Flotilla skipper", fr: "Skipper de flottille", el: "Σκίπερ φλοτίλας", es: "Patrón de flotilla", de: "Flottillenskipper" },
              org: "Seafarer",
              href: "https://seafarersailing.co.uk/flotillas/",
              orgInTitle: true,
              detail: { en: "Greece: Ionian Sea", fr: "Grèce : mer Ionienne", el: "Ελλάδα: Ιόνιο", es: "Grecia: mar Jónico", de: "Griechenland: Ionisches Meer" },
              duration: { en: "8 weeks", fr: "8 semaines", el: "8 εβδομάδες", es: "8 semanas", de: "8 Wochen" },
            },
            {
              when: "2016",
              title: { en: "Transatlantic crossing", fr: "Traversée de l’Atlantique", el: "Διάπλους του Ατλαντικού", es: "Travesía del Atlántico", de: "Atlantiküberquerung" },
              detail: {
                en: "Lisbon to Cancún, hitchhiking on six different boats",
                fr: "De Lisbonne à Cancún, en bateau-stop sur six bateaux différents",
                el: "Από τη Λισαβόνα στο Κανκούν, με ωτοστόπ σε έξι διαφορετικά σκάφη",
                es: "De Lisboa a Cancún, haciendo barco-stop en seis barcos distintos",
                de: "Von Lissabon nach Cancún, Hand gegen Koje auf sechs verschiedenen Booten",
              },
              duration: { en: "3 months", fr: "3 mois", el: "3 μήνες", es: "3 meses", de: "3 Monate" },
            },
          ],
        },
      ],
      aside: [
        {
          type: "list",
          title: { en: "Qualifications", fr: "Qualifications", el: "Πιστοποιήσεις", es: "Titulaciones", de: "Qualifikationen" },
          items: [
            "RYA Cruising Instructor",
            {
              en: "Yachtmaster Ocean, commercially endorsed",
              fr: "Yachtmaster Ocean, avec mention commerciale",
              el: "Yachtmaster Ocean, με επαγγελματική επικύρωση",
              es: "Yachtmaster Ocean, con habilitación comercial",
              de: "Yachtmaster Ocean, mit gewerblicher Berechtigung",
            },
            {
              en: "Diesel Engine Course",
              fr: "Diesel Engine Course (mécanique diesel)",
              el: "Diesel Engine Course (μηχανές ντίζελ)",
              es: "Diesel Engine Course (motores diésel)",
              de: "Diesel Engine Course (Dieselmotoren)",
            },
            {
              en: "STCW 2010 Basic Safety Training",
              fr: "STCW 2010, formation de base à la sécurité",
              el: "STCW 2010, βασική εκπαίδευση ασφαλείας",
              es: "STCW 2010, formación básica en seguridad",
              de: "STCW 2010, Sicherheitsgrundausbildung",
            },
            {
              en: "ENG1 seafarer medical certificate",
              fr: "ENG1, certificat médical de marin",
              el: "ENG1, ιατρικό πιστοποιητικό ναυτικού",
              es: "ENG1, certificado médico de marino",
              de: "ENG1, Seediensttauglichkeitszeugnis",
            },
            {
              en: "VHF Short Range Certificate",
              fr: "VHF Short Range Certificate (radio VHF)",
              el: "VHF Short Range Certificate (ασύρματος VHF)",
              es: "VHF Short Range Certificate (radio VHF)",
              de: "VHF Short Range Certificate (UKW-Funk)",
            },
            {
              en: "Power Boat Level 2",
              fr: "Power Boat Level 2 (bateau à moteur)",
              el: "Power Boat Level 2 (ταχύπλοα)",
              es: "Power Boat Level 2 (lancha a motor)",
              de: "Power Boat Level 2 (Motorboot)",
            },
            { en: "First Aid", fr: "Premiers secours", el: "Πρώτες βοήθειες", es: "Primeros auxilios", de: "Erste Hilfe" },
          ],
        },
        {
          type: "references",
          title: { en: "References", fr: "Références", el: "Συστάσεις", es: "Referencias", de: "Referenzen" },
          people: ["Nikolas Aravidis", "Raphaël Cavalieri"],
          note: {
            en: "Contact details on request.",
            fr: "Coordonnées sur demande.",
            el: "Στοιχεία επικοινωνίας κατόπιν αιτήματος.",
            es: "Datos de contacto bajo petición.",
            de: "Kontaktdaten auf Anfrage.",
          },
        },
      ],
      wide: [
        {
          // Each quote is copied verbatim, in the language its guest wrote it in, from the reviews
          // published on nomade-aventure.com, globesailor.es, skippair.com, kazaden.com and on the
          // Google Maps page of Escale Yachting, Syros (checked on 3 Dec 2026, where Google dates its
          // reviews "a year ago", that is between December 2024 and November 2025); the other
          // languages are translations, and the page says so. Square brackets mark an editor's change:
          // a misspelt name or word, the subject an excerpt leaves out, or […] for words left out.
          type: "reviews",
          title: {
            en: "What crews and clients say",
            fr: "Ce qu’en disent les équipiers et les clients",
            el: "Τι λένε τα πληρώματα και οι πελάτες",
            es: "Lo que dicen tripulantes y clientes",
            de: "Was Crews und Kunden sagen",
          },
          intro: {
            en: "Reviews by the crews and clients of the Cyclades cruises he skippered in 2024 and 2025, as published on the booking sites and on Google. Each source links to its page.",
            fr: "Avis des équipiers et des clients des croisières dans les Cyclades qu’il a menées comme skipper en 2024 et 2025, tels que publiés sur les sites de réservation et sur Google. Chaque source renvoie à sa page.",
            el: "Κριτικές πληρωμάτων και πελατών για τις κρουαζιέρες στις Κυκλάδες που κυβέρνησε το 2024 και το 2025, όπως δημοσιεύτηκαν στους ιστότοπους κρατήσεων και στο Google. Κάθε πηγή παραπέμπει στη σελίδα της.",
            es: "Opiniones de tripulantes y clientes sobre los cruceros por las Cícladas que patroneó en 2024 y 2025, tal como se publicaron en los sitios de reserva y en Google. Cada fuente enlaza con su página.",
            de: "Bewertungen von Crews und Kunden der Kykladen-Törns, die er 2024 und 2025 skipperte, wie sie auf den Buchungsseiten und bei Google veröffentlicht sind. Jede Quelle verlinkt auf ihre Seite.",
          },
          items: [
            {
              originalLanguage: "es",
              quote: {
                es: "Mención especial a nuestro skipper, [Periklis], que hizo del viaje un 10!",
                en: "Special mention to our skipper, Periklis, who made the trip a 10!",
                fr: "Mention spéciale à notre skipper, Periklis, qui a fait de ce voyage un 10 !",
                el: "Ιδιαίτερη μνεία στον σκίπερ μας, τον Περικλή, που έκανε το ταξίδι ένα 10!",
                de: "Ein besonderes Lob an unseren Skipper Periklis, der die Reise zu einer glatten 10 gemacht hat!",
              },
              source: {
                en: "Couple, May 2025, GlobeSailor, rated 5/5",
                fr: "En couple, mai 2025, GlobeSailor, noté 5/5",
                el: "Ζευγάρι, Μάιος 2025, GlobeSailor, βαθμολογία 5/5",
                es: "En pareja, mayo de 2025, GlobeSailor, valoración 5/5",
                de: "Paar, Mai 2025, GlobeSailor, bewertet mit 5/5",
              },
              href: {
                en: "https://www.globesailor.fr/croisiere-active-grece-monocoque-cp264.html?p=721",
                fr: "https://www.globesailor.fr/croisiere-active-grece-monocoque-cp264.html?p=721",
                el: "https://www.globesailor.fr/croisiere-active-grece-monocoque-cp264.html?p=721",
                es: "https://www.globesailor.es/crucero-activo-grecia-monocasco-cp264.html?p=721",
                de: "https://www.globesailor.fr/croisiere-active-grece-monocoque-cp264.html?p=721",
              },
            },
            {
              originalLanguage: "fr",
              quote: {
                fr: "Grâce à un tact humain rare, notre skipper était pleinement à l’écoute de nos besoins, et a su s’ajuster en toutes situations, pour ne jamais rien imposer.",
                en: "Thanks to a rare human touch, our skipper was fully attentive to our needs and adapted to every situation, never imposing anything.",
                el: "Χάρη σε ένα σπάνιο ανθρώπινο τακτ, ο σκίπερ μας ήταν πάντα προσεκτικός στις ανάγκες μας και προσαρμοζόταν σε κάθε κατάσταση, χωρίς να επιβάλλει ποτέ τίποτα.",
                es: "Gracias a un tacto humano poco común, nuestro patrón estuvo plenamente atento a nuestras necesidades y supo adaptarse a cada situación, sin imponer nunca nada.",
                de: "Mit seltenem menschlichem Feingefühl ging unser Skipper ganz auf unsere Bedürfnisse ein und passte sich jeder Situation an, ohne je etwas aufzuzwingen.",
              },
              source: {
                en: "Honeymoon couple, June 2025, Nomade Aventure",
                fr: "Voyage de noces, juin 2025, Nomade Aventure",
                el: "Ταξίδι του μέλιτος, Ιούνιος 2025, Nomade Aventure",
                es: "Viaje de novios, junio de 2025, Nomade Aventure",
                de: "Hochzeitsreise, Juni 2025, Nomade Aventure",
              },
              href: "https://www.nomade-aventure.com/avis-voyage/produit/croisiere-cyclades-grece/gre69",
            },
            {
              originalLanguage: "fr",
              quote: {
                fr: "Nous sommes bien tombés avec Periklis, combinant ses qualités de marin avec ses qualité[s] humaines, son empathie, ses capacités d’animation.",
                en: "We were lucky to have Periklis, who combines the qualities of a sailor with human ones: empathy and a gift for bringing a group to life.",
                el: "Σταθήκαμε τυχεροί με τον Περικλή, που συνδυάζει τις αρετές του ναυτικού με ανθρώπινες αρετές, ενσυναίσθηση και ικανότητα να εμψυχώνει την ομάδα.",
                es: "Tuvimos suerte con Periklis, que combina sus cualidades de marino con sus cualidades humanas, su empatía y su capacidad para animar al grupo.",
                de: "Wir hatten Glück mit Periklis, der seemännisches Können mit menschlichen Qualitäten verbindet: Empathie und ein Talent, die Gruppe mitzureißen.",
              },
              source: {
                en: "Cabin cruise in the Cyclades, May 2024, Skippair, rated 5/5",
                fr: "Croisière cabine dans les Cyclades, mai 2024, Skippair, noté 5/5",
                el: "Κρουαζιέρα με καμπίνα στις Κυκλάδες, Μάιος 2024, Skippair, βαθμολογία 5/5",
                es: "Crucero en camarote por las Cícladas, mayo de 2024, Skippair, valoración 5/5",
                de: "Kojencharter in den Kykladen, Mai 2024, Skippair, bewertet mit 5/5",
              },
              href: "https://skippair.com/fr/croisiere/offres/croisiere-cabine-en-voilier-de-santorin/",
            },
            {
              originalLanguage: "fr",
              quote: {
                fr: "[Periklis] est très professionnel, extrêmement sympathique et s’adapte parfaitement à son équipage qu’il ne manque pas de faire progresser […]",
                en: "Periklis is very professional, extremely friendly and adapts perfectly to his crew, whom he never fails to help progress […]",
                el: "Ο Περικλής είναι πολύ επαγγελματίας, εξαιρετικά συμπαθητικός και προσαρμόζεται τέλεια στο πλήρωμά του, που πάντα το βοηθά να προοδεύσει […]",
                es: "Periklis es muy profesional, extremadamente simpático y se adapta perfectamente a su tripulación, a la que nunca deja de hacer progresar […]",
                de: "Periklis ist sehr professionell, ausgesprochen sympathisch und stellt sich perfekt auf seine Crew ein, die er stets voranbringt […]",
              },
              source: {
                en: "Sailing week in the Small Cyclades, Google review of Escale Yachting, rated 5/5",
                fr: "Semaine de voile dans les Petites Cyclades, avis Google d’Escale Yachting, noté 5/5",
                el: "Εβδομάδα ιστιοπλοΐας στις Μικρές Κυκλάδες, κριτική Google για την Escale Yachting, βαθμολογία 5/5",
                es: "Semana de vela por las Pequeñas Cícladas, opinión en Google de Escale Yachting, valoración 5/5",
                de: "Segelwoche in den Kleinen Kykladen, Google-Bewertung von Escale Yachting, bewertet mit 5/5",
              },
              href: "https://share.google/Hj4109OfiFEKsPQCW",
            },
            {
              originalLanguage: "fr",
              quote: {
                fr: "[Notre skipper] était très sympathique et compétent et n’a pas hésité à rendre service (faire les courses par exemple).",
                en: "Our skipper was very friendly and competent, and never hesitated to help out (doing the shopping, for example).",
                el: "Ο σκίπερ μας ήταν πολύ συμπαθητικός και ικανός και δεν δίσταζε να εξυπηρετήσει (για παράδειγμα, να κάνει τα ψώνια).",
                es: "Nuestro patrón fue muy simpático y competente, y no dudó en echar una mano (hacer la compra, por ejemplo).",
                de: "Unser Skipper war sehr sympathisch und kompetent und half, wo er konnte (zum Beispiel beim Einkaufen).",
              },
              source: {
                en: "Cruise in the Small Cyclades, October 2024, Kazaden",
                fr: "Croisière dans les Petites Cyclades, octobre 2024, Kazaden",
                el: "Κρουαζιέρα στις Μικρές Κυκλάδες, Οκτώβριος 2024, Kazaden",
                es: "Crucero por las Pequeñas Cícladas, octubre de 2024, Kazaden",
                de: "Törn durch die Kleinen Kykladen, Oktober 2024, Kazaden",
              },
              href: "https://www.kazaden.com/sp-voile/ac-croisiere-cabine-dans-les-cyclades-voilier-43-1264",
            },
            {
              originalLanguage: "fr",
              quote: {
                fr: "Il faut dire qu’il a une connaissance impressionnante de l’archipel, et il pourra vous parler de la Grèce et de son histoire comme un natif.",
                en: "He has an impressive knowledge of the archipelago, and can talk to you about Greece and its history like a native.",
                el: "Έχει εντυπωσιακή γνώση του αρχιπελάγους και μπορεί να σας μιλήσει για την Ελλάδα και την ιστορία της σαν ντόπιος.",
                es: "Tiene un conocimiento impresionante del archipiélago y puede hablarte de Grecia y de su historia como un nativo.",
                de: "Er kennt den Archipel erstaunlich gut und erzählt von Griechenland und seiner Geschichte wie ein Einheimischer.",
              },
              source: {
                en: "Honeymoon couple, June 2025, Nomade Aventure",
                fr: "Voyage de noces, juin 2025, Nomade Aventure",
                el: "Ταξίδι του μέλιτος, Ιούνιος 2025, Nomade Aventure",
                es: "Viaje de novios, junio de 2025, Nomade Aventure",
                de: "Hochzeitsreise, Juni 2025, Nomade Aventure",
              },
              href: "https://www.nomade-aventure.com/avis-voyage/produit/croisiere-cyclades-grece/gre69",
            },
            {
              originalLanguage: "fr",
              quote: {
                fr: "Deux très belles semaines dans les Cyclades avec Periklis et Edgar comme skippers : de jolies navigations, […] nuits étoilées dans des criques sauvages. Je recommande !",
                en: "Two lovely weeks in the Cyclades with Periklis and Edgar as skippers: beautiful sailing, […] starry nights in wild coves. I recommend it!",
                el: "Δύο πολύ όμορφες εβδομάδες στις Κυκλάδες με σκίπερ τον Περικλή και τον Έντγκαρ: ωραίες πλεύσεις, […] έναστρες νύχτες σε άγριους όρμους. Το συστήνω!",
                es: "Dos semanas preciosas por las Cícladas con Periklis y Edgar como patrones: navegaciones bonitas, […] noches estrelladas en calas salvajes. ¡Lo recomiendo!",
                de: "Zwei wunderschöne Wochen in den Kykladen mit Periklis und Edgar als Skippern: schöne Törns, […] Sternennächte in wilden Buchten. Sehr zu empfehlen!",
              },
              source: {
                en: "Two weeks in the Cyclades with two skippers, Google review of Escale Yachting, rated 5/5",
                fr: "Deux semaines dans les Cyclades avec deux skippers, avis Google d’Escale Yachting, noté 5/5",
                el: "Δύο εβδομάδες στις Κυκλάδες με δύο σκίπερ, κριτική Google για την Escale Yachting, βαθμολογία 5/5",
                es: "Dos semanas por las Cícladas con dos patrones, opinión en Google de Escale Yachting, valoración 5/5",
                de: "Zwei Wochen in den Kykladen mit zwei Skippern, Google-Bewertung von Escale Yachting, bewertet mit 5/5",
              },
              href: "https://share.google/57Y2oBSg5lfi77TQK",
            },
            {
              originalLanguage: "fr",
              quote: {
                fr: "Il a su nous faire partager son expérience de la voile et des îles grecques avec enthousiasme et bienveillance.",
                en: "He shared his experience of sailing and of the Greek islands with enthusiasm and kindness.",
                el: "Μοιράστηκε μαζί μας την εμπειρία του στην ιστιοπλοΐα και στα ελληνικά νησιά με ενθουσιασμό και καλοσύνη.",
                es: "Supo compartir con nosotros su experiencia de la vela y de las islas griegas con entusiasmo y amabilidad.",
                de: "Er hat seine Erfahrung mit dem Segeln und den griechischen Inseln mit Begeisterung und Herzlichkeit an uns weitergegeben.",
              },
              source: {
                en: "Group cruise, July 2025, Nomade Aventure",
                fr: "Croisière en groupe, juillet 2025, Nomade Aventure",
                el: "Ομαδική κρουαζιέρα, Ιούλιος 2025, Nomade Aventure",
                es: "Crucero en grupo, julio de 2025, Nomade Aventure",
                de: "Gruppentörn, Juli 2025, Nomade Aventure",
              },
              href: "https://www.nomade-aventure.com/avis-voyage/produit/croisiere-cyclades-grece/gre69",
            },
            {
              originalLanguage: "en",
              quote: {
                en: "Fantastic cruise, 7 days yoga and sailing. Couldn’t be better. […] very skilled skippers. Thank you Denis, Francine, Periklis and Edgar!",
                fr: "Croisière fantastique, 7 jours de yoga et de voile. On ne pouvait rêver mieux. […] des skippers très compétents. Merci Denis, Francine, Periklis et Edgar !",
                el: "Φανταστική κρουαζιέρα, 7 μέρες γιόγκα και ιστιοπλοΐα. Δεν θα μπορούσε να είναι καλύτερη. […] πολύ ικανοί σκίπερ. Ευχαριστούμε Ντενί, Φρανσίν, Περικλή και Έντγκαρ!",
                es: "Crucero fantástico, 7 días de yoga y vela. Imposible mejorarlo. […] patrones muy competentes. ¡Gracias, Denis, Francine, Periklis y Edgar!",
                de: "Fantastischer Törn, 7 Tage Yoga und Segeln. Besser hätte es nicht sein können. […] sehr kompetente Skipper. Danke, Denis, Francine, Periklis und Edgar!",
              },
              source: {
                en: "Yoga and sailing week, Google review of Escale Yachting, rated 5/5",
                fr: "Semaine yoga et voile, avis Google d’Escale Yachting, noté 5/5",
                el: "Εβδομάδα γιόγκα και ιστιοπλοΐας, κριτική Google για την Escale Yachting, βαθμολογία 5/5",
                es: "Semana de yoga y vela, opinión en Google de Escale Yachting, valoración 5/5",
                de: "Yoga- und Segelwoche, Google-Bewertung von Escale Yachting, bewertet mit 5/5",
              },
              href: "https://share.google/V8EEj6aTaePqggadi",
            },
            {
              originalLanguage: "fr",
              quote: {
                fr: "Grâce à notre skipper, Periklis, nous avons pu profiter d’une semaine inoubliable entre une initiation à la navigation et pauses baignade magnifiques.",
                en: "Thanks to our skipper, Periklis, we had an unforgettable week, between learning to sail and wonderful swimming stops.",
                el: "Χάρη στον σκίπερ μας, τον Περικλή, περάσαμε μια αξέχαστη εβδομάδα, ανάμεσα σε μαθήματα ιστιοπλοΐας και υπέροχες στάσεις για μπάνιο.",
                es: "Gracias a nuestro patrón, Periklis, disfrutamos de una semana inolvidable entre la iniciación a la navegación y magníficas paradas para bañarnos.",
                de: "Dank unseres Skippers Periklis hatten wir eine unvergessliche Woche zwischen Segeleinführung und herrlichen Badestopps.",
              },
              source: {
                en: "Family cruise, August 2025, Nomade Aventure",
                fr: "Croisière en famille, août 2025, Nomade Aventure",
                el: "Οικογενειακή κρουαζιέρα, Αύγουστος 2025, Nomade Aventure",
                es: "Crucero en familia, agosto de 2025, Nomade Aventure",
                de: "Familientörn, August 2025, Nomade Aventure",
              },
              href: "https://www.nomade-aventure.com/avis-voyage/produit/croisiere-cyclades-grece/gre69",
            },
          ],
        },
        {
          // The passages come from js/logbook.js. Routes and RYA levels stay in English, as he
          // logged them, and the intro says so.
          type: "logbook",
          title: { en: "Logbook", fr: "Livre de bord", el: "Ημερολόγιο πλεύσης", es: "Cuaderno de bitácora", de: "Logbuch" },
          intro: {
            en: "{passages} passages logged since {firstYear}: {miles} nautical miles, {days} days at sea and {nightHours} hours of night sailing. Routes appear as he logged them.",
            fr: "{passages} navigations consignées depuis {firstYear} : {miles} milles nautiques, {days} jours en mer et {nightHours} heures de navigation de nuit. Les itinéraires sont repris tels qu’il les a notés, en anglais.",
            el: "{passages} πλόες καταγεγραμμένοι από το {firstYear}: {miles} ναυτικά μίλια, {days} ημέρες στη θάλασσα και {nightHours} ώρες νυχτερινής πλεύσης. Οι διαδρομές εμφανίζονται όπως τις κατέγραψε, στα αγγλικά.",
            es: "{passages} travesías registradas desde {firstYear}: {miles} millas náuticas, {days} días en el mar y {nightHours} horas de navegación nocturna. Las rutas aparecen tal como las anotó, en inglés.",
            de: "{passages} Törns im Logbuch seit {firstYear}: {miles} Seemeilen, {days} Tage auf See und {nightHours} Stunden Nachtfahrt. Die Routen stehen so, wie er sie eingetragen hat, auf Englisch.",
          },
          passageCount: {
            one: { en: "{count} passage", fr: "{count} navigation", el: "{count} πλους", es: "{count} travesía", de: "{count} Törn" },
            other: { en: "{count} passages", fr: "{count} navigations", el: "{count} πλόες", es: "{count} travesías", de: "{count} Törns" },
          },
          dayCount: {
            one: { en: "{count} day", fr: "{count} jour", el: "{count} ημέρα", es: "{count} día", de: "{count} Tag" },
            other: { en: "{count} days", fr: "{count} jours", el: "{count} ημέρες", es: "{count} días", de: "{count} Tage" },
          },
          crewCount: {
            one: { en: "{count} on board", fr: "{count} à bord", el: "{count} επιβαίνων", es: "{count} a bordo", de: "{count} an Bord" },
            other: { en: "{count} on board", fr: "{count} à bord", el: "{count} επιβαίνοντες", es: "{count} a bordo", de: "{count} an Bord" },
          },
          yearTotal: {
            en: "{passages}, {miles} nm",
            fr: "{passages}, {miles} milles",
            el: "{passages}, {miles} ν.μ.",
            es: "{passages}, {miles} millas",
            de: "{passages}, {miles} sm",
          },
          map: {
            label: {
              en: "Map of the logbook: {cruises} cruises as discs on their home port, {passages} passages as their route by sea. The table below lists every one.",
              fr: "Carte du livre de bord : {cruises} croisières en disques sur leur port d’attache, {passages} traversées selon leur route par mer. Le tableau en dessous les reprend toutes.",
              el: "Χάρτης του ημερολογίου: {cruises} κρουαζιέρες ως δίσκοι στο λιμάνι αφετηρίας τους, {passages} πλόες στη θαλάσσια διαδρομή τους. Ο πίνακας από κάτω τους παραθέτει όλους.",
              es: "Mapa del cuaderno: {cruises} cruceros como discos en su puerto base, {passages} travesías según su ruta por mar. La tabla de abajo las recoge todas.",
              de: "Karte des Logbuchs: {cruises} Törns als Scheiben auf ihrem Heimathafen, {passages} Überfahrten auf ihrem Seeweg. Die Tabelle darunter führt alle auf.",
            },
            colourBy: { en: "Colour by", fr: "Couleur selon", el: "Χρώμα κατά", es: "Color según", de: "Farbe nach" },
            axes: {
              role: { en: "Role", fr: "Poste", el: "Θέση", es: "Puesto", de: "Funktion" },
              purpose: { en: "Purpose", fr: "Objet", el: "Σκοπός", es: "Motivo", de: "Zweck" },
            },
            viewGroup: { en: "Map view", fr: "Vue de la carte", el: "Προβολή χάρτη", es: "Vista del mapa", de: "Kartenansicht" },
            views: {
              all: { en: "All seas", fr: "Toutes les mers", el: "Όλες οι θάλασσες", es: "Todos los mares", de: "Alle Meere" },
              greece: { en: "Greece", fr: "Grèce", el: "Ελλάδα", es: "Grecia", de: "Griechenland" },
            },
            cruise: {
              en: "Cruise out of a home port and back: the area of the disc follows the miles",
              fr: "Croisière au départ d’un port et retour : la surface du disque suit les milles",
              el: "Κρουαζιέρα με αφετηρία και επιστροφή σε λιμάνι: το εμβαδόν του δίσκου ακολουθεί τα μίλια",
              es: "Crucero con salida y regreso a un puerto: el área del disco sigue las millas",
              de: "Törn ab einem Hafen und zurück: die Fläche der Scheibe folgt den Meilen",
            },
            discMiles: { en: "{miles} nm", fr: "{miles} milles", el: "{miles} ν.μ.", es: "{miles} millas", de: "{miles} sm" },
            passage: {
              en: "Passage from port to port",
              fr: "Traversée d’un port à un autre",
              el: "Πλους από λιμάνι σε λιμάνι",
              es: "Travesía de un puerto a otro",
              de: "Überfahrt von Hafen zu Hafen",
            },
            departure: { en: "departure", fr: "départ", el: "αναχώρηση", es: "salida", de: "Abfahrt" },
            arrival: { en: "arrival", fr: "arrivée", el: "άφιξη", es: "llegada", de: "Ankunft" },
            routes: {
              en: "Passages follow the shortest way by sea between the logged ports, and the Atlantic crossing the trade wind route.",
              fr: "Les traversées suivent le plus court chemin par mer entre les ports notés, et la transatlantique la route des alizés.",
              el: "Οι πλόες ακολουθούν τη συντομότερη θαλάσσια διαδρομή ανάμεσα στα καταγεγραμμένα λιμάνια, και ο διάπλους του Ατλαντικού τη διαδρομή των αληγών ανέμων.",
              es: "Las travesías siguen el camino más corto por mar entre los puertos anotados, y la del Atlántico la ruta de los alisios.",
              de: "Die Überfahrten folgen dem kürzesten Seeweg zwischen den eingetragenen Häfen, die Atlantiküberquerung der Passatroute.",
            },
            failed: {
              en: "The map could not load. The table below lists every passage.",
              fr: "La carte n’a pas pu se charger. Le tableau en dessous reprend toutes les navigations.",
              el: "Ο χάρτης δεν φορτώθηκε. Ο πίνακας από κάτω παραθέτει όλους τους πλόες.",
              es: "El mapa no se ha podido cargar. La tabla de abajo recoge todas las travesías.",
              de: "Die Karte konnte nicht geladen werden. Die Tabelle darunter führt alle Törns auf.",
            },
          },
          table: {
            en: "Every passage, as a table: {passages}",
            fr: "Toutes les navigations, en tableau : {passages}",
            el: "Όλοι οι πλόες, σε πίνακα: {passages}",
            es: "Todas las travesías, en tabla: {passages}",
            de: "Alle Törns als Tabelle: {passages}",
          },
          columns: {
            when: { en: "Date", fr: "Date", el: "Ημερομηνία", es: "Fecha", de: "Datum" },
            boat: { en: "Boat", fr: "Bateau", el: "Σκάφος", es: "Barco", de: "Boot" },
            role: { en: "Role", fr: "Poste", el: "Θέση", es: "Puesto", de: "Funktion" },
            route: { en: "Route", fr: "Itinéraire", el: "Διαδρομή", es: "Ruta", de: "Route" },
            miles: { en: "Miles", fr: "Milles", el: "Μίλια", es: "Millas", de: "Meilen" },
            nightHours: { en: "Night hours", fr: "Heures de nuit", el: "Ώρες νύχτας", es: "Horas nocturnas", de: "Nachtstunden" },
            maxGust: { en: "Max gust (kn)", fr: "Rafale max (nd)", el: "Μέγ. ριπή (κόμβοι)", es: "Racha máx. (nudos)", de: "Max. Böe (kn)" },
            seaState: { en: "Sea state", fr: "État de la mer", el: "Κατάσταση θάλασσας", es: "Estado del mar", de: "Seegang" },
          },
          roles: {
            skipper: { en: "Skipper", fr: "Skipper", el: "Σκίπερ", es: "Patrón", de: "Skipper" },
            firstMate: { en: "First mate", fr: "Second", el: "Ύπαρχος", es: "Primer oficial", de: "Erster Maat" },
            crew: { en: "Crew", fr: "Équipier", el: "Μέλος πληρώματος", es: "Tripulante", de: "Crewmitglied" },
          },
          purposes: {
            charter: { en: "Charter", fr: "Location avec skipper", el: "Ναύλωση", es: "Chárter", de: "Charter" },
            circusTour: { en: "Circus tour", fr: "Tournée de cirque", el: "Περιοδεία τσίρκου", es: "Gira de circo", de: "Zirkustournee" },
            delivery: { en: "Delivery", fr: "Convoyage", el: "Μεταφορά σκάφους", es: "Traslado", de: "Überführung" },
            flotilla: { en: "Flotilla", fr: "Flottille", el: "Φλοτίλα", es: "Flotilla", de: "Flottille" },
            bandTour: { en: "Jazz band tour", fr: "Tournée d’un groupe de jazz", el: "Περιοδεία τζαζ μπάντας", es: "Gira de una banda de jazz", de: "Tournee einer Jazzband" },
            learning: { en: "Learning to sail", fr: "Apprentissage de la voile", el: "Εκμάθηση ιστιοπλοΐας", es: "Aprendizaje de la vela", de: "Segeln lernen" },
            regatta: { en: "Regatta", fr: "Régate", el: "Ρεγκάτα", es: "Regata", de: "Regatta" },
            teaching: { en: "Teaching sailing", fr: "Enseignement de la voile", el: "Διδασκαλία ιστιοπλοΐας", es: "Enseñanza de la vela", de: "Segelunterricht" },
            travelling: { en: "Travelling", fr: "Voyage", el: "Ταξίδι", es: "Viaje", de: "Reise" },
          },
          // The map colours a passage by one of three groups of purposes.
          purposeGroups: {
            guests: {
              label: { en: "Charters and tours", fr: "Charters et tournées", el: "Ναυλώσεις και περιοδείες", es: "Chárteres y giras", de: "Charter und Tourneen" },
              purposes: ["charter", "flotilla", "circusTour", "bandTour"],
            },
            passages: {
              label: { en: "Deliveries and voyages", fr: "Convoyages et voyages", el: "Μεταφορές σκαφών και ταξίδια", es: "Traslados y viajes", de: "Überführungen und Reisen" },
              purposes: ["delivery", "travelling"],
            },
            training: {
              label: { en: "Training and racing", fr: "Formation et régates", el: "Εκπαίδευση και αγώνες", es: "Formación y regatas", de: "Ausbildung und Regatten" },
              purposes: ["learning", "teaching", "regatta"],
            },
          },
          rigs: {
            sloop: { en: "sloop", fr: "sloop", el: "σλουπ", es: "balandro", de: "Slup" },
            ketch: { en: "ketch", fr: "ketch", el: "κετς", es: "queche", de: "Ketsch" },
            catamaran: { en: "catamaran", fr: "catamaran", el: "καταμαράν", es: "catamarán", de: "Katamaran" },
          },
          // Douglas sea scale.
          seaStates: {
            calm: { en: "Calm", fr: "Calme", el: "Ήρεμη", es: "Calma", de: "Ruhig" },
            smooth: { en: "Smooth", fr: "Belle", el: "Ήπια", es: "Marejadilla", de: "Schwach bewegt" },
            slight: { en: "Slight", fr: "Peu agitée", el: "Ελαφρώς κυματώδης", es: "Marejada", de: "Leicht bewegt" },
            moderate: { en: "Moderate", fr: "Agitée", el: "Κυματώδης", es: "Fuerte marejada", de: "Mäßig bewegt" },
            rough: { en: "Rough", fr: "Forte", el: "Τρικυμιώδης", es: "Gruesa", de: "Grob" },
            "very rough": { en: "Very rough", fr: "Très forte", el: "Πολύ τρικυμιώδης", es: "Muy gruesa", de: "Sehr grob" },
            high: { en: "High", fr: "Grosse", el: "Θυελλώδης", es: "Arbolada", de: "Hoch" },
          },
        },
      ],
    },

    {
      id: "music",
      label: { en: "Music", fr: "Musique", el: "Μουσική", es: "Música", de: "Musik" },
      signal: { en: "MUSIC", fr: "MUSIQUE", el: "MUSIC", es: "MUSICA", de: "MUSIK" },
      headline: {
        en: "Brass musician, composer, circus artist",
        fr: "Musicien cuivres, compositeur, artiste de cirque",
        el: "Μουσικός χάλκινων πνευστών, συνθέτης, καλλιτέχνης τσίρκου",
        es: "Músico de metales, compositor, artista de circo",
        de: "Blechbläser, Komponist, Zirkusartist",
      },
      standfirst: {
        en: "Writing and playing music for unique and original live performances: circus, cabaret, street bands, festivals and studio sessions.",
        fr: "Écrire et jouer de la musique pour des spectacles vivants uniques et originaux : cirque, cabaret, musique de rue, festivals et studio.",
        el: "Γράφει και παίζει μουσική για μοναδικές και πρωτότυπες ζωντανές παραστάσεις: τσίρκο, καμπαρέ, μπάντες δρόμου, φεστιβάλ και στούντιο.",
        es: "Escribe y toca música para espectáculos en directo únicos y originales: circo, cabaret, bandas callejeras, festivales y estudio.",
        de: "Schreibt und spielt Musik für einzigartige, originelle Live-Auftritte: Zirkus, Kabarett, Straßenmusik, Festivals und Studio.",
      },
      figures: [
        {
          value: "20+",
          label: { en: "years playing brass, self-taught", fr: "ans de cuivres, en autodidacte", el: "χρόνια στα χάλκινα, αυτοδίδακτος", es: "años tocando metales, autodidacta", de: "Jahre an Blechblasinstrumenten, autodidaktisch" },
        },
        {
          value: "3",
          label: {
            en: "brass instruments: trumpet, trombone and sousaphone",
            fr: "cuivres : trompette, trombone et soubassophone",
            el: "χάλκινα πνευστά: τρομπέτα, τρομπόνι και σουζάφωνο",
            es: "instrumentos de metal: trompeta, trombón y sousáfono",
            de: "Blechblasinstrumente: Trompete, Posaune und Sousaphon",
          },
        },
        {
          value: "2",
          label: { en: "one-hour show scores composed", fr: "musiques de spectacle d’une heure composées", el: "μουσικές ωριαίων παραστάσεων", es: "partituras de espectáculos de una hora", de: "einstündige Showmusiken komponiert" },
        },
        {
          value: "5",
          label: { en: "studio recordings", fr: "enregistrements en studio", el: "ηχογραφήσεις στο στούντιο", es: "grabaciones de estudio", de: "Studioaufnahmen" },
        },
      ],
      main: [
        {
          type: "log",
          title: { en: "On stage", fr: "Sur scène", el: "Στη σκηνή", es: "En escena", de: "Auf der Bühne" },
          rows: [
            {
              when: "2025",
              title: {
                en: "Carnival street bands (blocos)",
                fr: "Fanfares de rue du carnaval (blocos)",
                el: "Μπάντες δρόμου του καρναβαλιού (blocos)",
                es: "Comparsas callejeras del carnaval (blocos)",
                de: "Straßenbands im Karneval (Blocos)",
              },
              org: "Boitatá, Céu na Terra, Bigode de Leoncio",
              place: { en: "Rio de Janeiro, Brazil", fr: "Rio de Janeiro, Brésil", el: "Ρίο ντε Τζανέιρο, Βραζιλία", es: "Río de Janeiro, Brasil", de: "Rio de Janeiro, Brasilien" },
              duration: { en: "1 month", fr: "1 mois", el: "1 μήνας", es: "1 mes", de: "1 Monat" },
            },
            {
              when: "2022–2023",
              title: { en: "Summer tour", fr: "Tournée d’été", el: "Καλοκαιρινή περιοδεία", es: "Gira de verano", de: "Sommertournee" },
              org: "Kokowumba and Friends",
              detail: { en: "Congolese rumba, Greece", fr: "Rumba congolaise, Grèce", el: "Κονγκολέζικη ρούμπα, Ελλάδα", es: "Rumba congoleña, Grecia", de: "Kongolesische Rumba, Griechenland" },
              duration: { en: "2 weeks", fr: "2 semaines", el: "2 εβδομάδες", es: "2 semanas", de: "2 Wochen" },
            },
            {
              when: "2020",
              title: { en: "Mardi Gras parades", fr: "Parades du Mardi gras", el: "Παρελάσεις του Mardi Gras", es: "Desfiles del Mardi Gras", de: "Mardi-Gras-Paraden" },
              place: { en: "New Orleans, USA", fr: "La Nouvelle-Orléans, États-Unis", el: "Νέα Ορλεάνη, ΗΠΑ", es: "Nueva Orleans, EE. UU.", de: "New Orleans, USA" },
              duration: { en: "1 month", fr: "1 mois", el: "1 μήνας", es: "1 mes", de: "1 Monat" },
            },
            {
              when: "2019",
              title: {
                en: "Postmodern close-harmony swing",
                fr: "Swing postmoderne en close harmony",
                el: "Μεταμοντέρνο swing με close harmony",
                es: "Swing posmoderno de close harmony",
                de: "Postmoderner Close-Harmony-Swing",
              },
              org: "Queen Cake",
              place: { en: "France", fr: "France", el: "Γαλλία", es: "Francia", de: "Frankreich" },
              duration: { en: "1 month", fr: "1 mois", el: "1 μήνας", es: "1 mes", de: "1 Monat" },
            },
            {
              when: "2017",
              title: { en: "Soundpainting with Za!", fr: "Soundpainting avec Za!", el: "Soundpainting με τους Za!", es: "Soundpainting con Za!", de: "Soundpainting mit Za!" },
              org: "Verão Azul Festival",
              place: { en: "Lagos, Portugal", fr: "Lagos, Portugal", el: "Λάγος, Πορτογαλία", es: "Lagos, Portugal", de: "Lagos, Portugal" },
              duration: { en: "7 days", fr: "7 jours", el: "7 ημέρες", es: "7 días", de: "7 Tage" },
            },
          ],
        },
        {
          type: "log",
          title: { en: "On the road and at sea", fr: "Sur la route et en mer", el: "Στον δρόμο και στη θάλασσα", es: "En la carretera y en el mar", de: "Unterwegs und auf See" },
          rows: [
            {
              when: "2020–2023",
              title: { en: "Skipper and band leader", fr: "Skipper et chef d’orchestre", el: "Σκίπερ και αρχηγός μπάντας", es: "Patrón y líder de la banda", de: "Skipper und Bandleader" },
              org: "Seaclown Sailing Circus",
              href: seaclownPage,
              detail: {
                en: "Cabaret show travelling on sailing boats",
                fr: "Spectacle de cabaret itinérant à bord de voiliers",
                el: "Παράσταση καμπαρέ που ταξιδεύει με ιστιοφόρα",
                es: "Espectáculo de cabaret itinerante a bordo de veleros",
                de: "Kabarettshow, unterwegs auf Segelbooten",
              },
              duration: { en: "3-month tours", fr: "tournées de 3 mois", el: "περιοδείες 3 μηνών", es: "giras de 3 meses", de: "3-Monats-Touren" },
            },
            {
              when: "2019, 2021, 2022",
              title: { en: "Musician and acrobat", fr: "Musicien et acrobate", el: "Μουσικός και ακροβάτης", es: "Músico y acróbata", de: "Musiker und Akrobat" },
              org: "Circus I Love You",
              href: circusILoveYouPage,
              detail: {
                en: "Contemporary circus without animals, touring Europe",
                fr: "Cirque contemporain sans animaux, en tournée en Europe",
                el: "Σύγχρονο τσίρκο χωρίς ζώα, σε περιοδεία στην Ευρώπη",
                es: "Circo contemporáneo sin animales, de gira por Europa",
                de: "Zeitgenössischer Zirkus ohne Tiere, auf Tournee durch Europa",
              },
              duration: { en: "5-month tours", fr: "tournées de 5 mois", el: "περιοδείες 5 μηνών", es: "giras de 5 meses", de: "5-Monats-Touren" },
            },
            {
              when: "2021",
              title: {
                en: "Touring by bicycle with a forró street band",
                fr: "Tournée à vélo avec un groupe de forró de rue",
                el: "Περιοδεία με ποδήλατο με μια μπάντα δρόμου forró",
                es: "Gira en bicicleta con una banda callejera de forró",
                de: "Fahrradtournee mit einer Forró-Straßenband",
              },
              org: "RandoVeloForro",
              href: "https://www.instagram.com/madame.forro/reel/Cj31PWqI4LV/",
              place: { en: "France", fr: "France", el: "Γαλλία", es: "Francia", de: "Frankreich" },
              duration: { en: "1 month", fr: "1 mois", el: "1 μήνας", es: "1 mes", de: "1 Monat" },
            },
            {
              when: "2018",
              title: { en: "Hot jazz on the high seas", fr: "Du hot jazz en haute mer", el: "Hot jazz στην ανοιχτή θάλασσα", es: "Hot jazz en alta mar", de: "Hot Jazz auf hoher See" },
              org: "Honky Tonk",
              href: "https://honkytonksail.com/",
              detail: {
                en: "Sailing from Ireland to France",
                fr: "En naviguant de l’Irlande à la France",
                el: "Πλέοντας από την Ιρλανδία στη Γαλλία",
                es: "Navegando de Irlanda a Francia",
                de: "Auf dem Segeltörn von Irland nach Frankreich",
              },
              duration: { en: "3 weeks", fr: "3 semaines", el: "3 εβδομάδες", es: "3 semanas", de: "3 Wochen" },
            },
          ],
        },
        {
          type: "log",
          title: { en: "Composer", fr: "Compositeur", el: "Συνθέτης", es: "Compositor", de: "Komponist" },
          rows: [
            {
              when: "2022",
              title: {
                en: "One-hour score for “I Love You Two”",
                fr: "Musique d’une heure pour « I Love You Two »",
                el: "Μουσική μίας ώρας για το «I Love You Two»",
                es: "Partitura de una hora para «I Love You Two»",
                de: "Einstündige Musik für „I Love You Two“",
              },
              org: "Circus I Love You",
              href: circusILoveYouPage,
              detail: {
                en: "Composed, arranged, taught and performed, for a six-piece combo",
                fr: "Composée, arrangée, transmise et jouée, pour un combo de six musiciens",
                el: "Σύνθεση, ενορχήστρωση, διδασκαλία και ερμηνεία, για εξαμελές σχήμα",
                es: "Compuesta, arreglada, enseñada e interpretada, para un combo de seis músicos",
                de: "Komponiert, arrangiert, einstudiert und gespielt, für ein Sextett",
              },
            },
            {
              when: "2021",
              title: {
                en: "One-hour score for “Jump Cut”",
                fr: "Musique d’une heure pour « Jump Cut »",
                el: "Μουσική μίας ώρας για το «Jump Cut»",
                es: "Partitura de una hora para «Jump Cut»",
                de: "Einstündige Musik für „Jump Cut“",
              },
              org: "Double Take Cinematic Circus",
              href: "https://fr.doubletakecinematiccircus.com/jumpcut",
              detail: {
                en: "Composed, arranged and recorded; original music credited with Vizi",
                fr: "Composée, arrangée et enregistrée\u00a0; musique originale cosignée avec Vizi",
                el: "Σύνθεση, ενορχήστρωση και ηχογράφηση· πρωτότυπη μουσική, συνυπογραφή με Vizi",
                es: "Compuesta, arreglada y grabada; música original firmada junto a Vizi",
                de: "Komponiert, arrangiert und aufgenommen; Originalmusik gemeinsam mit Vizi",
              },
            },
          ],
        },
        {
          type: "log",
          title: { en: "In the studio", fr: "En studio", el: "Στο στούντιο", es: "En el estudio", de: "Im Studio" },
          rows: [
            {
              when: "2022",
              title: { en: "“Tango Ekoki” album", fr: "Album « Tango Ekoki »", el: "Άλμπουμ «Tango Ekoki»", es: "Álbum «Tango Ekoki»", de: "Album „Tango Ekoki“" },
              org: "Kokowumba and Friends",
              place: { en: "Athens, Greece", fr: "Athènes, Grèce", el: "Αθήνα, Ελλάδα", es: "Atenas, Grecia", de: "Athen, Griechenland" },
              detail: {
                en: "Congolese rumba. Trumpets and trombones transcribed by ear, arranged and recorded",
                fr: "Rumba congolaise. Trompettes et trombones relevés à l’oreille, arrangés et enregistrés",
                el: "Κονγκολέζικη ρούμπα. Τρομπέτες και τρομπόνια: μεταγραφή με το αυτί, ενορχήστρωση και ηχογράφηση",
                es: "Rumba congoleña. Trompetas y trombones transcritos de oído, arreglados y grabados",
                de: "Kongolesische Rumba. Trompeten und Posaunen nach Gehör transkribiert, arrangiert und aufgenommen",
              },
            },
            {
              when: "2020",
              title: { en: "“Maghreb Construction” album", fr: "Album « Maghreb Construction »", el: "Άλμπουμ «Maghreb Construction»", es: "Álbum «Maghreb Construction»", de: "Album „Maghreb Construction“" },
              org: "Baklawa Music",
              place: { en: "Marseille, France", fr: "Marseille, France", el: "Μασσαλία, Γαλλία", es: "Marsella, Francia", de: "Marseille, Frankreich" },
              detail: {
                en: "Trumpets and trombones composed, arranged and recorded",
                fr: "Trompettes et trombones composés, arrangés et enregistrés",
                el: "Τρομπέτες και τρομπόνια: σύνθεση, ενορχήστρωση και ηχογράφηση",
                es: "Trompetas y trombones compuestos, arreglados y grabados",
                de: "Trompeten und Posaunen komponiert, arrangiert und aufgenommen",
              },
            },
            {
              when: "2017",
              title: { en: "“Sur l’oreille” album", fr: "Album « Sur l’oreille »", el: "Άλμπουμ «Sur l’oreille»", es: "Álbum «Sur l’oreille»", de: "Album „Sur l’oreille“" },
              org: "Trankilesha",
              place: { en: "Paris, France", fr: "Paris, France", el: "Παρίσι, Γαλλία", es: "París, Francia", de: "Paris, Frankreich" },
              detail: {
                en: "Ska jazz. Trumpets and trombones composed, arranged and recorded",
                fr: "Ska jazz. Trompettes et trombones composés, arrangés et enregistrés",
                el: "Σκα τζαζ. Τρομπέτες και τρομπόνια: σύνθεση, ενορχήστρωση και ηχογράφηση",
                es: "Ska jazz. Trompetas y trombones compuestos, arreglados y grabados",
                de: "Ska-Jazz. Trompeten und Posaunen komponiert, arrangiert und aufgenommen",
              },
            },
            {
              when: "2016",
              title: { en: "Trumpet recordings", fr: "Enregistrements de trompettes", el: "Ηχογραφήσεις τρομπέτας", es: "Grabaciones de trompeta", de: "Trompetenaufnahmen" },
              org: "Red Rooms Records",
              place: { en: "Rabat, Morocco", fr: "Rabat, Maroc", el: "Ραμπάτ, Μαρόκο", es: "Rabat, Marruecos", de: "Rabat, Marokko" },
              detail: {
                en: "Trumpets composed, arranged and recorded",
                fr: "Trompettes composées, arrangées et enregistrées",
                el: "Τρομπέτες: σύνθεση, ενορχήστρωση και ηχογράφηση",
                es: "Trompetas compuestas, arregladas y grabadas",
                de: "Trompeten komponiert, arrangiert und aufgenommen",
              },
            },
            {
              when: "2009",
              title: { en: "“Le zgen au vent” album", fr: "Album « Le zgen au vent »", el: "Άλμπουμ «Le zgen au vent»", es: "Álbum «Le zgen au vent»", de: "Album „Le zgen au vent“" },
              org: "Trankilesha",
              place: { en: "Paris, France", fr: "Paris, France", el: "Παρίσι, Γαλλία", es: "París, Francia", de: "Paris, Frankreich" },
              detail: {
                en: "Ska jazz. Trumpets composed, arranged and recorded",
                fr: "Ska jazz. Trompettes composées, arrangées et enregistrées",
                el: "Σκα τζαζ. Τρομπέτες: σύνθεση, ενορχήστρωση και ηχογράφηση",
                es: "Ska jazz. Trompetas compuestas, arregladas y grabadas",
                de: "Ska-Jazz. Trompeten komponiert, arrangiert und aufgenommen",
              },
            },
          ],
        },
      ],
      aside: [
        {
          type: "list",
          title: { en: "Instruments", fr: "Instruments", el: "Όργανα", es: "Instrumentos", de: "Instrumente" },
          items: [
            { en: "Trumpet", fr: "Trompette", el: "Τρομπέτα", es: "Trompeta", de: "Trompete" },
            { en: "Trombone", fr: "Trombone", el: "Τρομπόνι", es: "Trombón", de: "Posaune" },
            { en: "Sousaphone", fr: "Soubassophone", el: "Σουζάφωνο", es: "Sousáfono", de: "Sousaphon" },
          ],
        },
        {
          type: "list",
          title: { en: "Training", fr: "Formation", el: "Μουσική εκπαίδευση", es: "Formación", de: "Ausbildung" },
          items: [
            {
              en: "Forró masterclass with Kiko Horta, Durval Pereira, Carol Panesi, Aquiles Moraes, Laura Laguber and Guto Wirtti, Rio de Janeiro, 2025 (2 weeks)",
              fr: "Masterclass de forró avec Kiko Horta, Durval Pereira, Carol Panesi, Aquiles Moraes, Laura Laguber et Guto Wirtti, Rio de Janeiro, 2025 (2 semaines)",
              el: "Masterclass forró με τους Kiko Horta, Durval Pereira, Carol Panesi, Aquiles Moraes, Laura Laguber και Guto Wirtti, Ρίο ντε Τζανέιρο, 2025 (2 εβδομάδες)",
              es: "Clase magistral de forró con Kiko Horta, Durval Pereira, Carol Panesi, Aquiles Moraes, Laura Laguber y Guto Wirtti, Río de Janeiro, 2025 (2 semanas)",
              de: "Forró-Meisterkurs bei Kiko Horta, Durval Pereira, Carol Panesi, Aquiles Moraes, Laura Laguber und Guto Wirtti, Rio de Janeiro, 2025 (2 Wochen)",
            },
            {
              en: "Georgian polyphonic singing with Frank Kane, Montpellier, 2024 (1 week)",
              fr: "Polyphonies géorgiennes avec Frank Kane, Montpellier, 2024 (1 semaine)",
              el: "Γεωργιανή πολυφωνία με τον Frank Kane, Μονπελιέ, 2024 (1 εβδομάδα)",
              es: "Polifonía georgiana con Frank Kane, Montpellier, 2024 (1 semana)",
              de: "Georgische Polyphonie bei Frank Kane, Montpellier, 2024 (1 Woche)",
            },
            {
              en: "Brass, self-taught, since 2003",
              fr: "Cuivres en autodidacte, depuis 2003",
              el: "Χάλκινα πνευστά, αυτοδίδακτος, από το 2003",
              es: "Metales, autodidacta, desde 2003",
              de: "Blechblasinstrumente, autodidaktisch, seit 2003",
            },
            {
              en: "Classical violin and solfège, Conservatoire du centre de Paris, 1990–1998",
              fr: "Violon classique et solfège, Conservatoire du centre de Paris, 1990–1998",
              el: "Κλασικό βιολί και θεωρία της μουσικής, Conservatoire du centre de Paris, 1990–1998",
              es: "Violín clásico y solfeo, Conservatoire du centre de Paris, 1990–1998",
              de: "Klassische Violine und Musiktheorie, Conservatoire du centre de Paris, 1990–1998",
            },
          ],
        },
        {
          type: "text",
          title: { en: "Influences", fr: "Influences", el: "Επιρροές", es: "Influencias", de: "Einflüsse" },
          text: {
            en: "Louis Armstrong, Duke Ellington, Frank Zappa, Pixinguinha, Markos Vamvakaris.",
            fr: "Louis Armstrong, Duke Ellington, Frank Zappa, Pixinguinha, Márkos Vamvakáris.",
            el: "Louis Armstrong, Duke Ellington, Frank Zappa, Pixinguinha, Μάρκος Βαμβακάρης.",
            es: "Louis Armstrong, Duke Ellington, Frank Zappa, Pixinguinha, Markos Vamvakaris.",
            de: "Louis Armstrong, Duke Ellington, Frank Zappa, Pixinguinha, Markos Vamvakaris.",
          },
        },
        {
          type: "links",
          title: { en: "Listen and watch", fr: "À écouter, à voir", el: "Ακούστε και δείτε", es: "Escuchar y ver", de: "Hören und sehen" },
          items: [
            {
              label: "Cesar B., “The Queen of Bithynia”",
              links: [
                { name: "YouTube", href: "https://www.youtube.com/watch?v=oC4n3jdDhMg" },
                { name: "Deezer", href: "https://www.deezer.com/artist/6955245" },
              ],
            },
            { label: "Slow J, “Biza”", detail: "YouTube", href: "https://www.youtube.com/watch?v=YC1NLKTb6H8" },
            { label: "Mehdi Tayr, “Artiste Fenane”", detail: "YouTube", href: "https://www.youtube.com/watch?v=WPfCQyYbcBQ" },
            { label: "Midnight Ragoo, “Steeplechase Rag”", detail: "YouTube", href: "https://www.youtube.com/watch?v=ljXBZUVJnsM" },
            {
              label: "Trankilesha",
              links: [
                { name: "YouTube", href: "https://www.youtube.com/@trankilesha" },
                { name: "Spotify", href: "https://open.spotify.com/artist/36gugRH36v9Zkf5xQRK5cu" },
                { name: "AD'HOC", href: "https://www.adhocmusic.com/trankilesha" },
              ],
            },
            { label: "Kokowumba & Friends, “Tala Kumanima”", detail: "YouTube", href: "https://www.youtube.com/watch?v=2ZM70dXNTuk" },
            { label: "Baklawa Music, Maghreb Construction", detail: "Spotify", href: "https://open.spotify.com/album/6uEHliPZ0pbxDPoKU7MFIx" },
            { label: "Baklawa Music, “Ballade pour Violonicelle”", detail: "YouTube", href: "https://www.youtube.com/watch?v=l3VtZ_eIq3U" },
            { label: "Red Rooms Records", detail: "YouTube", href: "https://www.youtube.com/watch?v=Tk71I5y6XV4" },
          ],
        },
      ],
    },

    {
      id: "engineering",
      label: { en: "Engineering", fr: "Ingénierie", el: "Μηχανική", es: "Ingeniería", de: "Technik" },
      signal: { en: "ENGINEER", fr: "INGENIEUR", el: "ENGINEER", es: "INGENIERO", de: "INGENIEUR" },
      headline: {
        en: "Engineer, École Centrale de Lyon",
        fr: "Ingénieur de l’École Centrale de Lyon",
        el: "Μηχανικός, απόφοιτος της École Centrale de Lyon",
        es: "Ingeniero por la École Centrale de Lyon",
        de: "Ingenieur der École Centrale de Lyon",
      },
      standfirst: {
        en: "Ten years in industry, most of them in aerospace: engine programme management and flight data analysis for Airbus, ground systems for Astrium, turbine blade production for SNECMA.",
        fr: "Dix ans dans l’industrie, surtout l’aéronautique et le spatial : gestion de programme moteurs et analyse de données de vol pour Airbus, moyens sol pour Astrium, production d’aubes de turbine pour SNECMA.",
        el: "Δέκα χρόνια στη βιομηχανία, κυρίως στην αεροδιαστημική: διαχείριση προγράμματος κινητήρων και ανάλυση δεδομένων πτήσης για την Airbus, επίγεια συστήματα για την Astrium, παραγωγή πτερυγίων στροβίλου για τη SNECMA.",
        es: "Diez años en la industria, sobre todo aeroespacial: gestión de programa de motores y análisis de datos de vuelo para Airbus, segmento terreno para Astrium, producción de álabes de turbina para SNECMA.",
        de: "Zehn Jahre in der Industrie, überwiegend in der Luft- und Raumfahrt: Triebwerks-Programmmanagement und Flugdatenanalyse für Airbus, Bodensysteme für Astrium, Fertigung von Turbinenschaufeln für SNECMA.",
      },
      figures: [
        {
          value: "10",
          label: { en: "years as an engineer, 2004–2014", fr: "ans d’ingénierie, 2004–2014", el: "χρόνια ως μηχανικός, 2004–2014", es: "años como ingeniero, 2004–2014", de: "Jahre als Ingenieur, 2004–2014" },
        },
        {
          value: "7+",
          label: {
            en: "years in aerospace: Airbus, Astrium, SNECMA",
            fr: "ans dans l’aéronautique et le spatial : Airbus, Astrium, SNECMA",
            el: "χρόνια στην αεροδιαστημική: Airbus, Astrium, SNECMA",
            es: "años en el sector aeroespacial: Airbus, Astrium, SNECMA",
            de: "Jahre in der Luft- und Raumfahrt: Airbus, Astrium, SNECMA",
          },
        },
        {
          value: "4",
          label: {
            en: "sectors: aviation, space, trucks, construction",
            fr: "secteurs : aéronautique, spatial, poids lourds, BTP",
            el: "κλάδοι: αεροπορία, διάστημα, φορτηγά, κατασκευές",
            es: "sectores: aviación, espacio, camiones, construcción",
            de: "Branchen: Luftfahrt, Raumfahrt, Lkw, Bau",
          },
        },
      ],
      main: [
        {
          type: "log",
          title: { en: "Career", fr: "Parcours", el: "Επαγγελματική πορεία", es: "Trayectoria", de: "Werdegang" },
          rows: [
            {
              when: "2012–2014",
              title: {
                en: "Programme engineer, A320ceo propulsion",
                fr: "Ingénieur programme, propulsion A320ceo",
                el: "Μηχανικός προγράμματος, πρόωση A320ceo",
                es: "Ingeniero de programa, propulsión A320ceo",
                de: "Programmingenieur, Antrieb A320ceo",
              },
              org: { en: "Aéroconseil, for Airbus", fr: "Aéroconseil, pour Airbus", el: "Aéroconseil, για την Airbus", es: "Aéroconseil, para Airbus", de: "Aéroconseil, für Airbus" },
              place: { en: "Toulouse", fr: "Toulouse", el: "Τουλούζη", es: "Toulouse", de: "Toulouse" },
              detail: {
                en: "In the chief engineer’s team",
                fr: "Au sein de l’équipe de l’ingénieur en chef",
                el: "Στην ομάδα του αρχιμηχανικού",
                es: "En el equipo del ingeniero jefe",
                de: "Im Team des Chefingenieurs",
              },
              points: [
                {
                  en: "Project management of modifications to the CFM56, IAE V2500 and PW6000 engines",
                  fr: "Gestion de projet des modifications des moteurs CFM56, IAE V2500 et PW6000",
                  el: "Διαχείριση έργων τροποποιήσεων των κινητήρων CFM56, IAE V2500 και PW6000",
                  es: "Gestión de proyectos de modificaciones de los motores CFM56, IAE V2500 y PW6000",
                  de: "Projektmanagement von Änderungen an den Triebwerken CFM56, IAE V2500 und PW6000",
                },
                {
                  en: "Interface between design office, laboratory, flight tests, MAP, procurement, configuration management and customer support",
                  fr: "Interface entre bureau d’études, laboratoire, essais en vol, MAP, achats, gestion de configuration et support client",
                  el: "Διασύνδεση γραφείου μελετών, εργαστηρίου, δοκιμών πτήσης, MAP, προμηθειών, διαχείρισης διαμόρφωσης και υποστήριξης πελατών",
                  es: "Interfaz entre oficina técnica, laboratorio, ensayos en vuelo, MAP, compras, gestión de la configuración y soporte al cliente",
                  de: "Schnittstelle zwischen Konstruktion, Labor, Flugversuch, MAP, Einkauf, Konfigurationsmanagement und Kundensupport",
                },
                {
                  en: "Organised and coordinated certification flight test campaigns",
                  fr: "Organisation et coordination de campagnes d’essais en vol de certification",
                  el: "Οργάνωση και συντονισμός εκστρατειών δοκιμών πτήσης πιστοποίησης",
                  es: "Organización y coordinación de campañas de ensayos en vuelo de certificación",
                  de: "Organisation und Koordination von Zertifizierungs-Flugversuchskampagnen",
                },
              ],
            },
            {
              when: "2009–2012",
              title: {
                en: "Flight data and incident analysis engineer",
                fr: "Ingénieur analyses opérations aériennes et incidents",
                el: "Μηχανικός ανάλυσης δεδομένων πτήσης και συμβάντων",
                es: "Ingeniero de análisis de datos de vuelo e incidentes",
                de: "Ingenieur für Flugdaten- und Vorfallanalyse",
              },
              org: {
                en: "Safran Engineering Services, for Airbus",
                fr: "Safran Engineering Services, pour Airbus",
                el: "Safran Engineering Services, για την Airbus",
                es: "Safran Engineering Services, para Airbus",
                de: "Safran Engineering Services, für Airbus",
              },
              place: { en: "Toulouse", fr: "Toulouse", el: "Τουλούζη", es: "Toulouse", de: "Toulouse" },
              detail: {
                en: "Customer support, design office and flight tests",
                fr: "Support au service clients, bureau d’études et essais",
                el: "Υποστήριξη πελατών, γραφείο μελετών και δοκιμές πτήσης",
                es: "Soporte al cliente, oficina técnica y ensayos en vuelo",
                de: "Kundensupport, Konstruktionsbüro und Flugversuche",
              },
              points: [
                {
                  en: "Mined flight data recorder data: algorithms, statistics, data mining",
                  fr: "Exploration de données d’enregistreurs de vol : algorithmique, statistique, data mining",
                  el: "Αξιοποίηση δεδομένων καταγραφικών πτήσης: αλγόριθμοι, στατιστική, εξόρυξη δεδομένων",
                  es: "Explotación de datos de registradores de vuelo: algoritmia, estadística, minería de datos",
                  de: "Auswertung von Flugschreiberdaten: Algorithmen, Statistik, Data Mining",
                },
                {
                  en: "Project leader, “Fatigue and Mission Profile”",
                  fr: "Chef de projet « Fatigue et profil de mission »",
                  el: "Υπεύθυνος έργου «Κόπωση και προφίλ αποστολής»",
                  es: "Jefe de proyecto «Fatiga y perfil de misión»",
                  de: "Projektleiter „Ermüdung und Missionsprofil“",
                },
                {
                  en: "Specified, built and tested software tools for project tracking and data analysis",
                  fr: "Spécification, création et test d’outils informatiques de suivi de projet et d’analyse de données",
                  el: "Προδιαγραφή, ανάπτυξη και δοκιμή εργαλείων λογισμικού για παρακολούθηση έργων και ανάλυση δεδομένων",
                  es: "Especificación, desarrollo y prueba de herramientas informáticas de seguimiento de proyectos y análisis de datos",
                  de: "Spezifikation, Entwicklung und Test von Software für Projektverfolgung und Datenanalyse",
                },
                {
                  en: "Multi-ATA incident analysis, ATA 28 referent: decoded and validated flight data from airline and production aircraft",
                  fr: "Analyse d’incidents multi-ATA, référent ATA 28 : décodage et validation de données d’enregistreurs de vols commerciaux et de production",
                  el: "Ανάλυση συμβάντων σε πολλά κεφάλαια ATA, υπεύθυνος ATA 28: αποκωδικοποίηση και επικύρωση δεδομένων εμπορικών πτήσεων και πτήσεων παραγωγής",
                  es: "Análisis de incidentes multi-ATA, referente ATA 28: decodificación y validación de datos de vuelos comerciales y de producción",
                  de: "Vorfallanalyse über mehrere ATA-Kapitel, Referent ATA 28: Dekodierung und Validierung von Flugdaten aus Linien- und Produktionsflügen",
                },
                {
                  en: "Investigated incidents with design office, laboratory and test specialists",
                  fr: "Analyse d’incidents avec les spécialistes du bureau d’études, du laboratoire et des essais",
                  el: "Διερεύνηση συμβάντων με ειδικούς του γραφείου μελετών, του εργαστηρίου και των δοκιμών",
                  es: "Investigación de incidentes con especialistas de oficina técnica, laboratorio y ensayos",
                  de: "Vorfalluntersuchung mit Fachleuten aus Konstruktion, Labor und Versuch",
                },
              ],
            },
            {
              when: "2008–2009",
              title: {
                en: "Integrated logistics support and dependability consultant",
                fr: "Ingénieur consultant en soutien logistique intégré et sûreté de fonctionnement",
                el: "Σύμβουλος μηχανικός ολοκληρωμένης εφοδιαστικής υποστήριξης και αξιοπιστίας",
                es: "Ingeniero consultor en apoyo logístico integrado y fiabilidad",
                de: "Beratender Ingenieur für integrierte logistische Unterstützung und Zuverlässigkeit",
              },
              org: { en: "LGM, for Astrium", fr: "LGM, pour Astrium", el: "LGM, για την Astrium", es: "LGM, para Astrium", de: "LGM, für Astrium" },
              place: { en: "Toulouse", fr: "Toulouse", el: "Τουλούζη", es: "Toulouse", de: "Toulouse" },
              detail: {
                en: "Deployment of the TELCOMARSAT ground segment",
                fr: "Déploiement des moyens au sol TELCOMARSAT",
                el: "Ανάπτυξη του επίγειου τμήματος TELCOMARSAT",
                es: "Despliegue del segmento terreno TELCOMARSAT",
                de: "Aufbau des TELCOMARSAT-Bodensegments",
              },
              points: [
                {
                  en: "Functional analysis (SADT) and FMECA of a reference ground station",
                  fr: "Étude fonctionnelle (SADT) et AMDEC d’une station sol type",
                  el: "Λειτουργική ανάλυση (SADT) και FMECA ενός τυπικού επίγειου σταθμού",
                  es: "Análisis funcional (SADT) y AMFEC de una estación terrena tipo",
                  de: "Funktionsanalyse (SADT) und FMEA einer typischen Bodenstation",
                },
                {
                  en: "Wrote and validated the user documentation",
                  fr: "Rédaction et validation de la documentation utilisateur",
                  el: "Σύνταξη και επικύρωση της τεκμηρίωσης χρήστη",
                  es: "Redacción y validación de la documentación de usuario",
                  de: "Erstellung und Prüfung der Benutzerdokumentation",
                },
                {
                  en: "Wrote the training and maintenance plans and materials",
                  fr: "Rédaction des plans et supports de formation et de maintenance",
                  el: "Σύνταξη σχεδίων και υλικού εκπαίδευσης και συντήρησης",
                  es: "Redacción de los planes y materiales de formación y mantenimiento",
                  de: "Erstellung der Schulungs- und Wartungspläne und -unterlagen",
                },
              ],
            },
            {
              when: "2007–2008",
              title: { en: "Production support engineer", fr: "Ingénieur support production", el: "Μηχανικός υποστήριξης παραγωγής", es: "Ingeniero de soporte a producción", de: "Ingenieur Produktionsunterstützung" },
              org: {
                en: "SNECMA, turbine blade centre",
                fr: "SNECMA, CEI Aubes de turbines",
                el: "SNECMA, κέντρο πτερυγίων στροβίλου",
                es: "SNECMA, centro de álabes de turbina",
                de: "SNECMA, Kompetenzzentrum Turbinenschaufeln",
              },
              place: "Gennevilliers",
              detail: {
                en: "Interface between design office, quality, production and purchasing",
                fr: "Interface entre bureau d’études, qualité, production et achats",
                el: "Διασύνδεση γραφείου μελετών, ποιότητας, παραγωγής και προμηθειών",
                es: "Interfaz entre oficina técnica, calidad, producción y compras",
                de: "Schnittstelle zwischen Konstruktion, Qualität, Produktion und Einkauf",
              },
              points: [
                {
                  en: "Technical lead for non-conformities from external production",
                  fr: "Responsable technique, sanction des non-conformités de la production externe",
                  el: "Τεχνικός υπεύθυνος για τις μη συμμορφώσεις της εξωτερικής παραγωγής",
                  es: "Responsable técnico de las no conformidades de la producción externa",
                  de: "Technisch verantwortlich für Abweichungen aus der Fremdfertigung",
                },
                {
                  en: "Technical lead for industrialising rotor blades, nozzle guide vanes and components",
                  fr: "Responsable technique, industrialisation d’aubes mobiles, de distributeurs et de composants",
                  el: "Τεχνικός υπεύθυνος για την εκβιομηχάνιση κινητών πτερυγίων, ακροφυσίων και εξαρτημάτων",
                  es: "Responsable técnico de la industrialización de álabes móviles, distribuidores y componentes",
                  de: "Technisch verantwortlich für die Industrialisierung von Laufschaufeln, Leitapparaten und Bauteilen",
                },
                {
                  en: "Lessons learned, drawing reviews and continuous improvement of blade design",
                  fr: "Retour d’expérience, revues de liasses et amélioration continue de la définition des aubes",
                  el: "Αξιοποίηση εμπειρίας, έλεγχοι σχεδίων και συνεχής βελτίωση του σχεδιασμού των πτερυγίων",
                  es: "Retorno de experiencia, revisión de planos y mejora continua de la definición de los álabes",
                  de: "Erfahrungsrückfluss, Zeichnungsprüfungen und kontinuierliche Verbesserung der Schaufeldefinition",
                },
              ],
            },
            {
              when: "2006–2007",
              title: { en: "Equipment engineer", fr: "Ingénieur matériel", el: "Μηχανικός εξοπλισμού", es: "Ingeniero de equipos", de: "Ingenieur Betriebsmittel" },
              org: {
                en: "Sept Résine, a Eurovia subsidiary",
                fr: "Sept Résine, filiale d’Eurovia",
                el: "Sept Résine, θυγατρική της Eurovia",
                es: "Sept Résine, filial de Eurovia",
                de: "Sept Résine, Tochter von Eurovia",
              },
              place: "Gennevilliers",
              detail: {
                en: "Developing tools to apply resin floor coatings",
                fr: "Développement d’outils d’application de résines pour revêtements de sols",
                el: "Ανάπτυξη εργαλείων εφαρμογής ρητινών για επιστρώσεις δαπέδων",
                es: "Desarrollo de herramientas para aplicar resinas en revestimientos de suelos",
                de: "Entwicklung von Werkzeugen zum Auftragen von Harzbodenbeschichtungen",
              },
              points: [
                {
                  en: "Study on mechanising the work: tools, methods and related risks",
                  fr: "Étude sur la mécanisation des travaux : outils, méthodes et risques associés",
                  el: "Μελέτη μηχανοποίησης των εργασιών: εργαλεία, μέθοδοι και σχετικοί κίνδυνοι",
                  es: "Estudio sobre la mecanización de los trabajos: herramientas, métodos y riesgos asociados",
                  de: "Studie zur Mechanisierung der Arbeiten: Werkzeuge, Methoden und Risiken",
                },
                {
                  en: "Functional and technical specifications",
                  fr: "Cahiers des charges fonctionnels et techniques",
                  el: "Λειτουργικές και τεχνικές προδιαγραφές",
                  es: "Pliegos de condiciones funcionales y técnicos",
                  de: "Lasten- und Pflichtenhefte",
                },
                {
                  en: "Costing and prototyping with industrial suppliers",
                  fr: "Chiffrage et prototypage avec des fournisseurs industriels",
                  el: "Κοστολόγηση και κατασκευή πρωτοτύπων με βιομηχανικούς προμηθευτές",
                  es: "Presupuestos y prototipos con proveedores industriales",
                  de: "Kalkulation und Prototypenbau mit Industriezulieferern",
                },
              ],
            },
            {
              when: "2004–2005",
              title: {
                en: "Geometry and tolerance engineer, cab design office",
                fr: "Ingénieur calcul géométrie, support au BE cabines",
                el: "Μηχανικός γεωμετρίας και ανοχών, γραφείο μελετών καμπίνας",
                es: "Ingeniero de geometría y tolerancias, oficina técnica de cabinas",
                de: "Ingenieur Geometrie und Toleranzen, Fahrerhaus-Konstruktion",
              },
              org: "Renault Trucks / Volvo Trucks",
              place: { en: "Lyon and Gothenburg", fr: "Lyon et Göteborg", el: "Λυών και Γκέτεμποργκ", es: "Lyon y Gotemburgo", de: "Lyon und Göteborg" },
              detail: {
                en: "Gap year: 3 months in Lyon, 8 in Gothenburg",
                fr: "Année de césure : 3 mois à Lyon, 8 à Göteborg",
                el: "Έτος πρακτικής: 3 μήνες στη Λυών, 8 στο Γκέτεμποργκ",
                es: "Año de prácticas: 3 meses en Lyon, 8 en Gotemburgo",
                de: "Praxisjahr: 3 Monate in Lyon, 8 in Göteborg",
              },
              points: [
                {
                  en: "Analysed and calculated assembly tolerances",
                  fr: "Analyse et calcul de tolérances d’assemblage",
                  el: "Ανάλυση και υπολογισμός ανοχών συναρμολόγησης",
                  es: "Análisis y cálculo de tolerancias de ensamblaje",
                  de: "Analyse und Berechnung von Montagetoleranzen",
                },
                {
                  en: "Developed a working process compatible with Enovia and Catia V5",
                  fr: "Développement d’un processus de travail compatible avec Enovia et Catia V5",
                  el: "Ανάπτυξη διαδικασίας εργασίας συμβατής με Enovia και Catia V5",
                  es: "Desarrollo de un proceso de trabajo compatible con Enovia y Catia V5",
                  de: "Entwicklung eines mit Enovia und Catia V5 kompatiblen Arbeitsprozesses",
                },
              ],
            },
          ],
        },
      ],
      aside: [
        {
          type: "list",
          title: { en: "Education", fr: "Formation", el: "Σπουδές", es: "Formación", de: "Ausbildung" },
          items: [
            {
              en: "École Centrale de Lyon, general engineering degree (Master’s level), Industrial Engineering track, 2002–2006",
              fr: "École Centrale de Lyon, diplôme d’ingénieur généraliste, filière génie industriel, 2002–2006",
              el: "École Centrale de Lyon, δίπλωμα μηχανικού (επιπέδου Master), κατεύθυνση βιομηχανικής μηχανικής, 2002–2006",
              es: "École Centrale de Lyon, título de ingeniero generalista (nivel máster), especialidad en ingeniería industrial, 2002–2006",
              de: "École Centrale de Lyon, Diplom-Ingenieur (Masterniveau), Fachrichtung Industrial Engineering, 2002–2006",
            },
            {
              en: "Lycée Chaptal, Paris, preparatory classes for the engineering schools (PT*), 2000–2002",
              fr: "Lycée Chaptal, Paris, classes préparatoires aux grandes écoles, filière PT*, 2000–2002",
              el: "Lycée Chaptal, Παρίσι, προπαρασκευαστικές τάξεις για τις σχολές μηχανικών (PT*), 2000–2002",
              es: "Lycée Chaptal, París, clases preparatorias para las escuelas de ingeniería (PT*), 2000–2002",
              de: "Lycée Chaptal, Paris, Vorbereitungsklassen für die Ingenieurhochschulen (PT*), 2000–2002",
            },
            {
              en: "Scientific baccalauréat with highest honours, 2000",
              fr: "Baccalauréat scientifique, mention très bien, 2000",
              el: "Επιστημονικό baccalauréat με άριστα, 2000",
              es: "Bachillerato científico con mención sobresaliente, 2000",
              de: "Wissenschaftliches Abitur (Baccalauréat S) mit Auszeichnung, 2000",
            },
          ],
        },
        {
          type: "list",
          title: { en: "Further training", fr: "Formations complémentaires", el: "Πρόσθετη εκπαίδευση", es: "Formación complementaria", de: "Weiterbildung" },
          items: [
            {
              en: "Airbus training, configuration management tools ICC and ACC, 2013",
              fr: "Formation Airbus aux outils de gestion de configuration ICC et ACC, 2013",
              el: "Εκπαίδευση Airbus στα εργαλεία διαχείρισης διαμόρφωσης ICC και ACC, 2013",
              es: "Formación Airbus en las herramientas de gestión de la configuración ICC y ACC, 2013",
              de: "Airbus-Schulung zu den Konfigurationsmanagement-Werkzeugen ICC und ACC, 2013",
            },
            {
              en: "Airbus training, ATA 24, 28, 31 and 7x, 2010",
              fr: "Formations Airbus ATA 24, 28, 31 et 7x, 2010",
              el: "Εκπαίδευση Airbus, ATA 24, 28, 31 και 7x, 2010",
              es: "Formación Airbus, ATA 24, 28, 31 y 7x, 2010",
              de: "Airbus-Schulungen ATA 24, 28, 31 und 7x, 2010",
            },
            { en: "Catia V5, advanced course, 2008", fr: "Catia V5, perfectionnement, 2008", el: "Catia V5, προχωρημένο επίπεδο, 2008", es: "Catia V5, curso avanzado, 2008", de: "Catia V5, Aufbaukurs, 2008" },
            {
              en: "Swedish course, Gothenburg, 2005",
              fr: "Cours de suédois, Université populaire de Göteborg, 2005",
              el: "Μαθήματα σουηδικών, Γκέτεμποργκ, 2005",
              es: "Curso de sueco, Gotemburgo, 2005",
              de: "Schwedischkurs, Göteborg, 2005",
            },
            {
              en: "Language stay, Bauman Moscow State Technical University, 2004",
              fr: "Séjour linguistique, Université technique d’État Bauman, Moscou, 2004",
              el: "Γλωσσικό πρόγραμμα, Κρατικό Τεχνικό Πανεπιστήμιο Bauman, Μόσχα, 2004",
              es: "Estancia lingüística, Universidad Técnica Estatal Bauman, Moscú, 2004",
              de: "Sprachaufenthalt, Staatliche Technische Universität Bauman, Moskau, 2004",
            },
          ],
        },
        {
          type: "list",
          title: { en: "Tools", fr: "Outils", el: "Εργαλεία", es: "Herramientas", de: "Werkzeuge" },
          items: [
            { en: "CAD: Catia V5, SolidWorks, AutoCAD, Mecamaster", fr: "CAO : Catia V5, SolidWorks, AutoCAD, Mecamaster", el: "CAD: Catia V5, SolidWorks, AutoCAD, Mecamaster", es: "CAD: Catia V5, SolidWorks, AutoCAD, Mecamaster", de: "CAD: Catia V5, SolidWorks, AutoCAD, Mecamaster" },
            { en: "PDM / PLM: Enovia, Product Manager", fr: "PDM / PLM : Enovia, Product Manager", el: "PDM / PLM: Enovia, Product Manager", es: "PDM / PLM: Enovia, Product Manager", de: "PDM / PLM: Enovia, Product Manager" },
            {
              en: "Configuration management: ICC, ACC",
              fr: "Gestion de configuration : ICC, ACC",
              el: "Διαχείριση διαμόρφωσης: ICC, ACC",
              es: "Gestión de la configuración: ICC, ACC",
              de: "Konfigurationsmanagement: ICC, ACC",
            },
            {
              en: "Flight data (FDA, FDM, FOQA): Airfase, FDOAT, FlightScape, Visage",
              fr: "Données de vol (FDA, FDM, FOQA) : Airfase, FDOAT, FlightScape, Visage",
              el: "Δεδομένα πτήσης (FDA, FDM, FOQA): Airfase, FDOAT, FlightScape, Visage",
              es: "Datos de vuelo (FDA, FDM, FOQA): Airfase, FDOAT, FlightScape, Visage",
              de: "Flugdaten (FDA, FDM, FOQA): Airfase, FDOAT, FlightScape, Visage",
            },
            { en: "Programming: C#, Matlab, R", fr: "Langages : C#, Matlab, R", el: "Προγραμματισμός: C#, Matlab, R", es: "Programación: C#, Matlab, R", de: "Programmierung: C#, Matlab, R" },
            { en: "Database: SQL Server", fr: "Base de données : SQL Server", el: "Βάσεις δεδομένων: SQL Server", es: "Bases de datos: SQL Server", de: "Datenbank: SQL Server" },
            { en: "Office: Microsoft Office", fr: "Bureautique : Microsoft Office", el: "Γραφείο: Microsoft Office", es: "Ofimática: Microsoft Office", de: "Büro: Microsoft Office" },
          ],
        },
      ],
    },
  ],
};
