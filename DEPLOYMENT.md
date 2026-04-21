# Deployment Notes

## Target Split

- `docker-compose.yml`: local development with frontend, backend, and database
- `docker-compose.vm.yml`: Ubuntu VM deployment with only backend and database
- `frontend/`: static build deployed by GitLab Pages

## VM Setup

1. Copy `.env.vm.example` to `.env.vm` on the VM.
2. Set `APP_CORS_ALLOWED_ORIGINS` to the final frontend URL.
3. Deploy the repo files needed by the backend job.
4. Start services on the VM:

```bash
docker compose --env-file .env.vm -f docker-compose.vm.yml up -d --build
```

The VM compose file mounts both `db/init.sql` and `db/mockdata.sql` so the demo deployment comes up with seeded data.

`db/init.sql` and `db/mockdata.sql` only run when MySQL initializes a fresh data directory. If you need to reseed the demo database on the VM, stop the stack and remove the volume before bringing it back up:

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
