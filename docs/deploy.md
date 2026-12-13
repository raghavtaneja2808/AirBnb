# Deploying

See also: [high-level design](hld.md) · [low-level design](lld.md) · [database](database.md)

The live demo runs in two places:

- **The website** (Next.js) on **Vercel**, which builds it again on every push to `main`.
- **The API** (FastAPI) and its SQLite file in **one Docker container on an AWS EC2 server** (Ubuntu,
  x86_64, 2 GB of memory, shared with other apps). The server runs the image that GitHub Actions built,
  so it never builds anything itself.

The live site is at https://frontend-rose-eight-50.vercel.app. The API on the server runs the image of
commit `9a31a23`; the backend hasn't changed since, so newer images hold the same API.

Everything here was done on the real server, except the step marked **(untested)**.

In the commands, `<sha>` is the full 40-character commit id of the version you want, and `<server-ip>`
is the server's public IP. The IP is left out of this public repo on purpose; Vercel's `API_ORIGIN`
setting is the only place that needs it.

## How it fits together

```
Visitor --HTTPS--> Vercel (Next.js) --/api/*, plain HTTP--> <server-ip>:8080
    --> backend container (FastAPI, max 384 MB) --> SQLite file on the Docker volume stays_database
```

The browser only ever talks to the Vercel address. Next.js on Vercel forwards `/api/*` to the server, so
there is no CORS setup and the login cookie belongs to the website's own address.

| Piece | Where |
|---|---|
| Website | A Vercel project with the root directory `frontend` |
| `API_ORIGIN` | A Vercel environment variable: where the website finds the API |
| API image | `ghcr.io/raghavtaneja2808/stays-backend:<sha>`, built by GitHub Actions |
| API container | `stays-backend` on the EC2 server, port 8080 on the server to 8000 in the container |
| Database | `/data/app.db` inside the container, on the volume `stays_database` |
| Backups | `~/stays-backups` on the server, and a copy somewhere else |

The commands on the server use `sudo`, because the `ubuntu` user is not in the `docker` group. Run
`sudo usermod -aG docker ubuntu` and log in again if you'd rather leave it out.

## 1. Before you start

On the server:

```bash
uname -m                          # must say x86_64 (the images are built for it)
free -h                           # how much memory the other apps leave free
sudo ss -ltnp | grep ':8080 '     # must print nothing: port 8080 must be free
docker --version
```

- If `uname -m` says `aarch64`, change `runs-on` of `build-images` in `.github/workflows/build.yml` to
  `ubuntu-24.04-arm`, as its comment says.
- If port 8080 is taken, use another port on the left of `-p 8080:8000` below, and everywhere else.
- If Docker is missing:

  ```bash
  curl -fsSL https://get.docker.com -o get-docker.sh
  sudo sh get-docker.sh
  ```

- On GitHub, the latest run of **Test and build images** for the commit you want must be green. It
  pushes both images, tagged with that commit's SHA. The images are public, so the server needs no login
  to download them.

## 2. Start the API on the server

```bash
sudo docker run -d --name stays-backend --restart unless-stopped \
  -p 8080:8000 \
  -e DATABASE_URL=sqlite:////data/app.db \
  -e SECURE_COOKIES=true \
  -v stays_database:/data --memory 384m \
  ghcr.io/raghavtaneja2808/stays-backend:9a31a230df2cbe1351c738629131fa447801e5f3
```

What each part does:

| Part | Why |
|---|---|
| `-d`, `--name stays-backend` | Run in the background, with a name for the commands below |
| `--restart unless-stopped` | Start again after a crash or a server reboot |
| `-p 8080:8000` | Port 8080 on the server goes to port 8000 in the container |
| `-e SECURE_COOKIES=true` | The login cookie is only sent over HTTPS. Visitors use Vercel's HTTPS address |
| `-v stays_database:/data` | The database lives on a volume, so it survives new versions of the container |
| `--memory 384m` | The API can't take memory the other apps need |

Docker keeps a container's logs without limit by default. At the next update, add
`--log-opt max-size=10m --log-opt max-file=3` to the command to cap them at 30 MB.

