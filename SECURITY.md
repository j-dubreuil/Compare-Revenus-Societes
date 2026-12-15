# Politique de sécurité

## Signaler une vulnérabilité

Merci de ne pas ouvrir de ticket public pour un problème de sécurité.

Utilisez le signalement privé de GitHub : onglet **Security** du dépôt, puis **Report a vulnerability**. Le signalement n'est visible que par le mainteneur.

Indiquez si possible la page ou le fichier concerné, les étapes pour reproduire le problème et son impact.

## Périmètre

Le site est une page statique sans serveur, sans compte utilisateur et sans collecte de données. Les calculs restent dans le navigateur. Sont notamment concernés :

- l'injection de script dans la page (XSS) ;
- le contournement de la politique de sécurité du contenu (CSP) ;
- toute fuite de données saisies vers un tiers.

Les écarts de calcul fiscal ou social ne sont pas des vulnérabilités : signalez-les par un ticket classique.
