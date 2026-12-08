import { site } from "@/lib/site";

const areaServed = [
  { "@type": "City", name: "Lisbon", containedInPlace: { "@type": "Country", name: "Portugal" } },
  { "@type": "City", name: "Verona", containedInPlace: { "@type": "Country", name: "Italy" } },
];

export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${site.url}/#person`,
        name: site.name,
        jobTitle: site.role,
        url: site.url,
        email: site.email,
        image: `${site.url}/work/velvet.jpg`,
        knowsAbout: ["Web Design", "Web Development", "UX Design", "UI Design", "Design Thinking"],
        sameAs: [site.linkedin, site.github],
        worksFor: { "@id": `${site.url}/#business` },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${site.url}/#business`,
        name: site.brand,
        description: "Custom websites for restaurants, hotels, professional studios, gyms and brands.",
        url: site.url,
        email: site.email,
        image: `${site.url}/work/velvet.jpg`,
        founder: { "@id": `${site.url}/#person` },
        areaServed,
        availableLanguage: ["it", "en", "pt", "es", "de"],
        sameAs: [site.linkedin, site.github],
      },
    ],
  };

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  );
}
