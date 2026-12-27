# Simulateur EI ou société

**➡️ [Ouvrir le simulateur en ligne](https://j-dubreuil.github.io/Compare-Revenus-Societes/)**

Outil web qui compare le revenu net d'une activité soumise à TVA selon le statut choisi. Il propose deux parcours distincts :

1. **Médecin : activité complémentaire** — un médecin secteur 1 déjà en EI qui crée une activité soumise à TVA : rattachement à l'EI, SASU ou EURL à l'IS.
2. **Prestataire de services** — revenus perçus en portage salarial ou en micro-entreprise, avec le calendrier de passage à la TVA.

Statuts couverts :

- **entreprise individuelle au réel**, ou, pour un médecin libéral de secteur 1 déjà en EI, **rattachement de l'activité à l'EI existante** (une personne ne peut détenir qu'une seule EI) ;
- **SASU à l'impôt sur les sociétés** (président assimilé salarié) ;
- **EURL à l'impôt sur les sociétés** (gérant majoritaire non salarié) ;
- **portage salarial** (frais de gestion en pourcentage ou coût fixe, frais remboursés, salaire brut et net) ;
- **micro-entreprise**, avec un calendrier estimatif du passage de la franchise en base de TVA à la TVA selon les seuils des prestations de services.

## Ce que la page calcule

- TVA collectée, TVA déductible, TVA à reverser et provision mensuelle, avec option franchise en base.
- Cotisations sociales : URSSAF et CARMF du médecin secteur 1 (réforme 2026 de l'assiette, abattement de 26 %), charges patronales et salariales du président de SASU, cotisations TNS de l'EURL.
- Impôt sur les sociétés (15 % jusqu'à 42 500 €, puis 25 %).
- Impôt sur le revenu du foyer : barème 2026, quotient familial et son plafonnement, décote, abattement de 10 % sur les salaires, contribution exceptionnelle sur les hauts revenus.
- Dividendes : flat tax (PFU) à 31,4 % ou option pour le barème progressif (abattement de 40 %, CSG déductible), avec choix automatique de l'option la moins chère.
- Frais propres à chaque structure : comptabilité, CFE, banque, création de société.
- Recherche du partage optimal entre salaire et dividendes, avec un graphique.
- Tableau de scénarios selon le taux marginal d'imposition (0, 11, 30, 41 et 45 %).
- Micro-entreprise : cotisations en pourcentage du CA, abattement forfaitaire ou versement libératoire, seuils de franchise de TVA (37 500 € et 41 250 €), plafond du régime (83 600 €) et calendrier sur trois ans.
- Portage salarial : vérification du salaire minimum conventionnel.
- Saisie au choix du chiffre d'affaires annuel HT ou du montant mensuel TTC payé par les clients, avec le net mensuel en portage salarial et en micro-entreprise (en franchise de TVA, le client paie le même prix et la micro-entreprise garde la TVA en plus).

Tous les taux et barèmes sont modifiables dans la page.

## Utilisation

Ouvrir [la page publiée par GitHub Pages](https://j-dubreuil.github.io/Compare-Revenus-Societes/), ou ouvrir `index.html` dans un navigateur. Aucun serveur n'est nécessaire.

**Confidentialité.** Tous les calculs se font dans le navigateur. Aucune donnée saisie n'est envoyée sur Internet : les saisies sont seulement mémorisées dans le navigateur de l'utilisateur (`localStorage`). La seule ressource externe est la police de caractères Google Fonts.

## Limites

Cet outil est une aide à la décision, pas un conseil fiscal ou juridique. Plusieurs points sont simplifiés : barème maladie et allocations familiales des praticiens conventionnés, taux de cotisations global de l'EURL, contribution différentielle sur les hauts revenus (seulement signalée). Il ne couvre pas la prévoyance et la mutuelle facultatives, l'épargne retraite, la rémunération du conjoint, les holdings ni les effets de trésorerie.

Faites valider le choix par un expert-comptable, et la compatibilité de l'activité avec la déontologie médicale par le Conseil départemental de l'Ordre des médecins.

## Sources des barèmes (2026)

- PASS 2026 : 48 060 €.
- Flat tax 31,4 % : 12,8 % d'impôt et 18,6 % de prélèvements sociaux (LFSS 2026).
- Barème de l'impôt sur le revenu revalorisé de 0,9 % (service-public.fr).
- Cotisations des médecins de secteur 1 en 2026 (weblex.fr, CARMF).
- Taux du régime général 2026 (bpifrance-creation.fr).
- Réforme de l'assiette sociale des indépendants (impots.gouv.fr).

## Structure du dépôt

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page et styles |
| `js/app.js` | Moteur de calcul et affichage |
| `js/stack.js` | Mise en forme des tableaux sur mobile |
| `sondages.html` | Synthèse des sondages d'intentions de vote pour la présidentielle 2027 |
| `js/sondages.js` | Chiffres des sondages (à modifier pour mettre la page à jour) et affichage |

La page déclare une politique de sécurité du contenu (CSP) qui n'autorise que ses propres scripts et la police Google Fonts.

## Licence

MIT, voir [LICENSE](LICENSE).
