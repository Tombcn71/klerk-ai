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
          <p><strong>Je account.</strong> Maak je een account, dan bewaren we je naam, je e-mailadres en, als je er een kiest, je wachtwoord (onleesbaar opgeslagen). Log je in met Google of Microsoft, dan krijgen we van hen je naam, e-mailadres en profielfoto. Voor de veiligheid bewaren we bij elke login het IP-adres en het type browser. Nodig je een collega uit, dan bewaren we ook dat e-mailadres. Accountgegevens staan in onze database bij Neon in Frankfurt. Mails over je account versturen we via Resend.</p>
          <p><strong>Contactgegevens.</strong> Laat je je naam, e-mailadres of telefoonnummer achter, of mail je ons, dan gebruiken we die om contact met je op te nemen.</p>
        </section>
        <section>
          <h2>3. Waarvoor gebruiken we ze?</h2>
          <p>Alleen om de dienst te leveren, vragen te beantwoorden en contact met je op te nemen. Om je te helpen kunnen we als Klerk AI meekijken in je dashboard en daar instellingen voor je aanpassen. We verkopen geen gegevens en tonen geen advertenties.</p>
        </section>
        <section>
          <h2>4. Cookies en techniek</h2>
          <p>We gebruiken geen advertentie- of trackingcookies. Log je in, dan plaatsen we een cookie die je ingelogd houdt. Deze website draait op Vercel; daar worden technische gegevens zoals je IP-adres kort bewaard om de website veilig en beschikbaar te houden.</p>
        </section>
        <section>
          <h2>5. Hoe lang bewaren we gegevens?</h2>
          <p>Niet langer dan nodig is voor het doel waarvoor je ze hebt gegeven.</p>
        </section>
        <section>
          <h2>6. Agenda-koppeling (Google en Microsoft)</h2>
          <p>Koppel je als ondernemer je Google- of Outlook-agenda, dan gebruiken we alleen je beschikbaarheid (wanneer je bezet bent, zonder titels of details) en het aanmaken van afspraken in jouw agenda. Een afspraak van een bezoeker komt met naam, onderwerp en tijd in jouw agenda te staan. We lezen of bewaren geen andere agenda-inhoud. Van je gekoppelde account bewaren we het e-mailadres, zodat je in het dashboard ziet welke agenda gekoppeld is.</p>
          <p>Om tijden te kunnen voorstellen, sturen we je vrije tijden (alleen dag en tijd) naar onze AI-leverancier Anthropic, die het antwoord in de chat opstelt. Bezoekers van je website zien de voorgestelde tijden.</p>
          <p><strong>Beveiliging.</strong> Alle gegevens gaan via een versleutelde verbinding (HTTPS/TLS). Je toegangssleutel bewaren we versleuteld (AES-256) in onze database. Alleen jij en de collega&apos;s die je zelf uitnodigt kunnen de koppeling beheren, na inloggen.</p>
          <p><strong>Bewaren en verwijderen.</strong> Je bezette tijden vragen we op het moment zelf op en bewaren we niet. Je toegangssleutel en het e-mailadres van je gekoppelde account bewaren we zolang de koppeling bestaat. Klik je in het dashboard bij Koppelingen op Agenda ontkoppelen, dan verwijderen we ze direct. Je kunt verwijdering ook aanvragen via <a href="mailto:info@klerkai.nl">info@klerkai.nl</a>; dan doen we het binnen 30 dagen. De toegang intrekken kan ook in je Google- of Microsoft-account.</p>
          <p><strong>Met wie we delen.</strong> Alleen met de leveranciers die nodig zijn om de koppeling te laten werken: Vercel (hosting), Neon (database, in Frankfurt) en Anthropic (alleen je vrije tijden, voor het antwoord in de chat). Verder delen we deze gegevens met niemand. We verkopen ze niet en gebruiken ze niet voor advertenties of het trainen van AI-modellen. Het gebruik en de overdracht van informatie die we van Google-API&apos;s ontvangen volgt het Google API Services User Data Policy, inclusief de Limited Use-vereisten. Alleen mensen bij Klerk AI die dat nodig hebben voor ondersteuning kunnen erbij, nooit om je agenda te lezen.</p>
          <p lang="en">The use of raw or derived user data received from Workspace APIs will adhere to the Google User Data Policy, including the Limited Use requirements.</p>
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
