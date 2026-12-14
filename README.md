# ChoiceMyDress

Web app mobile-first qui propose chaque matin une tenue **déjà validée**, adaptée au contexte du jour (entreprise / école), sans porter la même tenue deux jours de suite.

Les nouvelles associations sont proposées comme **tenues à essayer**, au calme (le week-end). Seules les tenues essayées et validées sont proposées le matin.

## Stack

- React + TypeScript + Vite (PWA à venir)
- Supabase : base Postgres, stockage des photos, connexion par lien e-mail
- Vitest pour les règles métier

## Structure

```
src/domain/          Règles métier pures, sans interface ni Supabase
  schedule.ts        Contexte d'un jour d'après le rythme d'alternance (UC1, UC7)
  colorRules.ts      Règles de couleurs simples et niveaux d'habillé (UC5)
  suggest.ts         Tenues à essayer (UC5)
  planner.ts         Planning de la semaine et changement de dernière minute (UC7, UC9)
  basics.ts          Catalogue de basiques (UC2)
supabase/migrations/ Schéma de la base, sécurité par ligne, bucket photos
```

## Démarrer

```bash
npm install
cp .env.example .env.local   # puis renseigner les clés Supabase
npm run dev          # http://localhost:3000
```

## Vérifier

```bash
npm test          # tests des règles métier
npm run typecheck
npm run build
```

## Base de données

Appliquer `supabase/migrations/` au projet Supabase (via le CLI Supabase : `supabase db push`, ou en collant le SQL dans l'éditeur SQL du tableau de bord).
