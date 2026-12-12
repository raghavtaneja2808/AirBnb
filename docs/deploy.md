# Deploying

See also: [high-level design](hld.md) · [low-level design](lld.md) · [database](database.md)

This runbook puts Stays on one Ubuntu x86_64 server with 2 GB of memory that already runs other apps
and already has `cloudflared`. The server pulls images that GitHub Actions built, so it never builds
Next.js itself.

Steps marked **(untested)** were written from the tools' documentation but not tried on a real server.
Everything else was run on a test machine with Docker, through `http://127.0.0.1:8080`.

Words in `<angle brackets>` are yours to fill in: `<github-user>` is your GitHub user name in lowercase,
`<sha>` is a full 40-character commit SHA, and `<your-hostname>` is the public address of the site.

## How it fits together

```
Visitor --HTTPS--> Cloudflare --tunnel--> cloudflared on the server --> 127.0.0.1:8080
    --> frontend container (Next.js, max 512 MB) --/api/*--> backend container (FastAPI, max 384 MB)
    --> SQLite file on the Docker volume stays_database
```

| Piece | Where |
|---|---|
| `compose.yaml` | The repository, checked out on the server at the deployed commit |
| `.env` | Next to `compose.yaml`. Says which images to run. Never committed |
| Images | `ghcr.io/<github-user>/stays-frontend:<sha>` and `ghcr.io/<github-user>/stays-backend:<sha>` |
| Database | `/data/app.db` inside the backend container, on the volume `stays_database` |
| Backups | `~/stays-backups` on the server, and a copy somewhere else |

Every command below runs in the folder with `compose.yaml` (`~/stays`), unless it says otherwise.

## 1. Before you start

```bash
uname -m                          # must say x86_64 (the images are built for it)
free -h                           # how much memory the other apps leave free
sudo ss -ltnp | grep ':8080 '     # must print nothing: port 8080 must be free
docker --version && docker compose version
```

- If `uname -m` says `aarch64`, change `runs-on` of `build-images` in `.github/workflows/build.yml` to
  `ubuntu-24.04-arm`, as its comment says.
- If port 8080 is taken, change `127.0.0.1:8080:3000` in `compose.yaml` to another port, and use that
  port everywhere below.
- If Docker is missing **(untested)**:

  ```bash
  curl -fsSL https://get.docker.com -o get-docker.sh
  sudo sh get-docker.sh
  sudo usermod -aG docker "$USER"   # then log out and in again, so docker works without sudo
  ```

- On GitHub, the latest run of **Test and build images** for the commit you want must be green. It
  pushes both images tagged with that commit's SHA.

## 2. First deploy

**Get the files.** The repository is public, so no key is needed.

```bash
git clone https://github.com/<github-user>/<repo>.git ~/stays
cd ~/stays
git checkout <sha>                # the same commit as the images, so compose.yaml matches them
```

**Say which images to run.**

```bash
cp .env.example .env
nano .env
```

```bash
IMAGE_PREFIX=ghcr.io/<github-user>/stays
TAG=<sha>
```

**Let the server pull the images (untested).** A new package on GitHub's registry is usually private,
so check its visibility under **Packages** on your GitHub profile. If it is private, choose one:

- Make them public: on GitHub, open your profile, **Packages**, then `stays-frontend` and
  `stays-backend`, **Package settings**, **Change visibility**, **Public**. Nothing else is needed.
- Or keep them private, and log the server in with a classic token that has only `read:packages`:

  ```bash
  read -s CR_TOKEN                  # paste the token, then press Enter
  echo "$CR_TOKEN" | docker login ghcr.io -u <github-user> --password-stdin
  unset CR_TOKEN
  ```

**Start it.**

```bash
docker compose pull
docker compose up -d --no-build   # --no-build: never try to build on this server
docker compose ps                 # wait until both say (healthy), about 30 seconds
```

**Add the sample data.** This only fills an empty database.

```bash
docker compose exec backend python -m app.seed.run
```

**Check it on the server.**

```bash
curl -s http://127.0.0.1:8080/api/health                          # {"status":"ok",...}
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/   # 200
```

