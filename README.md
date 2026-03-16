# Retro Arcade Hub 2

Sample workload for OpenShift 4: a web portal (landing page) and three classic web games (Tetris, Space Invaders, Pacman). All applications are containerized and deployable via GitOps (OpenShift GitOps / Argo CD).

## Components

| App | Description |
|-----|-------------|
| **Portal** | Landing page with links to all games (Node.js/Express) |
| **Tetris** | Web-based Tetris (Flask + HTML5/JS) |
| **Space Invaders** | Web-based Space Invaders (Flask + HTML5/JS) |
| **Pacman** | Web-based Pacman (Flask + HTML5/JS) |

## Testing locally

Run the portal and all three games on your machine with Docker Compose:

```bash
docker compose up --build
```

Then open:

- **Portal (landing page):** http://localhost:8080  
- **Tetris:** http://localhost:8081  
- **Space Invaders:** http://localhost:8082  
- **Pacman:** http://localhost:8083  

The portal “Play Now” links point to these URLs. Stop with `Ctrl+C` or run `docker compose down`.

**Without Docker:** you can run each app with its runtime. Install Node.js 20 (portal) and Python 3.9+ with Flask (games), then from the repo root:

```bash
# Terminal 1 – Portal
cd apps/portal && npm install && node server.js

# Terminal 2 – Tetris
cd apps/game-tetris && pip install -r requirements.txt && PORT=8081 python app.py

# Terminal 3 – Space Invaders
cd apps/game-invaders && pip install -r requirements.txt && PORT=8082 python app.py

# Terminal 4 – Pacman
cd apps/game-pacman && pip install -r requirements.txt && PORT=8083 python app.py
```

Open http://localhost:8080 for the portal. For “Play Now” to work when not using Docker Compose, set the portal env vars (e.g. `GAME_TETRIS_URL=http://localhost:8081`) or edit the links in `apps/portal/src/index.html`.

---

## Prerequisites

- OpenShift 4 cluster with OpenShift GitOps operator installed (Argo CD in `openshift-gitops` namespace)
- Git repo accessible from the cluster (public or configured credentials)
- Container registry (e.g. Quay, OpenShift internal registry) for application images

## Building images

Build and push container images for each app (replace `your-registry` and tag as needed):

```bash
# Portal
docker build -t your-registry/retro-arcade-portal:latest apps/portal
docker push your-registry/retro-arcade-portal:latest

# Tetris
docker build -t your-registry/retro-arcade-tetris:latest apps/game-tetris
docker push your-registry/retro-arcade-tetris:latest

# Space Invaders
docker build -t your-registry/retro-arcade-invaders:latest apps/game-invaders
docker push your-registry/retro-arcade-invaders:latest

# Pacman
docker build -t your-registry/retro-arcade-pacman:latest apps/game-pacman
docker push your-registry/retro-arcade-pacman:latest
```

Update the `image:` field in each Deployment under `kubernetes/portal/`, `kubernetes/game-tetris/`, `kubernetes/game-invaders/`, and `kubernetes/game-pacman/` to match your registry and tag.

## GitOps bootstrap

1. Replace `REPO_URL` with your Git repository URL in every file under `kubernetes/applications/` (e.g. `https://github.com/your-org/retro-arcade-hub-2.git`).

2. Apply the root Application once so Argo CD syncs the app-of-apps and all child applications:

   ```bash
   oc apply -f kubernetes/applications/root-application.yaml -n openshift-gitops
   ```

3. Argo CD will sync the `kubernetes/applications` path (creating/updating the four child Applications) and each child will deploy its app into a dedicated namespace: `retro-arcade-portal`, `retro-arcade-tetris`, `retro-arcade-invaders`, `retro-arcade-pacman`.

## Portal game URLs

The portal loads game URLs from `/config.js`, which reads environment variables. Set these on the portal Deployment (e.g. in `kubernetes/portal/deployment.yaml` or via OpenShift/Argo CD) so "Play Now" links point to your game Routes:

- `GAME_TETRIS_URL` – full URL to Tetris (e.g. `https://retro-arcade-tetris-route-retro-arcade-tetris.apps.your-cluster.example.com`)
- `GAME_INVADERS_URL` – full URL to Space Invaders
- `GAME_PACMAN_URL` – full URL to Pacman

After deploying, get each Route hostname with: `oc get route -n retro-arcade-tetris` (and similarly for the other namespaces), then set the env vars and redeploy the portal.

## Repository layout

```
apps/                    # Application source and Dockerfiles
  portal/
  game-tetris/
  game-invaders/
  game-pacman/
kubernetes/               # OpenShift/Argo CD manifests
  applications/          # Argo CD Application (app-of-apps + children)
  portal/
  game-tetris/
  game-invaders/
  game-pacman/
```
