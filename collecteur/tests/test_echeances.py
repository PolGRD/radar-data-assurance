"""Mise à jour automatique des échéances : statuts du jour et alertes EUR-Lex."""

import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import pytest  # noqa: E402

from echeances import celex_de, lire_reponse_sparql, message_alertes, surveiller  # noqa: E402

AUJOURDHUI = date(2026, 12, 20)
AI_ACT = "https://eur-lex.europa.eu/eli/reg/2024/1689/oj"


def page(id="p1", intitule="Échéance", statut="À venir", jour="2027-01-01", source="", connus="", alerte=""):
    texte = lambda v: {"rich_text": [{"plain_text": v}] if v else []}  # noqa: E731
    return {
        "id": id,
        "properties": {
            "Intitulé": {"title": [{"plain_text": intitule}]},
            "Statut": {"select": {"name": statut} if statut else None},
            "Date": {"date": {"start": jour} if jour else None},
            "Source officielle": {"url": source or None},
            "Actes connus": texte(connus),
            "Alerte": texte(alerte),
        },
    }


def statut_ecrit(changement):
    return changement.proprietes.get("Statut", {}).get("select", {}).get("name")


def texte_ecrit(changement, nom):
    morceaux = changement.proprietes[nom]["rich_text"]
    return morceaux[0]["text"]["content"] if morceaux else ""


# --- Identifiant CELEX tiré de la source officielle ------------------------------

@pytest.mark.parametrize("url, attendu", [
    (AI_ACT, "32024R1689"),
    ("https://eur-lex.europa.eu/eli/reg/2016/679/oj", "32016R0679"),
    ("https://eur-lex.europa.eu/eli/dir/2015/2366/oj", "32015L2366"),
    ("https://eur-lex.europa.eu/eli/reg_impl/2024/2690/oj", "32024R2690"),
    ("https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:52023PC0366", "52023PC0366"),
    ("https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX%3A32022R2554", "32022R2554"),
    ("https://www.acpr.banque-france.fr/consultation", None),
    ("", None),
])
def test_celex_de(url, attendu):
    assert celex_de(url) == attendu


def test_reponse_sparql_regroupee_par_texte_suivi():
    reponse = {"results": {"bindings": [
        {"cible": {"value": "32024R1689"}, "celex": {"value": "32026R1744"}},
        {"cible": {"value": "52021PC0206"}, "celex": {"value": "32024R1689"}},
    ]}}
    assert lire_reponse_sparql(reponse, ["32024R1689", "52021PC0206", "32022R2554"]) == {
        "32024R1689": {"32026R1744"},
        "52021PC0206": {"32024R1689"},
        "32022R2554": set(),  # interrogé sans résultat : aucun acte, ce n'est pas une erreur
    }


# --- Statuts du jour -----------------------------------------------------------

def test_a_venir_passe_en_vigueur_le_jour_de_l_echeance():
    (c,) = surveiller([page(statut="À venir", jour="2026-12-20")], {}, AUJOURDHUI)
    assert statut_ecrit(c) == "En vigueur"


def test_reportee_passe_en_vigueur_une_fois_la_nouvelle_date_atteinte():
    (c,) = surveiller([page(statut="Reportée", jour="2026-11-01")], {}, AUJOURDHUI)
    assert statut_ecrit(c) == "En vigueur"


@pytest.mark.parametrize("statut, jour", [
    ("À venir", "2026-12-21"),     # pas encore
    ("À vérifier", "2026-01-01"),  # date incertaine : Paul tranche
    ("En vigueur", "2025-01-17"),  # déjà à jour
    ("À venir", None),             # sans date
])
def test_rien_a_changer(statut, jour):
    assert surveiller([page(statut=statut, jour=jour)], {}, AUJOURDHUI) == []


# --- Alertes EUR-Lex -------------------------------------------------------------

def test_premier_passage_memorise_les_actes_sans_alerter():
    (c,) = surveiller([page(source=AI_ACT)], {"32024R1689": {"32026R1744"}}, AUJOURDHUI)
    assert texte_ecrit(c, "Actes connus") == "32026R1744"
    assert "Statut" not in c.proprietes and "Alerte" not in c.proprietes


def test_premier_passage_sans_aucun_acte_le_note_aussi():
    (c,) = surveiller([page(source=AI_ACT)], {"32024R1689": set()}, AUJOURDHUI)
    assert texte_ecrit(c, "Actes connus") == "aucun"


def test_nouvel_acte_passe_l_echeance_a_verifier_avec_une_alerte():
    p = page(statut="À venir", source=AI_ACT, connus="32026R1744")
    (c,) = surveiller([p], {"32024R1689": {"32026R1744", "32027R0042"}}, AUJOURDHUI)
    assert statut_ecrit(c) == "À vérifier"
    assert texte_ecrit(c, "Actes connus") == "32026R1744, 32027R0042"
    alerte = texte_ecrit(c, "Alerte")
    assert "20/12/2026" in alerte and "32027R0042" in alerte and "32026R1744" not in alerte
    assert "https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32027R0042" in c.journal