Add the sample data, which only fills an empty database, then check:

```bash
sudo docker exec stays-backend python -m app.seed.run
curl -s http://127.0.0.1:8080/api/health          # {"status":"ok",...}
```

**Open the port.** In the AWS console: EC2, the instance, **Security**, its security group,
**Edit inbound rules**, **Add rule**: type **Custom TCP**, port `8080`, source **Anywhere-IPv4**
(`0.0.0.0/0`). Vercel has no fixed IP addresses, so the rule can't be narrower. A rule whose source is
another security group only lets in AWS machines, not Vercel.

From your own computer:

```bash
curl -m 10 http://<server-ip>:8080/api/health     # {"status":"ok",...}
```

A timeout here means the port is still closed. The API speaks plain HTTP, so `https://` fails.

## 3. Put the website on Vercel

1. On Vercel, import the GitHub repository and set **Root Directory** to `frontend`. Vercel finds
   Next.js by itself.
2. In **Settings, Environment Variables**, add `API_ORIGIN` = `http://<server-ip>:8080`, with no slash at
   the end, for Production and Preview.
3. Deploy. `API_ORIGIN` is read while the site is built, so after changing it, deploy again.

Check through the website's own address:

```bash
curl -s https://frontend-rose-eight-50.vercel.app/api/health   # the API's answer, passed on by Vercel
```

Then open the site, choose **Try as a guest**, book a stay and find it in My Trips.

If pages load but show no homes, or the browser console shows 500 or 502 errors for `/api/...`, Vercel
can't reach the API: check the port rule, the IP and `API_ORIGIN`, in that order.

## 4. Update to a new version

**The website** updates by itself: Vercel builds every push to `main`.

**The API** needs a new container. Wait for **Test and build images** on the new commit to be green,
back up the database (section 6), then:

```bash
sudo docker pull ghcr.io/raghavtaneja2808/stays-backend:<new-sha>
sudo docker rm -f stays-backend
# then the docker run command from section 2, with <new-sha>
```

The API is down for a few seconds. The volume is not touched, so accounts and bookings stay.

**If the new version changes an existing table.** The app creates missing tables when it starts, but it
never changes a table that exists. A new table is fine. A new column in an old table is not: reset the
sample data (section 5), or the API will fail on that table.

**Free the disk later.** Remove images you no longer need, but keep the one before the current one for
a rollback:

```bash
sudo docker image ls 'ghcr.io/raghavtaneja2808/stays-*'
sudo docker image rm ghcr.io/raghavtaneja2808/stays-backend:<old-sha>
```

Don't run `docker system prune` or `docker image prune -a` on a shared server: they also remove what the
other apps need.

## 5. Seed and reset the sample data

```bash
sudo docker exec stays-backend python -m app.seed.run            # fills an empty database only
sudo docker exec stays-backend python -m app.seed.run --reset    # deletes everything, then fills it again
```

`--reset` deletes every account, home and booking made on the live site, so back up first. The sample
stays are placed around the day the seed runs, so reset before a demo if the data is weeks old.

## 6. Back up and restore

**Back up.** This uses SQLite's own online backup, which gives a complete copy while the site keeps
running. Copying `app.db` by hand could miss the latest bookings, which wait in the `app.db-wal` file.

```bash
mkdir -p ~/stays-backups
sudo docker exec stays-backend python -c "import sqlite3; sqlite3.connect('/data/app.db').backup(sqlite3.connect('/data/backup.db'))"
sudo docker cp stays-backend:/data/backup.db ~/stays-backups/stays-$(date +%F-%H%M).db
sudo docker exec stays-backend rm /data/backup.db
```

Check a backup. Ubuntu already has `python3`:

```bash
python3 -c "import sqlite3, sys; c = sqlite3.connect(sys.argv[1]); print(c.execute('pragma integrity_check').fetchone()[0], c.execute('select count(*) from bookings').fetchone()[0], 'bookings')" ~/stays-backups/<file>.db
```

Keep a copy off the server too, for example from your own computer:

```bash
scp ubuntu@<server-ip>:stays-backups/<file>.db .
```

