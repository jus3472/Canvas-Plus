# Deployment Notes

## Target Split

- `docker-compose.yml`: local development with frontend, backend, and database
- `docker-compose.vm.yml`: Ubuntu VM deployment with frontend, backend, and database
- `frontend/`: static build deployed by GitLab Pages

## VM Setup

1. Make sure you have `.env.vm` on the VM.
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
