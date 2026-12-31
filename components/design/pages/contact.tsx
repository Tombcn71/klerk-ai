"use client";

import { Link } from "@/components/design/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { PublicSupport, supportHead } from "@/components/design/public-support";
function ContactPage() {
  return (
    <PublicSupport
      title="Een vraag? We denken graag mee."
      intro="Over Klerk op je website, een passend pakket of de mogelijkheden voor jouw organisatie."
    >
      <div className="contact-grid">
        <div className="contact-info">
          <Mail size={26} />
          <h2>Contact met Klerk</h2>
          <p>
            Mail ons via{" "}
            <a href="mailto:info@klerkai.nl" className="contact-email">
              info@klerkai.nl
            </a>
            .
          </p>
          <h2>Zelf proberen?</h2>
          <p>Meld je aan, vul je website-adres in en Klerk leert je bedrijf kennen.</p>
          <Link to="/aanmelden" className="button button-dark">
            Probeer 14 dagen gratis <ArrowUpRight size={16} />
          </Link>
          <Link to="/prijzen" className="text-link sector-pricing-link">
            Bekijk pakketten en prijsvragen <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </PublicSupport>
  );
}

export const Page = ContactPage;