**Restore (untested).** Stop the API, copy the backup over the database with a one-off container that
uses the same image and volume, then start the API again.

```bash
sudo docker stop stays-backend
sudo docker run --rm -v stays_database:/data -v "$HOME/stays-backups:/backups:ro" \
  --entrypoint sh ghcr.io/raghavtaneja2808/stays-backend:<sha> \
  -c 'cp /backups/<file>.db /data/app.db && rm -f /data/app.db-wal /data/app.db-shm'
sudo docker start stays-backend
```

The `rm` removes SQLite's side files of the old database, so they can't be mixed into the restored one.

## 7. Memory and logs

```bash
sudo docker stats --no-stream stays-backend   # memory and CPU of the API
free -h                                       # memory of the whole server
sudo docker ps                                # is stays-backend "Up"?
sudo docker logs --tail 100 stays-backend
sudo docker logs -f stays-backend             # follow live, Ctrl+C to stop
```

On a test machine the API used about 60 MB when it started and 70 MB after 140 page loads. If it ever
goes over its 384 MB limit, the kernel stops it and Docker starts it again. To see if that happened:

```bash
sudo docker inspect stays-backend --format '{{.State.OOMKilled}} restarts={{.RestartCount}}'
```

## 8. Roll back

Run the previous image again. This changes the code, not the data:

```bash
sudo docker rm -f stays-backend
# then the docker run command from section 2, with <previous-sha>
```

For the website, open **Deployments** on Vercel and promote the previous deployment back to production.

## 9. Known limits of this setup

- **The hop from Vercel to the API is plain HTTP.** Visitors use HTTPS to Vercel, but passwords and login
  cookies cross the internet unencrypted between Vercel and the server. That is acceptable for a demo
  with sample accounts only. The fix is HTTPS in front of the API, such as Caddy or Nginx with a domain
  and a certificate.
- **Live chat updates need a reload on the hosted site.** Vercel's forwarding doesn't carry WebSockets on
  to another server. Sending works, and new messages appear when the page or the conversation is opened
  again. Live delivery works locally and with Docker Compose (section 10), where Next.js runs as its own
  server.
- **Port 8080 is open to everyone,** so the API can also be called directly, not only through the website.
  It applies the same checks either way.
- **The IP address can change.** Without an Elastic IP, stopping and starting the instance gives it a new
  IP. Then update `API_ORIGIN` on Vercel and deploy again.

## 10. Another option: the whole site on one server with Docker Compose

`compose.yaml` runs both images on one server: the website (at most 512 MB) and the API (at most 384 MB).
The website listens on `127.0.0.1:8080` only, and forwards `/api/*` to the API over Docker's private
network, WebSockets included. This was tested on a test machine through `http://127.0.0.1:8080`. To
publish it, put a reverse proxy with HTTPS in front of that port.

```bash
git clone https://github.com/raghavtaneja2808/AirBnb.git ~/stays
cd ~/stays
git checkout <sha>                # the same commit as the images, so compose.yaml matches them
cat > .env <<'EOF'
IMAGE_PREFIX=ghcr.io/raghavtaneja2808/stays
TAG=<sha>
EOF
sudo docker compose pull
sudo docker compose up -d --no-build      # --no-build: never build on this server
sudo docker compose ps                    # wait until both say (healthy), about 30 seconds
sudo docker compose exec backend python -m app.seed.run
```

It uses the same volume name, `stays_database`, so stop the single `stays-backend` container first and
the data carries over.

Measured on the test machine (Docker on an arm64 laptop, so a server's numbers may differ a little):

| Container | Limit | Just started | After about 140 page loads and 6 logins at once |
|---|---|---|---|
| `stays-backend-1` | 384 MB | 59 MB | 70 MB |
| `stays-frontend-1` | 512 MB | 42 MB | 91 MB |

**Don't build the website on a 2 GB server.** On the test machine, the largest single process of the
Next.js build used about 670 MB, and the build starts several worker processes, so on a small server that
already runs other apps it can run out of memory. Use the images from GitHub Actions.