**Connect the tunnel (untested).** `cloudflared` already runs for the other apps. Add one public
hostname that points at `http://127.0.0.1:8080`. How depends on how your tunnel is managed:

- **In the Cloudflare dashboard** (the tunnel runs with a token): Zero Trust, **Networks**, **Tunnels**,
  your tunnel, **Public hostname**, **Add a public hostname**. Choose your hostname, type `HTTP`, URL
  `127.0.0.1:8080`, and save. `cloudflared` picks it up without a restart.
- **In a config file** (usually `/etc/cloudflared/config.yml`): add a rule above the last catch-all rule,
  then create the DNS record and restart.

  ```yaml
  ingress:
    - hostname: <your-hostname>
      service: http://127.0.0.1:8080
    # ... the rules of your other apps stay here ...
    - service: http_status:404
  ```

  ```bash
  cloudflared tunnel ingress validate
  cloudflared tunnel route dns <tunnel-name> <your-hostname>
  sudo systemctl restart cloudflared
  ```

**Check it from outside (untested).**

```bash
curl -s https://<your-hostname>/api/health
```

Then open the site in a browser, choose **Try as a guest**, book a stay and find it in My Trips. The login
cookie is `Secure`, so logging in only works over HTTPS (or on `localhost`).

## 3. Update to a new version

Wait for the run of **Test and build images** on the new commit to be green. Then:

```bash
cd ~/stays
grep '^TAG=' .env                 # write down the current SHA, in case you roll back
```

Back up the database (section 5), then:

```bash
NEW=<sha>
git fetch
git checkout "$NEW"
sed -i "s/^TAG=.*/TAG=$NEW/" .env
docker compose pull
docker compose up -d --no-build
docker compose ps                 # both (healthy) again
curl -s http://127.0.0.1:8080/api/health
```

The site is down for a few seconds while the containers restart. The database volume is not touched.

**If the new version changes an existing table.** The app creates missing tables when it starts, but it
never changes a table that exists. A new table is fine. A new column in an old table is not: reset the
sample data (section 4), or the API will fail on that table.

**Free the disk later.** Each pair of images took about 0.8 GB on the test machine. Remove versions you no longer need,
but keep the one before the current one for a rollback:

```bash
docker image ls 'ghcr.io/<github-user>/stays-*'
docker image rm ghcr.io/<github-user>/stays-frontend:<old-sha> ghcr.io/<github-user>/stays-backend:<old-sha>
```

Don't run `docker system prune` or `docker image prune -a` on a shared server: they also remove what the
other apps need.

## 4. Seed and reset the sample data

```bash
docker compose exec backend python -m app.seed.run            # fills an empty database only
docker compose exec backend python -m app.seed.run --reset    # deletes everything, then fills it again
```

`--reset` deletes every account, home and booking made on the live site, so back up first. The sample
stays are placed around the day the seed runs, so reset before a demo if the data is weeks old.
Requests made during the reset, which takes a few seconds, may fail.

## 5. Back up and restore

**Back up.** This uses SQLite's own online backup, which gives a complete copy while the site keeps
running. Copying `app.db` by hand could miss the latest bookings, which wait in the `app.db-wal` file.

```bash
mkdir -p ~/stays-backups
docker compose exec backend python -c "import sqlite3; sqlite3.connect('/data/app.db').backup(sqlite3.connect('/data/backup.db'))"
docker compose cp backend:/data/backup.db ~/stays-backups/stays-$(date +%F-%H%M).db
docker compose exec backend rm /data/backup.db
```

Check a backup. Ubuntu already has `python3`:

```bash
python3 -c "import sqlite3, sys; c = sqlite3.connect(sys.argv[1]); print(c.execute('pragma integrity_check').fetchone()[0], c.execute('select count(*) from bookings').fetchone()[0], 'bookings')" ~/stays-backups/<file>.db
```

Keep a copy off the server too, for example from your own computer:

```bash
scp <server>:stays-backups/<file>.db .
```

