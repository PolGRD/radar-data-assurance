"""Mise à jour automatique des échéances de la frise réglementaire (ADR 0009).

Chaque jour, pour chaque échéance de la base Échéances :
1. Statut du jour : « À venir » ou « Reportée » passe à « En vigueur » quand la date est atteinte.
2. Surveillance EUR-Lex : si la « Source officielle » désigne un texte européen (ELI ou CELEX),
   on demande à la base CELLAR de l'Office des publications quels actes le modifient ou, pour une
   proposition, l'adoptent. Un acte inconnu jusque-là passe l'échéance « À vérifier » et remplit « Alerte ».
   Le premier passage mémorise les actes existants sans alerter.
3. L'alerte s'efface d'elle-même quand Paul a corrigé l'échéance et quitté « À vérifier ».

Le code ne change jamais une date : l'article précis qui fixe une étape n'est pas dans les métadonnées
d'EUR-Lex, la nouvelle date reste saisie par Paul.
"""

from __future__ import annotations

import html
import re
from dataclasses import dataclass
from datetime import date

import requests

import notion as n
from digest import SITE, Message

ECHEANCES = "4f13f344-aea7-4a81-aba6-f5a14b21e09b"
SPARQL = "https://publications.europa.eu/webapi/rdf/sparql"
AUCUN = "aucun"
PASSENT_EN_VIGUEUR = ("À venir", "Reportée")
A_VERIFIER = "À vérifier"

# Types d'actes ELI et lettre du CELEX correspondante (secteur 3, législation).
_LETTRE_ELI = {"reg": "R", "dir": "L", "dec": "D"}
_ELI = re.compile(r"/eli/(reg|dir|dec)(?:_impl|_del)?/(\d{4})/(\d+)")
_CELEX = re.compile(r"CELEX(?::|%3A)([0-9A-Z()]+)", re.IGNORECASE)


@dataclass
class Changement:
    page_id: str
    intitule: str
    proprietes: dict
    journal: str
    alerte: str = ""   # rempli seulement le jour où l'alerte apparaît : c'est ce qui déclenche l'e-mail
    nouveaux: tuple[str, ...] = ()


def celex_de(url: str) -> str | None:
    """Identifiant CELEX d'une adresse EUR-Lex (ELI ou paramètre CELEX), None pour toute autre source."""
    if m := _CELEX.search(url or ""):
        return m.group(1).upper()
    if m := _ELI.search(url or ""):
        type_, annee, numero = m.groups()
        return f"3{annee}{_LETTRE_ELI[type_]}{int(numero):04d}"
    return None


def lien_eurlex(celex: str) -> str:
    return f"https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:{celex}"


# --- Interrogation de CELLAR ----------------------------------------------------------

def requete_sparql(celex: list[str]) -> str:
    valeurs = " ".join(f'"{c}"' for c in celex)
    return f"""PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>
SELECT DISTINCT ?cible ?celex WHERE {{
  VALUES ?cible {{ {valeurs} }}
  ?texte cdm:resource_legal_id_celex ?id . FILTER(str(?id) = ?cible)
  {{ ?acte cdm:resource_legal_amends_resource_legal ?texte }}
  UNION {{ ?acte cdm:resource_legal_adopts_resource_legal ?texte }}
  ?acte cdm:resource_legal_id_celex ?celex .
}}"""


def lire_reponse_sparql(reponse: dict, celex: list[str]) -> dict[str, set[str]]:
    actes: dict[str, set[str]] = {c: set() for c in celex}
    for ligne in reponse["results"]["bindings"]:
        actes.setdefault(ligne["cible"]["value"], set()).add(ligne["celex"]["value"])
    return actes


def consulter_eurlex(celex: list[str]) -> dict[str, set[str]]:
    """Actes modificatifs ou d'adoption de chaque texte. Lève une exception si CELLAR ne répond pas."""
    if not celex:
        return {}
    r = requests.get(SPARQL, params={"query": requete_sparql(celex)},
                     headers={"Accept": "application/sparql-results+json"}, timeout=60)
    r.raise_for_status()
    return lire_reponse_sparql(r.json(), celex)


# --- Décision, sans effet de bord ---------------------------------------------------------

def _date(page: dict) -> date | None:
    valeur = ((page["properties"].get("Date") or {}).get("date") or {}).get("start")
    return date.fromisoformat(valeur[:10]) if valeur else None


def _connus(texte: str) -> set[str]:
    return {c.strip() for c in texte.split(",") if c.strip() and c.strip() != AUCUN}


def _ecrire(actes: set[str]) -> str:
    return ", ".join(sorted(actes)) or AUCUN


