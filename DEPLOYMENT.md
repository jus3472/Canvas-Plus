# Deployment Notes

## Target Split

- `docker-compose.yml`: local development with frontend, backend, and database
- `docker-compose.vm.yml`: Ubuntu VM deployment using GitLab container registry images for frontend and backend, plus MySQL on the VM
- `.gitlab-ci.yml`: lint/test, build frontend/backend images, push them to `registry.doit.wisc.edu`, then deploy by pulling those exact tags on the VM

## Release And Deploy Flow

1. A branch push runs lint/test/build.
2. CI builds:
   - `registry.doit.wisc.edu/.../backend:$CI_COMMIT_SHA`
   - `registry.doit.wisc.edu/.../frontend:$CI_COMMIT_SHA`
3. CI also updates `:latest` for the default branch.
4. The deploy stage prints the exact VM rollout commands for the commit-tagged images.
5. Run those commands on the VM to pull and restart only `backend` and `frontend`.
6. The demo database stays intact unless you explicitly recreate the volume.

## VM Setup

1. Copy `.env.vm.example` to `.env.vm` on the VM.
2. Set real values for:
   - `MYSQL_PASSWORD`
   - `MYSQL_ROOT_PASSWORD`
   - `JWT_SECRET`
3. Keep `APP_CORS_ALLOWED_ORIGINS=http://cs506x33.cs.wisc.edu,http://localhost` unless your demo URL changes.
4. Log into the GitLab container registry on the VM once:

```bash
docker login registry.doit.wisc.edu
```

5. Start the database:

```bash
docker compose --env-file .env.vm -f docker-compose.vm.yml up -d db
```

6. Load the schema and mock data manually after `db` is healthy:

```bash
sed '/^CREATE DATABASE IF NOT EXISTS CanvasPlus;/d;/^USE CanvasPlus;/d' db/init.sql \
| docker compose --env-file .env.vm -f docker-compose.vm.yml exec -T db \
  sh -lc 'mysql -ucanvas -p"$MYSQL_PASSWORD" CanvasPlus'

sed '/^USE CanvasPlus;/d' db/mockdata.sql \
| docker compose --env-file .env.vm -f docker-compose.vm.yml exec -T db \
  sh -lc 'mysql -ucanvas -p"$MYSQL_PASSWORD" CanvasPlus'
```

7. Bring up the registry-based app containers:

```bash
docker compose --env-file .env.vm -f docker-compose.vm.yml pull backend frontend
docker compose --env-file .env.vm -f docker-compose.vm.yml up -d backend frontend
```

For a specific pipeline commit tag, set the image overrides explicitly:

```bash
BACKEND_IMAGE=registry.doit.wisc.edu/cdis/cs/courses/cs506/sp2026/team/t_33/Project_33/backend:<commit_sha> \
FRONTEND_IMAGE=registry.doit.wisc.edu/cdis/cs/courses/cs506/sp2026/team/t_33/Project_33/frontend:<commit_sha> \
docker compose --env-file .env.vm -f docker-compose.vm.yml pull backend frontend

BACKEND_IMAGE=registry.doit.wisc.edu/cdis/cs/courses/cs506/sp2026/team/t_33/Project_33/backend:<commit_sha> \
FRONTEND_IMAGE=registry.doit.wisc.edu/cdis/cs/courses/cs506/sp2026/team/t_33/Project_33/frontend:<commit_sha> \
docker compose --env-file .env.vm -f docker-compose.vm.yml up -d backend frontend
```

The VM compose file publishes the frontend on port `80` and keeps the backend/database private on `127.0.0.1`. The Vite preview server inside the frontend container proxies `/api` and `/courses` to the backend container internally, so the browser only needs:

```text
http://cs506x33.cs.wisc.edu
```

## Reseeding The Demo Database

If you need to wipe and reseed the demo DB:

```bash
docker compose --env-file .env.vm -f docker-compose.vm.yml down -v
docker compose --env-file .env.vm -f docker-compose.vm.yml up -d db
```

Then rerun the two SQL import commands above, followed by:

```bash
docker compose --env-file .env.vm -f docker-compose.vm.yml up -d backend frontend
```
