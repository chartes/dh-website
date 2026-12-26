---
title: "Accessibilité"
description: "Déclaration d'accessibilité du site du master Humanités numériques de l'École nationale des chartes – PSL, établie conformément au RGAA 4.1.2."
draft: false
---

## Déclaration d’accessibilité

L’**École nationale des chartes – PSL** s’engage à rendre ses services de
communication au public en ligne accessibles conformément à l’article 47 de la
loi n° 2005-102 du 11 février 2005 pour l’égalité des droits et des chances, la
participation et la citoyenneté des personnes handicapées.

Cette déclaration d’accessibilité s’applique au site
**Digital humanities @ Chartes — master Humanités numériques**
(`https://hn.chartes.psl.eu/`).

## État de conformité

Ce site est **totalement conforme** avec le référentiel général d’amélioration de
l’accessibilité (**RGAA**), version 4.1.2.

Cet état de conformité est **déclaratif** et repose sur une auto-évaluation :
voir la section [Portée et limites de cette auto-évaluation](#portée-et-limites-de-cette-auto-évaluation)
ci-dessous.

## Résultats des tests

L’audit de conformité réalisé le **17 août 2026** révèle que
**100 % des critères du RGAA 4.1.2 sont respectés** sur l’échantillon testé.

Il s’agit d’une **auto-évaluation**, conduite à l’aide de la méthode technique du
RGAA 4.1.2.

### Portée et limites de cette auto-évaluation

Cette déclaration a valeur de **déclaration provisoire** : le taux de conformité
annoncé résulte d’une auto-évaluation interne et **appelle à être précisé et
confirmé par un audit d’accessibilité réalisé par un organisme externe et
indépendant**. Certains critères du RGAA ne sont pas automatisables et reposent
sur un jugement d’expert (pertinence des alternatives textuelles, cohérence des
titres et des intitulés de liens, restitution par les technologies d’assistance
réelles) : leur évaluation par un tiers est susceptible de faire apparaître des
non-conformités qui ne sont pas listées ci-dessous. La présente déclaration sera
mise à jour à l’issue de cet audit externe.

### Recours à des agents d’intelligence artificielle

La mise en conformité du site et la rédaction de cette déclaration ont été
réalisées avec l’assistance de **deux agents d’intelligence artificielle** :
un agent chargé du développement du site (gabarits Hugo, HTML, SCSS) et un agent
spécialisé dans l’audit d’accessibilité (RGAA 4.1.2 / WCAG 2.1 niveau AA /
EN 301 549), chargé du relevé des non-conformités critère par critère et de la
vérification après correction.

Les corrections produites ont été **relues et validées par l’équipe pédagogique
du master**. Ce recours à l’IA est mentionné par transparence : il ne se
substitue pas à un audit humain externe, et constitue une raison supplémentaire
de faire confirmer ces résultats par un organisme indépendant.

## Contenus non accessibles

### Non-conformités

Néant.

### Dérogations pour charge disproportionnée

Néant.

### Contenus non soumis à l’obligation d’accessibilité

- Les **notices bibliographiques** affichées dans la rubrique
  *Publications* et les **mémoires** présentés sur la page du master sont importés
  au moment de la génération du site depuis les entrepôts ouverts
  **HAL** et **DUMAS**. Il s’agit de contenus de tiers, ni financés, ni développés
  par l’École, et qui ne sont pas sous son contrôle
  (décret n° 2019-768 du 24 juillet 2019, article 3).
- Les **dépôts de code hébergés sur GitHub** et les **modèles publiés sur
  HuggingFace**, vers lesquels le site renvoie par des liens externes, relèvent de
  services tiers et sont hors du champ de la présente déclaration.

## Établissement de cette déclaration d’accessibilité

Cette déclaration a été établie le **17 août 2026** et mise à jour le
**1er septembre 2026** (précision de la portée de l’auto-évaluation et mention du
recours à des agents d’intelligence artificielle).

### Technologies utilisées pour la réalisation du site

HTML5, CSS3, JavaScript, Hugo (générateur de site statique), Bootstrap 4.

### Environnement de test

Les vérifications ont été menées avec Chromium (moteur Blink) piloté par
Puppeteer, et avec un moteur de résolution de cascade CSS développé pour cet
audit afin de mesurer les contrastes réels, fonds composites compris.

### Outils pour évaluer l’accessibilité

- axe-core 4.11
- pa11y (moteurs `axe` et `HTML_CodeSniffer`, standard WCAG2AA)
- html-validate
- calcul des contrastes WCAG par résolution de la cascade CSS et échantillonnage
  des images de fond
- inspection manuelle du code source et du HTML généré, critère par critère

### Pages du site ayant fait l’objet de la vérification de conformité

- [Accueil](/)
- [Master HN](/master/)
- [Équipe enseignante](/equipe/) et une fiche d’enseignant
- [Écosystème de recherche](/projets/)
- [Développements](/developpements/)
- [Publications](/publications/)
- [Événements](/evenements/)
- [Actualités](/actualites/) et un billet
- Les comptes rendus des journées d’étude, y compris les treize pages qui portent des
  figures (cartes, graphiques, schémas de chaîne de traitement, tableaux de données)
- [Entreprises et partenaires](/entreprises/)
- [Candidature](/candidature/)
- [Alternance et stage](/alternance/)
- Contact (page supprimée depuis la vérification)
- [Plan du site](/plan-du-site/)
- [Accessibilité](/accessibilite/) — la présente page
- La page d’erreur 404

## Retour d’information et contact

Il est important de rappeler qu’en vertu de l’article 11 de la loi de février 2005 :

> « la personne handicapée a droit à la compensation des conséquences de son handicap,
> quels que soient l’origine et la nature de sa déficience, son âge ou son mode de vie. »

L’École nationale des chartes – PSL s’engage à prendre les moyens nécessaires afin de
donner accès, dans un délai raisonnable, aux informations et fonctionnalités recherchées
par la personne handicapée, que le contenu fasse l’objet d’une dérogation ou non.

L’École nationale des chartes – PSL invite les personnes qui rencontreraient des
difficultés à la contacter ({{< contact-a11y >}}) afin qu’une assistance puisse être
apportée (alternative accessible, information et contenu donnés sous une autre forme).

## Voies de recours

Si vous constatez un défaut d’accessibilité vous empêchant d’accéder à un contenu ou une
fonctionnalité du site, que vous nous le signalez et que vous ne parvenez pas à obtenir
une réponse de notre part, vous êtes en droit de faire parvenir vos doléances ou une
demande de saisine au Défenseur des droits.

Plusieurs moyens sont à votre disposition :

- un [formulaire de contact](https://formulaire.defenseurdesdroits.fr/) ;
- la [liste du ou des délégués de votre région](https://www.defenseurdesdroits.fr/saisir/delegues)
  avec leurs informations de contact direct ;
- un numéro de téléphone : 09 69 39 00 00 ;
- une adresse postale (courrier gratuit, sans affranchissement) :
  Le Défenseur des droits – Libre réponse 71120 – 75342 Paris CEDEX 07.