def surveiller(pages: list[dict], actes_par_celex: dict[str, set[str]], aujourdhui: date) -> list[Changement]:
    """Changements à écrire dans Notion. Un texte absent de actes_par_celex n'a pas pu être interrogé :
    ses actes connus restent tels quels et aucune alerte n'est émise."""
    changements = []
    for p in pages:
        intitule = n.lire_texte(p, "Intitulé") or "Sans titre"
        statut = n.lire_select(p, "Statut")
        jour = _date(p)
        proprietes, journal, alerte, nouveaux_actes = {}, [], "", ()

        celex = celex_de(n.lire_url(p, "Source officielle"))
        if celex in actes_par_celex:
            actuels, texte_connus = actes_par_celex[celex], n.lire_texte(p, "Actes connus")
            if not texte_connus:
                proprietes["Actes connus"] = n.texte(_ecrire(actuels))
                journal.append(f"surveillance de {celex} commencée ({_ecrire(actuels)})")
            elif nouveaux := actuels - _connus(texte_connus):
                liste = ", ".join(sorted(nouveaux))
                proprietes["Actes connus"] = n.texte(_ecrire(actuels | _connus(texte_connus)))
                alerte = (f"{aujourdhui.strftime('%d/%m/%Y')} : {celex} modifié ou adopté par {liste}. "
                          "Vérifier la date, puis quitter « À vérifier ».")
                nouveaux_actes = tuple(sorted(nouveaux))
                proprietes["Alerte"] = n.texte(alerte)
                statut = A_VERIFIER
                proprietes["Statut"] = n.select(A_VERIFIER)
                journal.append("**à vérifier** : nouvel acte " + ", ".join(lien_eurlex(c) for c in sorted(nouveaux)))

        if statut in PASSENT_EN_VIGUEUR and jour and jour <= aujourdhui:
            proprietes["Statut"] = n.select("En vigueur")
            journal.append(f"{statut} → En vigueur (date du {jour.strftime('%d/%m/%Y')} atteinte)")
        elif statut != A_VERIFIER and n.lire_texte(p, "Alerte") and "Alerte" not in proprietes:
            proprietes["Alerte"] = n.texte("")
            journal.append("alerte effacée (échéance corrigée)")

        if proprietes:
            changements.append(Changement(p["id"], intitule, proprietes, " ; ".join(journal), alerte, nouveaux_actes))
    return changements


def message_alertes(changements: list[Changement], aujourdhui: date) -> Message | None:
    """E-mail envoyé le jour même quand au moins une échéance vient de passer « À vérifier »."""
    alertes = [c for c in changements if c.alerte]
    if not alertes:
        return None
    s = "s" if len(alertes) > 1 else ""
    sujet = f"[Frise] {len(alertes)} échéance{s} à vérifier"
    fiche = lambda c: "https://www.notion.so/" + c.page_id.replace("-", "")  # noqa: E731
    texte = [sujet, "", "Un texte européen a changé. Corrige la date dans Notion, puis quitte « À vérifier ».", ""]
    corps = []
    e = html.escape
    for c in alertes:
        texte += [f"- {c.intitule} ({fiche(c)})", f"  {c.alerte}"] + [f"  {lien_eurlex(a)}" for a in c.nouveaux]
        actes = " · ".join(f'<a href="{e(lien_eurlex(a))}" style="color:#1d4ed8">{e(a)} sur EUR-Lex</a>' for a in c.nouveaux)
        corps.append(f'<li style="margin:0 0 12px"><a href="{e(fiche(c))}" style="color:#1d4ed8">{e(c.intitule)}</a>'
                     f'<br><span style="color:#52525b">{e(c.alerte)}</span><br>{actes}</li>')
    page = (
        '<!doctype html><html lang="fr"><body style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5;color:#18181b;max-width:640px;margin:auto;padding:16px">'
        f'<h1 style="font-size:18px;margin:0 0 8px">{e(sujet)}</h1>'
        '<p style="margin:0 0 16px">Un texte européen a changé. Corrige la date dans Notion, puis quitte « À vérifier ». '
        'En attendant, la frise publique affiche « Date estimée ».</p>'
        f'<ul style="padding-left:18px;margin:0">{"".join(corps)}</ul>'
        f'<p style="margin:16px 0 0;color:#71717a"><a href="{SITE}/calendrier" style="color:#71717a">Voir la frise</a></p></body></html>'
    )
    return Message(sujet, page, "\n".join(texte) + "\n")


# --- Exécution --------------------------------------------------------------------------

def mettre_a_jour(api: n.Notion, simulation: bool, log, aujourdhui: date) -> list[Changement]:
    pages = api.interroger(ECHEANCES)
    log("## Échéances")
    textes = sorted({c for p in pages if (c := celex_de(n.lire_url(p, "Source officielle")))})
    try:
        actes = consulter_eurlex(textes)
    except Exception as exc:
        actes = {}
        log(f"EUR-Lex injoignable ({exc.__class__.__name__}: {str(exc)[:150]}) : surveillance reportée à demain.")
    changements = surveiller(pages, actes, aujourdhui)
    log(f"{len(textes)} texte(s) européen(s) surveillé(s), {len(changements)} échéance(s) mise(s) à jour.")
    for c in changements:
        log(f"- {c.intitule} : {c.journal}")
        if not simulation:
            api.modifier_page(c.page_id, c.proprietes)
    log()
    return changements
