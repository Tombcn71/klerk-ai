"use client";

import { Link } from "@/components/design/link";
import { PublicSupport, supportHead } from "@/components/design/public-support";

function PrivacyPage() {
  return (
    <PublicSupport
      title="Privacyverklaring"
      intro="Duidelijkheid over je gegevens en over de diensten die deze website ondersteunen."
      legal
    >
      <article className="legal-copy">
        <section>
          <h2>1. Wie is verantwoordelijk?</h2>
          <p>Klerk AI is verantwoordelijk voor de verwerking van persoonsgegevens via deze website. Klerk AI is een handelsnaam van Thomas Balthasar van Reijn, Calle Riera Blanca 196, 6º 4ª, 08902 L’Hospitalet de Llobregat (Barcelona), Spanje. NIF: X6057414L. Je bereikt ons via <a href="mailto:info@klerkai.nl">info@klerkai.nl</a> of de <Link to="/contact">contactpagina</Link>.</p>
        </section>
        <section>
          <h2>2. Welke gegevens verwerken we?</h2>
          <p><strong>Je website-adres.</strong> Vul je een website-adres in, dan lezen we de openbare informatie van die website om er een demo van te maken. We bewaren die demo zodat je er een link naar kunt delen.</p>
          <p><strong>Gesprekken.</strong> Berichten die je in een chat typt of inspreekt, verwerken we om een antwoord te geven. Daarvoor sturen we de tekst naar onze AI-leverancier.</p>
          <p><strong>Contactgegevens.</strong> Laat je je naam, e-mailadres of telefoonnummer achter, of mail je ons, dan gebruiken we die om contact met je op te nemen.</p>
        </section>
        <section>
          <h2>3. Waarvoor gebruiken we ze?</h2>
          <p>Alleen om de dienst te leveren, vragen te beantwoorden en contact met je op te nemen. We verkopen geen gegevens en tonen geen advertenties.</p>
        </section>
        <section>
          <h2>4. Cookies en techniek</h2>
          <p>We gebruiken geen advertentie- of trackingcookies. Deze website draait op Vercel; daar worden technische gegevens zoals je IP-adres kort bewaard om de website veilig en beschikbaar te houden.</p>
        </section>
        <section>
          <h2>5. Hoe lang bewaren we gegevens?</h2>
          <p>Niet langer dan nodig is voor het doel waarvoor je ze hebt gegeven.</p>
        </section>
        <section>
          <h2>6. Agenda-koppeling (Google en Microsoft)</h2>
          <p>Koppel je als ondernemer je Google- of Outlook-agenda, dan gebruiken we alleen je beschikbaarheid (wanneer je bezet bent, zonder titels of details) en het aanmaken van afspraken in jouw agenda. Een afspraak van een bezoeker komt met naam, onderwerp en tijd in jouw agenda te staan. We lezen of bewaren geen andere agenda-inhoud. Van je gekoppelde account bewaren we het e-mailadres, zodat je in het dashboard ziet welke agenda gekoppeld is.</p>
          <p>Om tijden te kunnen voorstellen, sturen we je vrije tijden (alleen dag en tijd) naar onze AI-leverancier Anthropic, die het antwoord in de chat opstelt. Bezoekers van je website zien de voorgestelde tijden.</p>
          <p>Je toegangssleutel bewaren we versleuteld. Je kunt de koppeling altijd verbreken in het dashboard; dan verwijderen we de sleutel direct. Je kunt de toegang ook intrekken in je Google- of Microsoft-account.</p>
          <p>Verder delen we deze gegevens met niemand. We verkopen ze niet en gebruiken ze niet voor advertenties of het trainen van AI-modellen. Het gebruik en de overdracht van informatie die we van Google-API&apos;s ontvangen volgt het Google API Services User Data Policy, inclusief de Limited Use-vereisten. Alleen mensen bij Klerk AI die dat nodig hebben voor ondersteuning kunnen erbij, nooit om je agenda te lezen.</p>
        </section>
        <section>
          <h2>7. Je rechten</h2>
          <p>Je kunt ons vragen om inzage in, correctie van of verwijdering van je gegevens. Mail naar <a href="mailto:info@klerkai.nl">info@klerkai.nl</a>. Ben je het niet eens met hoe we met je gegevens omgaan, dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens.</p>
        </section>
      </article>
    </PublicSupport>
  );
}

export const Page = PrivacyPage;