def test_proposition_adoptee_alerte_aussi():
    p = page(statut="À vérifier", source="https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:52023PC0366", connus="aucun")
    (c,) = surveiller([p], {"52023PC0366": {"32027L0001"}}, AUJOURDHUI)
    assert statut_ecrit(c) == "À vérifier"
    assert "32027L0001" in texte_ecrit(c, "Alerte")


def test_acte_deja_connu_ne_realerte_pas():
    p = page(statut="En vigueur", jour="2025-02-02", source=AI_ACT, connus="32026R1744")
    assert surveiller([p], {"32024R1689": {"32026R1744"}}, AUJOURDHUI) == []


def test_l_alerte_prime_sur_le_passage_en_vigueur():
    p = page(statut="À venir", jour="2026-12-01", source=AI_ACT, connus="aucun")
    (c,) = surveiller([p], {"32024R1689": {"32027R0042"}}, AUJOURDHUI)
    assert statut_ecrit(c) == "À vérifier"


def test_eurlex_injoignable_les_statuts_du_jour_passent_quand_meme():
    # Texte absent du dictionnaire : l'interrogation a échoué, on ne touche pas aux actes connus.
    p = page(statut="À venir", jour="2026-12-01", source=AI_ACT, connus="")
    (c,) = surveiller([p], {}, AUJOURDHUI)
    assert statut_ecrit(c) == "En vigueur"
    assert "Actes connus" not in c.proprietes


def test_alerte_effacee_une_fois_l_echeance_corrigee_par_paul():
    p = page(statut="Reportée", jour="2027-12-02", source=AI_ACT, connus="32027R0042", alerte="20/12/2026 : …")
    (c,) = surveiller([p], {"32024R1689": {"32027R0042"}}, AUJOURDHUI)
    assert texte_ecrit(c, "Alerte") == ""
    assert "Statut" not in c.proprietes


def test_alerte_conservee_tant_que_l_echeance_est_a_verifier():
    p = page(statut="À vérifier", source=AI_ACT, connus="32027R0042", alerte="20/12/2026 : …")
    assert surveiller([p], {"32024R1689": {"32027R0042"}}, AUJOURDHUI) == []


# --- E-mail le jour d'une alerte ---------------------------------------------------

def test_le_changement_porte_l_alerte_seulement_quand_elle_est_nouvelle():
    p = page(intitule="AI Act : GPAI", source=AI_ACT, connus="32026R1744")
    (c,) = surveiller([p], {"32024R1689": {"32026R1744", "32027R0042"}}, AUJOURDHUI)
    assert "32027R0042" in c.alerte
    (passage,) = surveiller([page(statut="À venir", jour="2026-12-01")], {}, AUJOURDHUI)
    assert passage.alerte == ""


def test_message_d_alerte():
    p = page(intitule="AI Act : GPAI", source=AI_ACT, connus="32026R1744")
    changements = surveiller([p, page(id="p2", statut="À venir", jour="2026-12-01")],
                             {"32024R1689": {"32026R1744", "32027R0042"}}, AUJOURDHUI)
    m = message_alertes(changements, AUJOURDHUI)
    assert m is not None
    assert m.sujet == "[Frise] 1 échéance à vérifier"
    assert "AI Act : GPAI" in m.texte and "32027R0042" in m.texte
    assert "https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:32027R0042" in m.html
    assert "https://www.notion.so/p1" in m.html  # lien direct vers la ligne à corriger
    assert "Échéance" not in m.texte  # la seconde échéance n'a qu'un changement de statut : rien à faire


def test_pas_de_message_sans_alerte():
    changements = surveiller([page(statut="À venir", jour="2026-12-01")], {}, AUJOURDHUI)
    assert message_alertes(changements, AUJOURDHUI) is None


def test_envoi_seulement_hors_simulation_et_avec_les_secrets(monkeypatch):
    import collecte
    from digest import Message
    envois = []
    monkeypatch.setattr(collecte.digest, "envoyer", lambda cle, a, m: envois.append((a, m.sujet)))
    message = Message("[Frise] 1 échéance à vérifier", "<p></p>", "")
    log = collecte.Rapport()

    monkeypatch.delenv("RESEND_API_KEY", raising=False)
    collecte.prevenir(message, False, log)
    monkeypatch.setenv("RESEND_API_KEY", "cle")
    monkeypatch.setenv("DIGEST_TO", "paul@exemple.fr")
    collecte.prevenir(message, True, log)
    collecte.prevenir(None, False, log)
    assert envois == []

    collecte.prevenir(message, False, log)
    assert envois == [("paul@exemple.fr", "[Frise] 1 échéance à vérifier")]
