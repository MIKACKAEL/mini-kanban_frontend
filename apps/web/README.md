# Frontend Mini Kanban — Next.js / React / Zustand

Interface utilisateur du test technique Mini Kanban. Elle consomme réellement
l'API NestJS (aucune donnée statique ne remplace les appels HTTP) et centralise
l'état dans un store Zustand typé.

---

## Stack

- Next.js 16 (App Router, Turbopack)
- React 19 + TypeScript
- Zustand 5 (actions typées + sélecteurs dérivés)
- Tailwind CSS 4
- Vitest + Testing Library (jsdom)

---

## Démarrage

```bash
npm install
cp .env.exemple .env
npm run dev
# http://localhost:3000
```

> **Docker** : depuis la racine du dépôt backend, `docker compose up --build`
> démarre PostgreSQL, l'API et ce frontend (`http://localhost:3000`). Voir la
> section « Lancement avec Docker » du
> [README global](../../../mini-kanban_backend/README.md#11-lancement-avec-docker).

Variable d'environnement :

| Variable | Exemple |
|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001` |

L'API backend doit tourner sur le port indiqué (voir
`../../mini-kanban_backend/apps/api/README.md` ou le README global).

---

## Architecture

```text
src/
├── app/
│   ├── layout.tsx           # métadonnées + layout global
│   ├── page.tsx             # Server Component -> TaskBoard
│   └── globals.css
├── components/
│   └── board/
│       ├── TaskBoard.tsx        # client component, orchestration
│       ├── TaskColumn.tsx       # colonne + compteur
│       ├── TaskCard.tsx         # carte, priorité, membre, actions
│       ├── TaskFilters.tsx      # recherche + filtres (statut, membre)
│       ├── TaskFormDialog.tsx   # création / édition + validation
│       ├── DeleteTaskDialog.tsx # confirmation de suppression
│       ├── BoardLoading.tsx     # skeleton
│       └── BoardEmpty.tsx       # état vide
├── lib/
│   └── api-client.ts        # client REST typé + erreurs
├── store/
│   └── task.store.ts        # Zustand + sélecteurs
└── types/
    └── task.types.ts        # statuts, priorités, Task, User, DTO
```

---

## État et sélecteurs

`useTaskStore` contient **une seule source de vérité** : `tasks` et `users`.
Les filtres (`search`, `assigneeId`, `status`) sont stockés, mais les listes
filtrées sont calculées à la volée :

- `selectFilteredTasks(state)` applique la recherche, le filtre membre et le
  filtre de statut.
- `selectTasksByStatus(tasks, status)` répartit les tâches dans les colonnes.
- `selectStatusCounts(state)` compte les tâches par statut pour les filtres
  actifs (recherche + membre), sans tenir compte du statut sélectionné.
- `selectEditingTask(state)` retrouve la tâche éditée.
- `TaskBoard` combine `selectFilteredTasks` avec `useShallow` pour éviter les
  rendus inutiles et n'affiche que la colonne du statut sélectionné.

Aucune liste dérivée (`todoTasks`, `filteredTasks`, etc.) n'est dupliquée dans
le store.

---

## Optimistic UI et rollback

`moveTask(taskId, status)` :

1. sauvegarde le statut précédent ;
2. met à jour Zustand immédiatement ;
3. envoie `PATCH /tasks/:id/status` ;
4. en cas d'échec, restaure le statut précédent et expose un message d'erreur.

La carte propose aussi un sélecteur de statut accessible au clavier, ce qui
permet de déplacer une tâche sans drag & drop.

---

## Tests

```bash
npm test          # vitest run
npm run test:watch
npm run lint
npm run build
```

- `src/store/task.store.test.ts` : mise à jour optimiste, rollback et sélecteurs
  (recherche, membre, statut).
- `src/components/board/TaskCard.test.tsx` : titre, priorité, membre affecté,
  état sans membre, changement de statut.
- `src/components/board/TaskFilters.test.tsx` : compteurs par statut, filtre de
  statut et réinitialisation.
- L'API est mockée dans les tests de store : aucune base ni serveur requis.

---

## Choix techniques

- **Next.js App Router** : la page reste un Server Component, l'interactivité est
  isolée dans un Client Component.
- **Zustand plutôt que Context** : moins de providers, actions typées, sélecteurs
  faciles à tester.
- **Client API centralisé** : une seule fonction `request()` gère les erreurs,
  les réponses `204` et les messages de validation NestJS.
- **Tailwind CSS** : interface responsive et cohérente sans CSS global complexe.
- **Validation client + serveur** : le formulaire bloque les titres vides ou trop
  longs, l'API reste l'autorité finale.

---

## Limites et améliorations futures

- Pas de drag & drop `dnd-kit` (bonus facultatif) : déplacement via sélecteur.
- Filtrage côté client (volume faible) ; l'API expose néanmoins les mêmes
  filtres pour une future pagination serveur.
- Pas de persistance des filtres dans l'URL ni de mode sombre dédié.
- Pas de tests E2E navigateur (Playwright) ; couverture store + composant.

---

## Utilisation d'outils IA

Une assistance IA a été utilisée pour structurer les composants, le store et la
documentation. Chaque fichier a été relu, adapté et validé par `npm test`,
`npm run lint` et `npm run build`.
