# Design: plein écran mobile, desktop inchangé

## Intent
Sur téléphone : médias en **plein écran** (pas de bandes noires), avec un cadrage mobile affiné. Sur desktop : **aucun changement** (cover + positions + scale actuels).

## Goals
- Mobile hero + ImmersiveChapter : `object-cover` plein viewport
- Mobile : `object-position` adapté pour mieux garder le sujet
- Mobile : pas de `scale > 1` sur les vidéos (évite un crop extra)
- Desktop : classes / comportements existants préservés via `md:`

## Non-goals
- Bandes noires / object-contain
- Nouveaux fichiers média
- Cartes stock

## Design
- Hero : `object-cover object-[center_42%] md:object-[50%_40%]`
- Vidéo : `object-cover object-[center_center]` ; `scale` scroll uniquement si `min-width: 768px`