**Every night (untested).** Add this with `crontab -e`. In a crontab `%` must be written `\%`, and `-T`
is needed because cron has no terminal. The last line deletes backups older than 14 days.

```bash
30 2 * * * cd $HOME/stays && docker compose exec -T backend python -c "import sqlite3; sqlite3.connect('/data/app.db').backup(sqlite3.connect('/data/backup.db'))" && docker compose cp backend:/data/backup.db $HOME/stays-backups/stays-$(date +\%F).db && docker compose exec -T backend rm /data/backup.db
45 2 * * * find $HOME/stays-backups -name 'stays-*.db' -mtime +14 -delete
```

**Restore.** Stop the API, copy the backup over the database with a one-off container that runs as the
same user as the API, then start it again. The website shows errors for those few seconds.

```bash
docker compose stop backend
docker compose run --rm --no-deps -v "$HOME/stays-backups:/backups:ro" backend \
  sh -c 'cp /backups/<file>.db /data/app.db && rm -f /data/app.db-wal /data/app.db-shm'
docker compose start backend
docker compose ps                 # backend (healthy) again
```

The `rm` removes SQLite's side files of the old database, so they can't be mixed into the restored one.

## 6. Memory and logs

```bash
docker stats --no-stream          # memory of every container; ours are stays-frontend-1 and stays-backend-1
free -h                           # memory of the whole server
docker compose ps                 # running and (healthy)?
docker compose logs --tail=100 backend
docker compose logs -f frontend   # follow live, Ctrl+C to stop
```

Measured on the test machine (Docker on an arm64 laptop, so the server's numbers may differ a little):

| Container | Limit | Just started | After about 140 page loads and 6 logins at once |
|---|---|---|---|
| `stays-backend-1` | 384 MB | 59 MB | 70 MB |
| `stays-frontend-1` | 512 MB | 42 MB | 91 MB |

So the two together usually need under 200 MB. If a container goes over its limit, the kernel stops it and
Docker starts it again (`restart: unless-stopped`). To see if that happened:

```bash
docker inspect stays-backend-1 --format '{{.State.OOMKilled}} restarts={{.RestartCount}}'
```

Each container keeps at most three log files of 10 MB. After a server reboot Docker starts both
containers again by itself, as long as Docker starts on boot (`systemctl is-enabled docker`).

## 7. Roll back

Go back to the SHA you wrote down before the update:

```bash
OLD=<previous-sha>
git checkout "$OLD"
sed -i "s/^TAG=.*/TAG=$OLD/" .env
docker compose pull               # quick if the old images are still on the server
docker compose up -d --no-build
```

This changes the code, not the data. If the new version damaged the data, also restore the backup you
took before the update (section 5).

## 8. If the server has to build the images

Prefer the images from GitHub Actions. On the test machine, the largest single process of the Next.js
build used about 670 MB, and the build starts several worker processes, so on a 2 GB server that already
runs other apps it can run out of memory. If building there is the only option **(untested)**, add a
temporary swap file and build one image at a time:

```bash
free -h                                       # see what is free first
sudo fallocate -l 2G /swapfile-stays
sudo chmod 600 /swapfile-stays
sudo mkswap /swapfile-stays
sudo swapon /swapfile-stays

# in .env: IMAGE_PREFIX=stays and TAG=<sha>
docker compose build backend
docker compose build frontend
docker compose up -d

sudo swapoff /swapfile-stays
sudo rm /swapfile-stays
docker builder prune -f                       # removes only build cache, not images or containers
```

The other apps will be slower during the build.

Another option **(untested)** is to build on your own computer and copy the images over SSH. On an arm64
laptop the `linux/amd64` build is emulated and slow.

```bash
docker buildx build --platform linux/amd64 -t stays-backend:<sha> --load backend
docker buildx build --platform linux/amd64 -t stays-frontend:<sha> --load frontend
docker save stays-backend:<sha> stays-frontend:<sha> | gzip | ssh <server> 'gunzip | docker load'
```

Then, on the server, set `IMAGE_PREFIX=stays` and `TAG=<sha>` in `.env` and run
`docker compose up -d --no-build`.
