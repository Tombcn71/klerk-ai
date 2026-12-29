export const sectorPages = {
  administratiekantoren: {
    name: "Administratiekantoren",
    title: "Meer aandacht voor je klanten.",
    emphasis: "Je website helpt alvast mee.",
    description:
      "Van vragen over je dienstverlening tot een eerste kennismaking. Klerk helpt bezoekers op je website, terwijl jij aandacht hebt voor hun administratie.",
    question: "Welke documenten neem ik mee voor een kennismaking?",
    answer:
      "Op deze website vragen we je om een korte omschrijving van je bedrijf en je huidige administratiepakket. De adviseur bespreekt met je wat verder nodig is. Zal ik je helpen een kennismaking aan te vragen?",
    examples: [
      [
        "Duidelijkheid over documenten",
        "Laat bezoekers zien welke informatie ze volgens jouw werkwijze moeten voorbereiden.",
      ],
      [
        "Een passende kennismaking",
        "Verzamel bedrijfsnaam, contactgegevens en de hulpvraag voor een eerste gesprek.",
      ],
      [
        "Je diensten toegelicht",
        "Beantwoord vragen over boekhouding, salarisadministratie en de manier waarop jouw kantoor werkt.",
      ],
    ],
    intake: [
      { from: "klerk", text: "Hoi, ik ben Klerk, de slimme assistent van dit kantoor. Ik help je met vragen over administratie en plan een kennismaking. Wat kan ik voor je doen?" },
      { from: "visitor", text: "Hoi, ik ben net een eenmanszaak gestart. Kunnen jullie mijn administratie doen?" },
      { from: "klerk", text: "Gefeliciteerd met je start! Daar helpt het kantoor graag bij. Zodat ik je goed kan doorverbinden heb ik een paar korte vragen. Wat voor werk doe je?" },
      { from: "visitor", text: "Ik ben grafisch ontwerper." },
      { from: "klerk", text: "Dank je. Wat wil je het liefst uitbesteden: de boekhouding, de btw-aangifte of allebei?" },
      { from: "visitor", text: "Boekhouding en btw." },
      { from: "klerk", text: "Dan plan ik graag een kennismaking met een adviseur. Daarvoor heb ik nog een paar gegevens van je nodig." },
      { from: "visitor", text: "Mark de Vries, mark.devries@gmail.com, 06 12345678", form: [["Volledige naam", "Mark de Vries"], ["E-mailadres", "mark.devries@gmail.com"], ["Telefoonnummer", "06 12345678"]] },
      { from: "klerk", text: "Bedankt Mark! Ik heb je aanvraag doorgegeven. Het kantoor neemt snel contact met je op om een moment voor de kennismaking af te spreken." },
    ],
    lead: {
      title: "Nieuwe kennismakingsaanvraag",
      rows: [
        ["Naam", "Mark de Vries"],
        ["Onderneming", "Eenmanszaak · grafisch ontwerper"],
        ["Hulpvraag", "Boekhouding en btw"],
        ["Contact", "mark.devries@gmail.com"],
      ],
      status: "Doorgegeven aan het kantoor",
    },
    boundary:
      "Klerk geeft uitleg vanuit jouw informatie. Persoonlijk fiscaal of financieel advies blijft bij jouw medewerkers.",
  },
  adviesbureaus: {
    name: "Adviesbureaus",
    title: "Laat je expertise het werk doen.",
    emphasis: "Klerk vangt de eerste vragen op.",
    description:
      "Voor organisatie-, bedrijfs- en HR-advies. Help websitebezoekers begrijpen wat je doet en begeleid hen naar een kennismakingsaanvraag.",
    question: "Kunnen jullie helpen bij het verbeteren van onze werkprocessen?",
    answer:
      "Het bureau biedt procesadvies aan. Tijdens een kennismaking bespreekt een adviseur de situatie en jullie doelen. Wil je je vraag en contactgegevens achterlaten?",
    examples: [
      [
        "Je expertise begrijpelijk",
        "Leg diensten en trajecten uit met de informatie die jouw bureau beschikbaar stelt.",
      ],
      [
        "Een goed voorbereid gesprek",
        "Verzamel de uitdaging, het type organisatie en de contactgegevens van een geïnteresseerde bezoeker.",
      ],
      [
        "Van interesse naar aanvraag",
        "Help bezoekers een kennismaking of voorstel aan te vragen, zonder direct een oplossing te beloven.",
      ],
    ],
    intake: [
      { from: "klerk", text: "Hoi, ik ben Klerk, de slimme assistent van dit adviesbureau. Ik beantwoord je vragen en regel een eerste gesprek met een adviseur. Waar kan ik je mee helpen?" },
      { from: "visitor", text: "Hallo, we willen onze werkprocessen verbeteren. Kunnen jullie ons helpen?" },
      { from: "klerk", text: "Dat bespreekt een adviseur graag met je. Zodat het gesprek goed voorbereid is, heb ik een paar vragen. Wat voor organisatie hebben jullie?" },
      { from: "visitor", text: "Een technisch installatiebedrijf met zestig medewerkers." },
      { from: "klerk", text: "Duidelijk. Waar lopen jullie nu het meest tegenaan?" },
      { from: "visitor", text: "Planning en overdracht tussen afdelingen gaan vaak mis." },
      { from: "klerk", text: "Dank je. Daarvoor heb ik nog een paar gegevens van je nodig." },
      { from: "visitor", text: "Sanne Bakker, sanne.bakker@outlook.com, 06 23456789", form: [["Volledige naam", "Sanne Bakker"], ["E-mailadres", "sanne.bakker@outlook.com"], ["Telefoonnummer", "06 23456789"]] },
      { from: "klerk", text: "Bedankt Sanne! Ik heb je vraag doorgegeven. Een adviseur neemt snel contact met je op en gaat graag met je aan de slag om jullie processen soepeler te laten lopen." },
    ],
    lead: {
      title: "Nieuwe kennismakingsaanvraag",
      rows: [
        ["Naam", "Sanne Bakker"],
        ["Organisatie", "Installatiebedrijf · 60 medewerkers"],
        ["Uitdaging", "Planning en overdracht tussen afdelingen"],
        ["Contact", "sanne.bakker@outlook.com"],
      ],
      status: "Doorgegeven aan een adviseur",
    },
    boundary:
      "Klerk maakt je dienstverlening toegankelijk. De analyse, het advies en de uiteindelijke offerte blijven bij jouw adviseurs.",
  },
  opleidingsinstituten: {
    name: "Opleidingsinstituten",
    title: "Help bezoekers hun volgende stap kiezen.",
    emphasis: "Ook buiten de lesuren.",
    description:
      "Geef toekomstige cursisten en werkgevers duidelijkheid over je opleidingen. Klerk beantwoordt eerste vragen en helpt een informatie- of inschrijvingsaanvraag voorbereiden.",
    question: "Kan ik deze opleiding combineren met mijn werk?",
    answer:
      "Je kunt kiezen voor een deeltijdopleiding met avondlessen. De opleidingsadviseur kan met je bespreken welke vorm past. Voor welke opleiding wil je meer informatie?",
    examples: [
      [
        "Opleidingen uitgelegd",
        "Beantwoord vragen over lesvormen, duur en toelating op basis van jouw opleidingsinformatie.",
      ],
      [
        "Van oriëntatie naar contact",
        "Verzamel de gewenste opleiding en contactgegevens voor een gesprek met een opleidingsadviseur.",
      ],
      [
        "Ook voor bedrijfstrainingen",
        "Laat werkgevers hun leerdoel en groepsgrootte doorgeven voor een gerichte aanvraag.",
      ],
    ],
    intake: [
      { from: "klerk", text: "Hoi, ik ben Klerk, de slimme assistent van dit opleidingsinstituut. Ik help je kiezen en regel je aanmelding. Waar ben je naar op zoek?" },
      { from: "visitor", text: "Ik wil graag meer weten over de opleiding projectmanagement. Kan ik die combineren met mijn werk?" },
      { from: "klerk", text: "Goed dat je het vraagt. De opleidingsadviseur bespreekt met je welke vorm past. Om je goed te kunnen helpen heb ik een paar vragen. Hoeveel uur werk je per week?" },
      { from: "visitor", text: "Ik werk fulltime, dus het liefst in de avond." },
      { from: "klerk", text: "Duidelijk. Wil je een opleiding voor jezelf, of zoek je een training voor je team?" },
      { from: "visitor", text: "Voor mezelf." },
      { from: "klerk", text: "Daarvoor heb ik nog een paar gegevens van je nodig." },
      { from: "visitor", text: "Ahmed Yilmaz, ahmed.yilmaz@gmail.com, 06 34567890", form: [["Volledige naam", "Ahmed Yilmaz"], ["E-mailadres", "ahmed.yilmaz@gmail.com"], ["Telefoonnummer", "06 34567890"]] },
      { from: "klerk", text: "Bedankt Ahmed! Ik heb je aanvraag doorgegeven. De opleidingsadviseur neemt snel contact met je op en vertelt je alles over de avondlessen en jouw mogelijkheden." },
    ],
    lead: {
      title: "Nieuwe informatieaanvraag",
      rows: [
        ["Naam", "Ahmed Yilmaz"],
        ["Opleiding", "Projectmanagement"],
        ["Voorkeur", "Avondlessen naast fulltime werk"],
        ["Contact", "ahmed.yilmaz@gmail.com"],
      ],
      status: "Doorgegeven aan de opleidingsadviseur",
    },
    boundary:
      "Klerk helpt bij de oriëntatie. Je instituut bevestigt toelating, actuele beschikbaarheid en de definitieve inschrijving.",
  },
  makelaars: {
    name: "Makelaars",
    title: "Elke woningzoeker krijgt direct antwoord.",
    emphasis: "Ook als je op bezichtiging bent.",
    description:
      "Bezoekers die willen weten wat hun woning waard is of een bezichtiging willen, krijgen direct antwoord. Klerk beantwoordt vragen over je werkwijze en tarieven en plant een afspraak in je agenda.",
    question: "Wat kost het om mijn woning te laten verkopen?",
    answer:
      "Het kantoor werkt met een vast tarief of een percentage, dat staat op de tarievenpagina. Wil je dat een makelaar je woning vrijblijvend komt waarderen?",
    examples: [
      ["Een waardebepaling plannen", "Laat verkopers een moment kiezen voor een vrijblijvende waardebepaling, direct in jouw agenda."],
      ["Bezichtigingen inplannen", "Bezoekers kiezen zelf een tijd die past, ook 's avonds en in het weekend."],
      ["Je werkwijze en tarieven uitgelegd", "Beantwoord vragen over verkoop, aankoop en kosten met de informatie die jouw kantoor beschikbaar stelt."],
    ],
    intake: [
      { from: "klerk", text: "Hoi, ik ben Klerk, de slimme assistent van dit makelaarskantoor. Ik beantwoord je vragen en plan een afspraak. Waar kan ik je mee helpen?" },
      { from: "visitor", text: "Ik wil mijn huis verkopen. Kunnen jullie komen kijken wat het waard is?" },
      { from: "klerk", text: "Zeker, dat doen we vrijblijvend. Welke tijd past je het best?" },
      { from: "visitor", text: "Donderdag 13:00." },
      { from: "klerk", text: "Top! Dan heb ik nog een paar gegevens van je nodig om de afspraak te bevestigen." },
      { from: "visitor", text: "Lisa van den Berg, lisa@voorbeeld.nl, 06 23456789", form: [["Volledige naam", "Lisa van den Berg"], ["E-mailadres", "lisa@voorbeeld.nl"], ["Telefoonnummer", "06 23456789"]] },
      { from: "klerk", text: "Bedankt Lisa! De afspraak staat in de agenda van het kantoor. Je krijgt een bevestiging per e-mail.", calendar: "Donderdag 13:00" },
    ],
    lead: {
      title: "Nieuwe afspraak: waardebepaling",
      rows: [
        ["Naam", "Lisa van den Berg"],
        ["Wens", "Woning laten waarderen"],
        ["Afspraak", "Donderdag 13:00"],
        ["Contact", "lisa@voorbeeld.nl"],
      ],
      status: "Staat in je agenda",
    },
    boundary:
      "Klerk geeft uitleg en plant afspraken. De waardebepaling en het advies blijven bij jouw makelaars.",
  },
  coaches: {
    name: "Coaches en loopbaanadviseurs",
    title: "Van interesse naar een eerste gesprek.",
    emphasis: "Zonder heen-en-weer mailen.",
    description:
      "Wie nadenkt over coaching of een nieuwe loopbaanstap, wil snel weten wat je doet en wat het kost. Klerk beantwoordt vragen over je trajecten en plant een kennismaking in je agenda.",
    question: "Hoe werkt een coachtraject en wat kost het?",
    answer:
      "Een traject begint met een gratis kennismaking van een half uur. Daarna kies je een pakket, de prijzen staan op de tarievenpagina. Zal ik een kennismaking voor je inplannen?",
    examples: [
      ["Een kennismaking plannen", "Bezoekers kiezen zelf een moment dat jou past. De afspraak staat direct in je agenda."],
      ["Je trajecten uitgelegd", "Beantwoord vragen over aanpak, duur en pakketprijzen met jouw eigen informatie."],
      ["Een goed begin", "Klerk verzamelt de naam en contactgegevens, zodat je het gesprek zelf kunt voeren."],
    ],
    intake: [
      { from: "klerk", text: "Hoi, ik ben Klerk, de slimme assistent van deze praktijk. Ik beantwoord je vragen en plan een kennismaking. Waar kan ik je mee helpen?" },
      { from: "visitor", text: "Ik denk erover om van baan te veranderen. Wat kost een loopbaantraject?" },
      { from: "klerk", text: "Een traject van drie sessies kost € 495. Wil je eerst vrijblijvend kennismaken?" },
      { from: "visitor", text: "Ja graag." },
      { from: "klerk", text: "Mooi. Welk moment past je het best?" },
      { from: "visitor", text: "Dinsdag 09:00." },
      { from: "klerk", text: "Top! Dan heb ik nog een paar gegevens van je nodig om de afspraak te bevestigen." },
      { from: "visitor", text: "Sanne Bakker, sanne@voorbeeld.nl, 06 12345678", form: [["Volledige naam", "Sanne Bakker"], ["E-mailadres", "sanne@voorbeeld.nl"], ["Telefoonnummer", "06 12345678"]] },
      { from: "klerk", text: "Bedankt Sanne! De kennismaking staat in de agenda. Je krijgt een bevestiging per e-mail.", calendar: "Dinsdag 09:00" },
    ],
    lead: {
      title: "Nieuwe afspraak: kennismaking",
      rows: [
        ["Naam", "Sanne Bakker"],
        ["Wens", "Loopbaantraject"],
        ["Afspraak", "Dinsdag 09:00"],
        ["Contact", "sanne@voorbeeld.nl"],
      ],
      status: "Staat in je agenda",
    },
    boundary:
      "Klerk beantwoordt vragen over je aanbod en plant het eerste gesprek. De coaching zelf doe jij.",
  },
  "financieel-adviseurs": {
    name: "Hypotheek- en financieel adviseurs",
    title: "Afspraken plannen, zonder te bellen.",
    emphasis: "Ook buiten kantoortijd.",
    description:
      "Wie een hypotheek of financieel advies zoekt, wil snel een afspraak. Klerk beantwoordt vragen over je werkwijze en kosten en plant het eerste gesprek in je agenda. Over iemands financiën vraagt Klerk niets.",
    question: "Hoe werkt een gesprek met een hypotheekadviseur?",
    answer:
      "Het eerste gesprek is vrijblijvend en duurt ongeveer een uur. De adviseur bespreekt met je jouw situatie en wensen. Zal ik een afspraak voor je inplannen?",
    examples: [
      ["Een eerste gesprek plannen", "Bezoekers kiezen zelf een tijd, ook 's avonds. De afspraak staat direct in je agenda."],
      ["Je werkwijze en kosten uitgelegd", "Beantwoord vragen over hoe een gesprek werkt en wat het kost met jouw eigen informatie."],
      ["Alleen wat nodig is", "Klerk vraagt naam en contactgegevens, en niets over inkomen of schulden. Dat bespreek je zelf."],
    ],
    intake: [
      { from: "klerk", text: "Hoi, ik ben Klerk, de slimme assistent van dit adviesbureau. Ik beantwoord je vragen en plan een gesprek met een adviseur. Waar kan ik je mee helpen?" },
      { from: "visitor", text: "Ik wil een huis kopen. Kan ik een gesprek over een hypotheek inplannen?" },
      { from: "klerk", text: "Zeker. Het eerste gesprek is vrijblijvend. Welk moment past je het best?" },
      { from: "visitor", text: "Vrijdag 10:30." },
      { from: "klerk", text: "Top! Dan heb ik nog een paar gegevens van je nodig om de afspraak te bevestigen." },
      { from: "visitor", text: "Ahmed Yilmaz, ahmed@voorbeeld.nl, 06 87654321", form: [["Volledige naam", "Ahmed Yilmaz"], ["E-mailadres", "ahmed@voorbeeld.nl"], ["Telefoonnummer", "06 87654321"]] },
      { from: "klerk", text: "Bedankt Ahmed! De afspraak staat in de agenda van de adviseur. Je krijgt een bevestiging per e-mail.", calendar: "Vrijdag 10:30" },
    ],
    lead: {
      title: "Nieuwe afspraak: oriënterend gesprek",
      rows: [
        ["Naam", "Ahmed Yilmaz"],
        ["Wens", "Hypotheek voor een koopwoning"],
        ["Afspraak", "Vrijdag 10:30"],
        ["Contact", "ahmed@voorbeeld.nl"],
      ],
      status: "Staat in je agenda",
    },
    boundary:
      "Klerk plant het gesprek en geeft uitleg over je werkwijze. Advies over hypotheek en financiën blijft bij jouw adviseurs.",
  },
} as const;

export type SectorKey = keyof typeof sectorPages;
export function sectorHead(key: SectorKey) {
  const data = sectorPages[key];
  return {
    meta: [
      { title: `Klerk voor ${data.name.toLowerCase()} — Klerk AI` },
      { name: "description", content: data.description },
      { property: "og:title", content: `Klerk voor ${data.name.toLowerCase()}` },
      { property: "og:description", content: data.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

/** `form`: the visitor fills in a small form instead of typing; `calendar`: a card to add the appointment to the calendar. */
export type IntakeTurn = {
  from: "visitor" | "klerk";
  text: string;
  form?: readonly (readonly [string, string])[];
  calendar?: string;
};
