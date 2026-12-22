import type { Metadata } from "next";
import { PROFIL_LINKEDIN } from "@/lib/config";
import { TitrePage } from "@/components/vitrine/TitrePage";

export const metadata: Metadata = {
  title: "Mentions légales et confidentialité",
  description: "Éditeur, hébergeur, données personnelles et cookies du site de Paul Girardeau.",
  alternates: { canonical: "/mentions-legales" },
};

// Coordonnées de l'hébergeur : à revérifier sur vercel.com (pages Legal et Privacy) si elles changent.
const HEBERGEUR = {
  nom: "Vercel Inc.",
  adresse: "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
  telephone: "+1 559 288 7060",
  site: "https://vercel.com",
  contactDonnees: "privacy@vercel.com",
};

const lien = "font-medium text-marque underline underline-offset-2 hover:no-underline";

function Bloc({ titre, id, children }: { titre: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 space-y-3">
      <h2 className="border-b border-rule pb-1.5 text-xl font-semibold text-titre">{titre}</h2>
      <div className="max-w-[68ch] space-y-3 leading-relaxed text-ink-2">{children}</div>
    </section>
  );
}

function SousTitre({ children }: { children: React.ReactNode }) {
  return <h3 className="pt-2 font-semibold text-ink">{children}</h3>;
}

export default function MentionsLegalesPage() {
  return (
    <article className="space-y-10">
      <TitrePage>Mentions légales et confidentialité</TitrePage>

      <Bloc titre="Éditeur">
        <p>
          Ce site est le site personnel de Paul Girardeau, qui l&apos;édite à titre non professionnel et sans but commercial, et en
          est le directeur de la publication. Comme le permet l&apos;article 6 de la loi pour la confiance dans l&apos;économie
          numérique (LCEN) aux personnes éditant à titre non professionnel, ses coordonnées personnelles ne sont pas publiées ;
          elles ont été communiquées à l&apos;hébergeur.
        </p>
      </Bloc>

      <Bloc titre="Hébergeur">
        <p>
          {HEBERGEUR.nom}, {HEBERGEUR.adresse}. Téléphone : {HEBERGEUR.telephone}.{" "}
          <a href={HEBERGEUR.site} className={lien}>vercel.com</a>
        </p>
      </Bloc>

      <Bloc titre="Contenus">
        <p>
          Les articles expriment une opinion personnelle. Ils n&apos;engagent aucun employeur ni aucune autre organisation et ne
          constituent pas un conseil juridique. Ils ne contiennent aucune information relative à des clients ou à des missions.
        </p>
        <p>Les textes sont ceux de l&apos;auteur, sauf citations, toujours accompagnées de leur source. Leur reprise est libre avec un lien vers l&apos;article.</p>
      </Bloc>

      <Bloc titre="Données personnelles et cookies" id="donnees-personnelles">
        <p>
          Ce site ne vous demande aucune information : pas de formulaire, pas de compte visiteur, pas de lettre d&apos;information.
          Il n&apos;utilise ni mesure d&apos;audience, ni publicité, ni bouton de réseau social, ni vidéo ou carte intégrée. Les polices
          de caractères sont servies par le site lui-même.
        </p>

        <SousTitre>Journaux techniques de l&apos;hébergeur</SousTitre>
        <p>
          Comme tout site, celui-ci est servi par un hébergeur qui enregistre, à chaque page demandée, votre adresse IP, la date et
          l&apos;heure, la page consultée, la page d&apos;origine et le type de navigateur.
        </p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-marque">
          <li><strong className="font-semibold text-ink">Pourquoi</strong> : afficher les pages, assurer la sécurité du site et bloquer les usages abusifs.</li>
          <li><strong className="font-semibold text-ink">Base légale</strong> : l&apos;intérêt légitime de l&apos;éditeur à faire fonctionner et à protéger son site (article 6.1.f du RGPD).</li>
          <li><strong className="font-semibold text-ink">Durée</strong> : la durée courte fixée par Vercel pour ses journaux d&apos;exploitation. L&apos;éditeur ne les exporte ni ne les conserve.</li>
          <li><strong className="font-semibold text-ink">Qui y a accès</strong> : Vercel, en tant qu&apos;hébergeur, et l&apos;éditeur depuis son tableau de bord d&apos;hébergement. Personne d&apos;autre.</li>
          <li>
            <strong className="font-semibold text-ink">Hors de l&apos;Union européenne</strong> : Vercel est une société américaine et ces journaux peuvent être
            traités aux États-Unis. Ce transfert repose sur l&apos;adhésion de Vercel au cadre de protection des données UE–États-Unis
            (Data Privacy Framework) et sur les clauses contractuelles types de la Commission européenne.
          </li>
        </ul>

        <SousTitre>Images hébergées ailleurs</SousTitre>
        <p>
          Si un article affiche une image hébergée sur un autre site, votre navigateur la télécharge directement auprès de ce site,
          qui reçoit alors votre adresse IP, comme pour toute page web.
        </p>
        <p>
          Les boutons de partage des articles sont de simples liens : LinkedIn et WhatsApp ne reçoivent rien tant que vous ne
          cliquez pas dessus.
        </p>

        <SousTitre>Cookies</SousTitre>
        <p>
          Les pages publiques ne déposent aucun cookie. Un seul cookie existe sur ce site : <code>radar_session</code>, déposé
          uniquement quand l&apos;éditeur se connecte à son espace privé, pour garder sa session ouverte pendant 30 jours. Il est
          strictement nécessaire à ce service et n&apos;est pas soumis à consentement ; c&apos;est pourquoi le site n&apos;affiche pas de
          bandeau cookies.
        </p>

        <SousTitre>Vos droits</SousTitre>
        <p>
          Vous pouvez demander l&apos;accès à vos données, leur rectification, leur effacement, la limitation de leur traitement, ou
          vous opposer à celui-ci. Écrivez à l&apos;éditeur par message sur{" "}
          {PROFIL_LINKEDIN ? <a href={PROFIL_LINKEDIN} className={lien}>son profil LinkedIn</a> : "son profil LinkedIn (Paul Girardeau)"} ;
          comme les journaux sont détenus par l&apos;hébergeur, il transmettra votre demande à Vercel. Vous pouvez aussi écrire
          directement à Vercel : <a href={`mailto:${HEBERGEUR.contactDonnees}`} className={lien}>{HEBERGEUR.contactDonnees}</a>. Une
          réponse vous est apportée dans un délai d&apos;un mois.
        </p>
        <p>
          Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL :{" "}
          <a href="https://www.cnil.fr/fr/plaintes" className={lien}>cnil.fr/fr/plaintes</a>, ou 3 place de Fontenoy, TSA 80715,
          75334 Paris Cedex 07.
        </p>
      </Bloc>
    </article>
  );
}
