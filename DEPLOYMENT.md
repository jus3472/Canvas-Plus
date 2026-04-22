# Deployment Notes

## Target Split

- `docker-compose.yml`: local development with frontend, backend, and database
- `docker-compose.vm.yml`: Ubuntu VM deployment with frontend, backend, and database
- `frontend/`: static build deployed by GitLab Pages

## VM Setup

1. Copy `.env.vm.example` to `.env.vm` on the VM.
2. Set `APP_CORS_ALLOWED_ORIGINS` to the final frontend URL.
3. Deploy the repo files needed by the backend job.
4. Start services on the VM:

```bash
docker compose --env-file .env.vm -f docker-compose.vm.yml up -d --build
```

The VM compose file publishes the frontend on port `80` by default and keeps the backend/database private on `127.0.0.1`. The Vite preview server inside the frontend container proxies `/api` and `/courses` to the backend container internally, so the browser only needs access to:

```text
http://cs506x33.cs.wisc.edu
```

The VM compose file starts MySQL without auto-loading SQL files. For the class-style workflow, bring the database up first and then load `db/init.sql` and `db/mockdata.sql` manually using the MySQL client from the VM.

After `db` is healthy, load the schema and mock data:

```bash
mysql -h 127.0.0.1 -P 3306 --protocol=TCP -u root -p CanvasPlus < db/init.sql
mysql -h 127.0.0.1 -P 3306 --protocol=TCP -u root -p CanvasPlus < db/mockdata.sql
```

If you need to reseed the demo database on the VM, stop the stack and remove the volume before bringing it back up:

```bash
docker compose --env-file .env.vm -f docker-compose.vm.yml down -v
docker compose --env-file .env.vm -f docker-compose.vm.yml up -d --build
```

## GitLab Pages

The frontend is published by the `pages` job in `.gitlab-ci.yml`.

- Default branch deployments publish the main Pages site.
- Non-default branch deployments publish a branch preview using the branch slug as the Pages path prefix.
- The branch preview URL is exposed by GitLab as `CI_PAGES_URL`.

For Pages, the pipeline computes the Vite base path from `CI_PAGES_URL`, so React Router and static assets resolve under the branch preview path automatically.

## GitLab Variables

Frontend deploy job:

- `FRONTEND_API_BASE_URL`
  Set this to the public backend URL when the frontend is on GitLab Pages.
  Example: `https://canvas-api.cs.wisc.edu`

Backend deploy job:

- `DEPLOY_HOST`
- `DEPLOY_USER`
- `SSH_PRIVATE_KEY`
- `BACKEND_DEPLOY_PATH`
- `DEPLOY_HOST_KEY` (optional)
- `BACKEND_POST_DEPLOY_CMD` (optional)

The Pages job runs on branch pipelines. The backend deploy job is limited to the default branch and stays skipped until the required variables exist.

For the final class demo, the `deploy_backend` job now syncs `frontend/`, `canvas/`, `db/`, and `docker-compose.vm.yml`, then rebuilds the full VM stack: `db`, `backend`, and `frontend`.

Before the demo, check for old containers or services using port `80` and stop them so the frontend can bind the standard web port cleanly.
