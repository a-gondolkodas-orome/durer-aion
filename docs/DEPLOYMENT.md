# Deploying the online competition round

`verseny.durerinfo.hu` runs on one virtual machine, as one `docker compose` stack, brought
up by hand over ssh. The machine checks out the repository and builds everything itself —
there is no pipeline and no registry.

We used AWS or Azure for deployment, but generally, the deployment is done in a virtual
machine, generally available almost everywhere. For cross vendor compatibility, please use
an Ubuntu installer for your instance.

Testers who only need to try the games and the UX get a lighter option with no server at
all — see *Deploying the dry run for testers in the year's private repo* at the end.

`npm run stack:prod` starts three containers, defined in
[`docker-compose.yml`](../docker-compose.yml):

| service | what it is |
| --- | --- |
| `web` | nginx on port 80. Serves the built frontend, proxies `/socket.io/`, `/team` and `/game` to the backend. |
| `backend` | the node server on port 8000, not published — only `web` reaches it. |
| `postgres` | the database, in a named volume. |

The frontend is not in any image: nginx bind-mounts `apps/online-frontend/dist` from the
host and `stack:prod` runs `npm run build` to fill it, which is why the machine needs the
Node toolchain and not just docker. The backend creates the tables on first boot, and changes
them when a release needs it ([*Changing the database*](DEVELOPMENT.md#changing-the-database)).

## Live competition vs. test drive

The steps below are the live deployment. To test the runbook itself on a throwaway
machine, follow the same steps with the right-hand values — each is repeated as a
`> **Test drive:**` note where it applies.

| | live competition | test drive |
| --- | --- | --- |
| code from | the year's private repo, deploy key | the public repo, HTTPS clone |
| domain | the real subdomain, static IP | a subdomain of one you already own |
| `.env.docker` | real secrets, rotated afterwards | throwaway values, still off the samples |
| teams | the real TSV; the `.export` goes back to the organisers | `scripts/test.tsv` |
| database | must survive until results are exported; there are no backups | expendable |
| HTTP→HTTPS redirect | wanted; goes in the untracked `nginx-tls.conf` | optional |
| certificate renewal | set up the cron | skip |
| afterwards | stays up | tear the machine down **and delete the DNS record** |

## What the machine needs

- **Ubuntu 24.04 LTS.** Anything Debian-shaped works; the commands below are apt.
- **2 vCPU, 4 GB RAM.** The builds need it, not the serving.
- **A public IPv4**, with inbound **22, 80 and 443** — nothing else.
- **~20 GB disk.**

Everything after provisioning is identical across providers. Sizes that match, with rough
costs at the time of writing and what actually stops the bill:

| provider | size | ~cost | stopping the bill |
| --- | --- | --- | --- |
| Azure | Standard B2s | ~$30/mo, ~$0.042/h | deallocating stops compute, the managed disk keeps billing |
| DigitalOcean | Basic, 2 vCPU / 4 GB / 80 GB | $24/mo, $0.036/h | **destroy** the droplet; powering it off still bills |
| AWS | t3.medium | ~$30/mo, ~$0.042/h | stopping stops compute, the EBS volume keeps billing |

## 0. First minutes on the machine

### Patching

Patch it — the realistic risk to a box that lives for weeks is an unpatched service:

```bash
apt update && apt upgrade -y
```

If it asks about a locally modified `sshd_config`, keep the local version: those edits are
the image's, and the patched binary installs either way.

Then reboot, with `sudo reboot` if it asks for one.

<details>
<summary>Optional: keep it patched automatically</summary>

**Optional, for a machine that will live longer than the drive:** keep it patched by
itself. The rest of this section's upgrade advice only applies if you do this.

```bash
apt install unattended-upgrades
dpkg-reconfigure -plow unattended-upgrades
```

Unattended upgrades take security updates only and do not reboot on their own
(`grep Automatic-Reboot /etc/apt/apt.conf.d/50unattended-upgrades`), but they do restart
services — and a `docker-ce` or `containerd.io` upgrade bounces every container. Keep them
out of it:

```
// /etc/apt/apt.conf.d/51durer-blacklist
Unattended-Upgrade::Package-Blacklist {
    "docker-ce";
    "docker-ce-cli";
    "containerd.io";
};
```

**And stop the timers for the competition window**, so nothing at all moves while teams are
playing:

```bash
sudo systemctl stop apt-daily.timer apt-daily-upgrade.timer   # start them again afterwards
```

</details>

### Users

Then make a non-root user. Everything below runs as that user — `npm` as root leaves
root-owned files in `node_modules`:

```bash
adduser deploy
usermod -aG sudo deploy
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy
```

**Log in as it from a second terminal before closing the first.**

**Optional, and worth it on anything that outlives the drive:** close root's own door, since
cloud images often ship `PermitRootLogin yes`.

```bash
printf 'PermitRootLogin prohibit-password\nPasswordAuthentication no\n' \
  | sudo tee /etc/ssh/sshd_config.d/99-hardening.conf
sudo sshd -t && sudo systemctl reload ssh
sshd -T | grep -E 'permitrootlogin|passwordauthentication'
```

A drop-in rather than an edit to `/etc/ssh/sshd_config`, because the `Include` at the top of
that file means later lines in it lose to whatever the directory already sets. `sshd -t`
validates before the reload.

### Swap

Add swap on anything at or below 4 GB — the builds are what need it:

```bash
sudo dd if=/dev/zero of=/swapfile bs=1M count=2048
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

`swapon` lasts only until the next reboot. This line is what brings the file back after
one:

```bash
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

### Tmux

Optionally work inside `tmux`, since a dropped ssh session kills the build in progress:

```bash
sudo apt install tmux -y
tmux new -s deploy
```

## 1. Install docker

```bash
# Docker's own GPG key
sudo apt-get update
sudo apt-get install ca-certificates curl gnupg
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# their repository
echo \
  "deb [arch="$(dpkg --print-architecture)" signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  "$(. /etc/os-release && echo "$VERSION_CODENAME")" stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install docker-ce docker-compose-plugin
```

Put yourself in the `docker` group — the npm scripts call `docker compose` without `sudo`:

```bash
sudo usermod -aG docker $USER
newgrp docker
```

Never `sudo npm run …`; it leaves root-owned files in `node_modules`.

## 2. Get the code

The competition game stays secret until after the competition, so the live deployment
clones the year's **private** repository. That needs a deploy key:
[generate a keypair](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent)
on the machine, add the public half to that repository's deploy keys, and point ssh at the
private half in `~/.ssh/config` — an `ssh-agent` does not survive a reboot:

```
Host github.com
	HostName github.com
	IdentityFile ~/.ssh/deploy_key
	User git
```

```bash
sudo apt install git -y
git clone git@github.com:a-gondolkodas-orome/<the-private-repo>.git
cd <the-private-repo>
```

> **Test drive:** no key needed — `git clone https://github.com/a-gondolkodas-orome/durer-aion.git`.

## 3. Install Node

The exact version in [`.nvmrc`](../.nvmrc) — the same one CI and the backend image pin.
From inside the checkout, [nvm](https://github.com/nvm-sh/nvm) reads it:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash
source ~/.bashrc
nvm install    # picks up .nvmrc
```

## 4. Configure

```bash
npm ci
npm run setup   # creates the gitignored .env files from their committed samples
```

Edit `.env.docker` before the first `up`:

- `ADMIN_CREDENTIALS` — the admin pages' basic-auth password. Sample value `admin`.
- `BOT_CREDENTIALS` — sample value `bot_passwd`.
- `POSTGRESQL_PASSWORD` — sample value `postgres_passwd`. It is also in the backend's
  `DATABASE_URL`, so change it here and nowhere else.

The commented-out `IMAGE_UPLOAD_*` lines turn on the problem editor's image upload
([*Image uploads*](#image-uploads)); left out, the editor takes image URLs only.

`BOT_FAILURE` is in no sample and stays unset for a competition: a bot whose strategy fails
then gets a random legal move played for it, noted in the match log. Add `BOT_FAILURE=stall`
on a test drive, so the failure stalls the match where a tester sees it.

The other files `npm run setup` creates are frontend build settings; the samples are fine.
[`DEVELOPMENT.md`](DEVELOPMENT.md), under *Configuration you may want to change*, says what reads
which.

> **Test drive:** throwaway values are fine, but still change all three credentials off the
> samples — the machine is on the internet.

## 5. Close the ports

Use the provider's firewall — Azure network security group, DigitalOcean cloud firewall,
AWS security group — and allow **22, 80 and 443** inbound only.

The stack publishes nothing else: postgres has no `ports:` in `docker-compose.yml`, only in
the dev overlay, and there on loopback. The firewall is what keeps it that way if a later
change publishes something. Host `ufw` is not enough on its own — docker's own iptables
rules for published ports bypass it.

## 6. Bring it up

```bash
npm run stack:prod
```

Builds the frontend, builds the backend image, starts the three containers detached, and
returns only once the backend and nginx are healthy. When they are not:

```bash
npm run stack:ps
npm run stack:logs   # Ctrl-C stops following, not the stack
```

### The strategy games' gate

A strategy game's code reaches a browser only once its team has started the game (#643).
The build writes each game to `dist/gated/strategy/<folder>.js`, and fails if a game's code
lands anywhere else in `dist`. The page loads its game from `/team/me/strategy-client.js`,
which the backend answers only for a started match, with an `X-Accel-Redirect` to that
game's file; nginx's `location /gated/` is `internal`, so nothing else reaches it.
After bringing the stack up, check that both ways in are shut to a visitor:

```bash
curl -i https://verseny.durerinfo.hu/team/me/strategy-client.js
```

answers `401` (no session), and

```bash
curl -i https://verseny.durerinfo.hu/gated/strategy/sablon.js
```

answers `404`, though the file is in `dist/gated/strategy/`. On the local stack, use
`http://localhost` instead of the domain.

## 7. Import the teams

Drop the team list into `scripts/` on the host — that directory is bind-mounted
into the container — and name it. It may be tab-separated or a CSV ([`ADMIN.md`](ADMIN.md)
§ *Importing teams*), named `.tsv`, `.csv` or `.txt`: those are what `.gitignore` and
`.dockerignore` keep out of the repo and the image.

```bash
docker compose --env-file=.env.docker exec -T backend ./scripts/import_teams.sh scripts/<file>.tsv > scripts/<file>.tsv.export
```

The importer prints the export, the same rows plus the generated join codes, and
your shell writes it to `scripts/<file>.tsv.export`; its messages go to the
terminal. `-T` keeps them out of the file, which a terminal would merge in, with
CRLF line endings. The shell empties its target before the import starts, so never
redirect over a file you still need. The admin page's upload does the same job
through the browser, and its download has every team's code.

Each row's `Verseny` column names its team's competition, such as
`20 online C`, or its id, so one file holds every competition of the round. The
admin page's **Versenyek** tab lists the competitions with what to write.

**Start windows.** Before codes go out, check on the same tab when each
competition's teams may start their matches (*Indítási ablak*), and set the
round's window on the competition's edit page, which the column links to, if
it has none: without one, a team can start at any time. A competition held in
code keeps its config there, and its window alone can be changed. Give a testing code a wide window of its own, such as 2001
to 2099, in the TSV's `Indítás ettől` and `Indítás eddig` columns, so it can play before
and after the round; a team writing the round late gets its own day the same
way. [`ADMIN.md`](ADMIN.md) § *Start windows* says how the windows combine.

Teams cannot be deleted. A bad import is undone by dropping the volume
(`npm run stack:down -- --volumes`) and importing again. Once join codes have gone
out, import the `.export` rather than the original TSV: it carries the codes, where
the original would generate new ones. Redirect that run to a new name, since a
redirect onto its own input empties it before the importer reads it:

```bash
docker compose --env-file=.env.docker exec -T backend ./scripts/import_teams.sh scripts/<file>.tsv.export > scripts/<file>-2.tsv.export
```

You can also run the importer as a one-off container without the stack:

```bash
docker compose --env-file=.env.docker run --rm -T backend ./scripts/import_teams.sh scripts/<file>.tsv > scripts/<file>.tsv.export
```

> **Test drive:** `npm run teams:import` runs the same thing against `scripts/test.tsv`.

## 8. A domain and HTTPS

<details>

<summary>Point an A record at the machine and wait for it to resolve</summary>

Point an A record at the machine and wait for it to resolve — until it does, the certificate
below has nothing to validate against:

```bash
dig +short @1.1.1.1 verseny.durerinfo.hu   # the machine's IP, once it answers at all
```

A public resolver rather than the machine's own, which may still be holding the `NXDOMAIN`
it cached before the record existed. A name nobody has asked for yet answers within seconds
of the record being created; one you queried too early takes as long as the zone's negative
cache instead, typically 5 to 60 minutes.

The machine's address is its own for as long as it exists, so that is enough. A reserved
address (DigitalOcean reserved IP, AWS elastic IP) buys something else — rebuilding the
machine under an unchanged DNS record — which is worth having live and not on a drive. It
also bills while *unattached*, so taking one adds a third thing to release at teardown.

</details>

<details>
<summary>Set Up HTTPS</summary>

Issue the certificate with the stack up — nginx serves the challenge out of `dist`, so
nothing has to stop:

```bash
sudo mkdir -p /etc/letsencrypt
sudo docker run --rm \
  -v /etc/letsencrypt:/etc/letsencrypt \
  -v "$PWD/apps/online-frontend/dist:/webroot" \
  certbot/certbot certonly --webroot -w /webroot \
  -d verseny.durerinfo.hu --agree-tos -m you@example.com -n
```

Then write the TLS half of the nginx config. **`nginx-tls.conf` is a new file you create**,
at the root of the checkout beside `docker-compose.yml`; it is gitignored, because it names
this machine's certificate and belongs to no other.

The tracked config it extends is `apps/online-frontend/nginx/nginx.conf`, which includes
`/etc/nginx/tls/*.conf`. The compose override below mounts your new file there, so nothing
tracked is edited.

These four lines are the whole file. The include sits *inside* the `server` block that is
already there, next to its `listen 80;`, so this is a fragment spliced into that block —
no `server { }` of its own, no braces at all:

```nginx
listen              443 ssl;
server_name         verseny.durerinfo.hu;
ssl_certificate     /etc/letsencrypt/live/verseny.durerinfo.hu/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/verseny.durerinfo.hu/privkey.pem;
```

**TLS has to terminate in this nginx, in the same `server` block that proxies to the
backend** — which is what the include gives you. The tracked config sets `X-Forwarded-Proto
$scheme` on every proxied location, and that header is the only way the backend knows to
put `Secure` on the team's session cookie
(`apps/online-backend/src/server/team_session.ts`). Anything that hands this nginx a plain
HTTP request — a proxy on the host, or a second `server` block forwarding to port 80 —
makes `$scheme` say `http`, and the cookie ships without `Secure` while everything appears
to work.

The same block sets `X-Forwarded-For $remote_addr`, which is the client the backend counts
join-code and admin-password attempts against (`apps/online-backend/src/server/rate_limit.ts`).
A proxy in front of this nginx costs that too, and less quietly: every team would then arrive
from one address and share one allowance, so a competition's worth of mistyped codes would
lock everybody out together, and anyone guessing at the admin password would lock the
organisers out with them. If one has to be there, it must pass the client's address through
and this nginx must stop overwriting it.

The tracked config also caps the socket.io connections one address may hold at once
(`limit_conn` on `/socket.io/`, 300), sized for a school whose teams all come through one NAT
address; a connection past it is answered 429, and the board shows the connection lost. A
proxy in front collapses every team into that one address too. If a school reports boards
that will not connect while others work, `docker compose --env-file=.env.docker logs web`
shows `limiting connections by zone "socketio_per_address"`. The number is baked into the
`web` image, so raising it is an edit to `apps/online-frontend/nginx/nginx.conf` and the
`npm run stack:prod` of step 9.

Behind that, the backend lets a socket's packets through only with its match's credentials,
and counts the failures per address (`socket_guard.ts`); a proxy in front collapses that count
the same way, and one team's mistakes would then lock every team out of loading a board. What
a team's boards send is limited per team. A socket past its limit, or one from an address
locked out by its failures, is disconnected: that board shows the connection lost until the
team reloads the page, since socket.io does not reconnect after a disconnect the server made.
A lockout lasts a minute, so a reload within it is disconnected again.

Then `docker-compose.tls.yml`, beside `docker-compose.yml` in the checkout, opening the port
and mounting both the certificates and that file:

```yaml
services:
  web:
    ports:
      - 443:443
    volumes:
      - /etc/letsencrypt:/etc/letsencrypt:ro
      - ./nginx-tls.conf:/etc/nginx/tls/tls.conf:ro
```

Add `COMPOSE_FILE=docker-compose.yml:docker-compose.tls.yml` to `.env.docker`, so every
`--env-file=.env.docker` command, `stack:prod` included, picks up the override. Without it
`up` drops port 443 and still reports success, so check before rebuilding:

```bash
docker compose --env-file=.env.docker config | grep 443   # must print the port
npm run stack:prod
```

**For the live deployment, once that certificate exists**, send plain HTTP to HTTPS by
adding this to `nginx-tls.conf` and reloading nginx (below). Certbot's renewal fetches its
challenge over plain HTTP, so that one path has to survive the redirect; everything else on
port 80 goes to HTTPS before it can reach a proxied location, which is what keeps a
plaintext request from ever reporting the wrong scheme to the backend.

```nginx
set $to_https 0;
if ($scheme = http)                                { set $to_https 1; }
if ($request_uri ~ ^/\.well-known/acme-challenge/) { set $to_https 0; }
if ($to_https)                                     { return 301 https://$host$request_uri; }
```

Adding it before the first certificate exists is what breaks issuance, which is why it
comes second.

Reload, not rebuild: `docker compose up` recreates a container only when its
*configuration* changes, and editing a file that is already bind-mounted is not that —
`npm run stack:prod` would leave `web` running with the config it parsed at startup, the
redirect correct on disk and not being served:

```bash
docker compose --env-file=.env.docker exec web nginx -t         # validates what the reload will load
docker compose --env-file=.env.docker exec web nginx -s reload
```

Both `nginx -t` and `nginx -T` re-read the files from disk, so neither reports what the
running process has loaded: a `-T` dump containing the redirect is not evidence that it is
live. Asking the site is:

```bash
curl -sI http://verseny.durerinfo.hu/ | head -3                                  # 301 to https
curl -sI http://verseny.durerinfo.hu/.well-known/acme-challenge/probe | head -3  # 200, no Location
```

The challenge path answers 200 rather than 404 because `location /` ends in
`try_files $uri $uri/ /index.html`, so a missing file under it falls through to the app.
What says the exemption works is the absent `Location` header, not the status.

**Then check the cookie**, because losing `Secure` is silent. Log in as a team with
devtools' **Network** tab open, select the `POST /team/join` request — the login itself,
answered with `204` and no body — and read `Set-Cookie` in its response headers: it must
carry `Secure` alongside `HttpOnly` and `SameSite=Lax`.

The Application tab lists it too, but under path `/team/me` rather than the site root,
because it is scoped to the routes that read it. If the login request is a
`GET /team/join/<code>` instead, the deployment predates the session cookie
(`apps/online-backend/src/server/team_session.ts` will not exist in the checkout) and there
is nothing to look for.

Renew weekly from cron; certbot only acts when the certificate is near expiry. A
`npm run build` mid-renewal empties `dist` and takes the challenge file with it — rerun.

```bash
sudo docker run --rm -v /etc/letsencrypt:/etc/letsencrypt \
  -v /home/USER/durer-aion/apps/online-frontend/dist:/webroot \
  certbot/certbot renew --webroot -w /webroot
docker compose --env-file=.env.docker exec web nginx -s reload
```

> **Test drive:** use a subdomain of a domain you already own — one A record at the VM's
> IP, no registrar, no cost. Skip the renewal cron. Three things to check on the parent
> domain first: a CAA record refuses issuance (`dig CAA example.hu`); HSTS with
> `includeSubDomains` makes port 80 unusable in a browser and a cert mistake unrecoverable;
> and the name reaches certificate transparency logs, so keep it neutral rather than a hint
> at the unreleased game.

</details>

**Uploaded images are served from a host outside `durerinfo.hu`** — the CloudFront host in
`IMAGE_HOSTS` (`competition-validation.ts`), never an `images.durerinfo.hu`-style subdomain.
The bucket behind it holds files the server did not write itself, and a server holding its
upload key can be compromised, so a file there may be an HTML page or a script-bearing SVG.
Its response headers cannot carry a `Content-Security-Policy`, since the distribution's free
plan takes no custom response headers policy. On a sibling subdomain such a file would be
the *same site* as `verseny.durerinfo.hu`: the browser attaches the `SameSite: 'lax'` session
cookies to the forms it submits there, which is the CSRF protection
(`team_session.ts`), and its script can set a `Domain=durerinfo.hu` cookie that logs a
visitor into a team or teacher of its choosing. A friendlier name has to be a domain of its
own.

## 9. Updating a deployment

During a competition, only as a last resort because the clock keeps running
and a bot move in flight can be lost.

**To deploy a new release**, the install from step 4 and the command from step 8.
`npm ci` runs every time: `stack:prod` builds the frontend on the host, against
whatever is in `node_modules`.

```bash
git pull
npm ci
npm run stack:prod
```

On a TLS host this needs the `COMPOSE_FILE` line from step 8 first, or it would drop the
site off https. A change to `nginx-tls.conf` alone is the reload in step 8.

A release that changes the database's tables does so as the backend starts, and its log has
a line `database migrated:` for each change. If one fails, that one is undone and the backend
does not start: `npm run stack:logs` says why, and once it is fixed the next start goes on
from there. **There is no undo for one that succeeded**, so take a backup first where the
data matters:

```bash
docker compose --env-file=.env.docker exec -T postgres pg_dump -U postgres -Fc postgres > durer-$(date +%F).dump
```

## 10. Tear down

- only after results are exported
- tear down the machine, stopping only usually does not stop the bill
- remove the DNS record too
- if it uploaded images: delete its IAM user, and its address from the upload policy
  ([*Image uploads*](#image-uploads))

## A teacher server

`tanar.durerinfo.hu` (#573): teachers build and hold relays of their own there, logged in
by a link the organisers issue on the admin page's **Tanárok** tab. It has its own machine,
database, domain, `.env.docker` and admin password, never the live competition's: it stays
up for months, and a teacher's load or a bug in their pages must not reach a round.

**It is built only from the public repo's `main`.** Everything in its build reaches
teachers — the problems held in code, the hosted games, the pages — and the public repo's
code is public already, while the year's private repo holds a game still secret.
`npm run stack:teacher` keeps the live competition's server from ever opening to teachers:
it refuses a checkout of any repo but the public one, and it alone adds
`docker-compose.teacher.yml`, the one file that turns the teacher accounts on
(`scripts/teacher-stack.mjs`). A `TEACHER_ACCOUNTS` line in `.env.docker` sets nothing.

Steps 0 to 10 above, with these differences:

- **2.** Clone the public repo over HTTPS, as a test drive does; no deploy key.
- **4.** Credentials of its own. To let teachers upload figures, give it uploads as
  [*Image uploads*](#image-uploads) says, `IMAGE_UPLOAD_PREFIX=problems/` included: each
  teacher's images then go to `teacher/<their id>/`.
- **6 and 9.** `npm run stack:teacher` in place of `npm run stack:prod`, for every update
  too: a `stack:prod` here brings the backend back with the teacher accounts off. It keeps
  the TLS overlay `.env.docker` names in `COMPOSE_FILE`. The gate's check is the same.
- **7.** Nothing to import: teachers add their own participants, and the organisers' import
  does not reach their competitions.
- **8.** `tanar.durerinfo.hu` in place of `verseny.durerinfo.hu`.

Once it is up, organisers give each teacher a link and look after them as
[`ADMIN.md`](ADMIN.md#teachers) says, removing a teacher's data included. At teardown the database goes with the
machine, but the teachers' images stay in the bucket, under `teacher/`. A
set worth keeping goes to the relay practice site first
([`COMPETITIONS.md`](COMPETITIONS.md#a-teachers-set-by-its-link)).

## Image uploads

The problem editor uploads an image to the `durerimages` S3 bucket and puts its URL in the
form. The bucket answers no public request: CloudFront, `d8mrh3m0zig2l.cloudfront.net`,
serves it, on a flat-rate plan with no overage charges. The server's half of the limits —
size, type, safe SVGs, a daily total — is in `image_upload.ts`. The organisers' internal
docs hold the account, the console steps and what to do on a cost alert.

| who | IAM group | may | prefix |
| --- | --- | --- | --- |
| a competition or teacher server, one IAM user each | `durer-image-uploaders-prod` | `PutObject`, only from the servers' listed addresses | `problems/` and `teacher/`, kept |
| a developer, one IAM user each | `durer-image-uploaders-dev` | `PutObject` | `dev/`, deleted after 30 days |
| an organiser, in the console | | everything | `problems/`, for a figure uploaded by hand |

| folder | holds |
| --- | --- |
| `problems/<year>/` | the organisers' images: by the year of the upload from the editor, and by the round's own year for a past round's figures |
| `teacher/<teacher id>/` | a teacher's uploads |
| `dev/` | a developer's |

**An image never moves**, not even when its set is published: banks, databases and running
matches hold its address. A round may start in code, be edited in the database and end up in
a practice set, and a problem may be in several rounds, so a folder says only what never
changes: not the round, nor whether it is public. No folder is secret, as CloudFront serves
them all; what protects an image is its unguessable name.

`npm run bank:images -- <bank-name>`, or with an exported bundle's file, lists a round's
images and checks that each opens; with neither, every bank's. Before deleting an image,
check that no bank and no server's database uses it: a copied problem shares its original's.

No key can read, list or delete; a user per server is what a key is revoked by. A budget
on S3 and CloudFront emails two organisers, and attaching the `durer-image-uploads-off`
policy to both groups stops every upload.

The distribution sends the managed `SecurityHeadersPolicy` (`X-Content-Type-Options:
nosniff`) but no Content-Security-Policy, which needs CloudFront's Business plan. A team
sees a figure in an `<img>`, where an SVG runs nothing; only an SVG opened on its own URL
is exposed, and the server's SVG check — DOMPurify over the file as the browser parses it,
in `image_upload.ts` — is what keeps scripts out of it.

To give a server uploads:

1. Add its public address (`curl -s https://checkip.amazonaws.com`) to the `aws:SourceIp`
   list of the prod group's policy, and its IPv6 address too if the right key is refused.
2. Create an IAM user for it in the prod group, with no console access, and one access key
   (*Application running outside AWS*).
3. In `.env.docker`, fill in `IMAGE_UPLOAD_ACCESS_KEY_ID` and `IMAGE_UPLOAD_SECRET_ACCESS_KEY`
   and uncomment `IMAGE_UPLOAD_PREFIX=problems/`. `npm run stack:prod` again.

On a teacher server ([*A teacher server*](#a-teacher-server)) each teacher's images go to
`teacher/<their id>/`, within a daily limit of their own. A developer sets only the key, of
a user in the dev group, in `apps/online-backend/.env`: uploads then go to `dev/`, and the
editor warns about an image there.

## Troubleshooting

**`npm ci` fails with EACCES.** Something ran as root earlier.

```bash
sudo chown -R `whoami` node_modules
```

**The site loads but every request 502s.** The backend is not healthy; `npm run stack:logs`
says why. Usually a missing variable in `.env.docker` — the server validates them at boot
and exits.

**A team's board says the computer cannot move.** Its bot failed with no move to play
instead (docs/ARCHITECTURE.md). `npm run stack:logs` has a line ending `the match waits on the
bot` with the match id and what failed. Reset the team's strategy match from its detail dialog
on the admin page: it starts a fresh match, and adding minutes does not help.

**Where errors go.** Nothing reports them to a service: the backend's are in its log
(`npm run stack:logs`), a frontend's stay in the visitor's console.

### Restarting the backend

During a competition, only as a last resort because the clock keeps running
and a bot move in flight can be lost.

All three services are `restart: unless-stopped`, so a reboot brings the stack back by
itself — with whatever image and `dist` were last built, since nothing rebuilds on boot.

```bash
docker compose --env-file=.env.docker restart backend
npm run stack:ps   # until backend is healthy
```

### Getting inside a container

```bash
npm run stack:ps                                          # what is running
docker compose --env-file=.env.docker exec backend bash   # a shell in one
```

# The backup round's endpoint

If the live server fails, or never comes up, the round is played on the backup page:
the dry run built for the round, served from the year's private repo. A team logs in there
with its join code, and the page uploads its answers and moves as it plays. The page
bundles no codes: two Lambda functions check them and take the uploads into a private
bucket. Their code is `apps/backup-endpoint`, their stack
[`infra/backup-endpoint.yaml`](../infra/backup-endpoint.yaml).

**The backup needs nothing of the live server**, neither its database nor its machine. Both
are given the same team list, completed with codes on an organiser's machine.

The stack is set up once and kept from year to year; idle, it costs next to nothing. A
round is one file in its bucket, `config/teams.json`, which one command writes.

## Setting it up, once

You need the AWS CLI, version 2, signed in to the account with a region set, and a checkout
after `npm ci`. The account needs 120 of unreserved Lambda concurrency (*Service Quotas* →
*AWS Lambda* → *Concurrent executions*): 20 for the functions, and AWS keeps 100. A new
account starts lower, and an increase can take days.

```bash
npm run backup-round:setup-aws -- --page-origin https://<owner>.github.io --budget-email <address> --budget-usd 20
```

`--budget-usd` is what the **whole account** may cost in a month before uploads are switched
off, so set it above what the account spends otherwise. The command says which account and
region it is about to use, and waits for a yes. It prints the two function URLs, which the
backup page is built with. It makes the two secrets itself, and only the stack holds them.

**Build the page with them**: in the year's private repo, set the two addresses as repository
variables (*Settings* → *Secrets and variables* → *Actions* → *Variables*),
`VITE_BACKUP_LOGIN_URL` and `VITE_BACKUP_UPLOAD_URL`, and run the `dry-run-deploy` workflow.
From a checkout, put them in `apps/offline-frontend/.env` before `npm run deploy`. From then
on the testers' site is the backup page: it takes only codes given by `backup-round:prepare-teams`, and
the build fails if any join code is in it. The dry run's own test codes (`teamData.ts`), such
as `100-0000-000`, no longer work there; on the public `/proba-verseny/` they do. To have the
testers' site back, delete both variables and run the workflow again.

Run `backup-round:setup-aws` again, with no argument, to bring the stack to a newer checkout: a Node runtime AWS
is retiring is the usual reason. An argument left out keeps its value.

## Before each round

1. **Check that the backup page has the round's competitions**
   ([`COMPETITIONS.md`](COMPETITIONS.md) § *In the database, and back into code*, *Into the
   dry run*). The next step refuses a team of any other.
2. **Give the round its teams**, from the registration list, in the format of
   [`ADMIN.md`](ADMIN.md#importing-teams):

   ```bash
   npm run backup-round:prepare-teams -- scripts/<list>.csv --round 2026-online --opens 2026-11-20T15:00+01:00 --closes 2026-11-20T19:00+01:00
   ```

   It writes `scripts/2026-online-teams.tsv`, the list completed with IDs and codes, uploads
   the round to the backup, and checks that both functions answer. If the upload fails, run it
   again: the codes stay.

   `--round` is a name you make up. It names the files and the uploads, and chooses no
   competition. Give the same one each time, to `backup-round:score` too: another name is another
   round, and a list without codes gets new ones.

   Put a test team for each competition in the list, with a wide window of its own and its
   `Belépőkód` left empty. In a real round, give it no easy code or one from this repo: any
   team could log in with it, see the problems, and then start with its own code. A rehearsal
   may have such codes.
3. **Import `scripts/2026-online-teams.tsv` on the live server** (§ 7), not the original
   list, for which the server would make other codes.
4. **Keep that file** where the organisers can reach it, but never in git: it holds every
   join code. Made again on another machine without it, the list would get new codes; the
   command refuses those once the round is uploaded.
5. **Log in on the backup page** with a testing code as it was emailed out or as the live
   server shows it, up to a minute after the upload: one copied from the completed list works
   even if the live server has other codes. If the two do differ, email the teams the codes
   of the completed list when the backup is needed.

`--opens` and `--closes` are when a team may log in to the backup, so cover the whole
round. The page does not stop a team logged in before `--closes` from starting a match after
it, but the scoring leaves that match out, unless the team's own clock says it started in
time.

A row's own `Indítás ettől` and `Indítás eddig` replace them for that team: a testing code
with a wide window works before the round too. On the live server they say when a match may
start, here when the team may log in, so an `Indítás eddig` before the end of the round counts
as the end of the round. For a team that writes later, set it to the end of its playing time.

**A late registration or a changed window**: run step 2 again with the changed list, or one
holding only the new teams, then step 3. A team added only on the live server is unknown to
the backup.

**A rehearsal** is a round of its own, with test teams. `--reference` takes the reference
competitions, which `scripts/test.tsv` is for:

```bash
npm run backup-round:prepare-teams -- scripts/test.tsv --reference --round rehearsal --opens 2026-11-01T00:00+01:00 --closes 2026-11-08T00:00+01:00
```

The bucket holds one round at a time: the next one's teams replace these, and the
uploads of each stay in a folder of their own. The command asks before it replaces a round
that has not closed yet, so a rehearsal cannot take the real round's place unnoticed.

## During the round

If the live server fails, the organisers decide whether to move to the backup. Then:

1. **Log in on the backup page** with a test team's code, to see that it works.
2. **Send every team the backup page's link.** They log in with the join code they have. The
   link is the page's only protection before that, so do not send it early.
3. **Tell them that a match begun on the live server does not carry over**: on the backup it
   starts again from the beginning.
4. **Keep the page deployed until the results are in.** A browser that could not upload sends
   what it holds when the page is opened again.

## How it answers

| function | answers | reserved concurrency |
| --- | --- | --- |
| `<stack>-login` | `POST {code}` with the team and a token for it, 48 hours from login; a wrong code gets a 401, at once for the first 3 from an address in 10 minutes and after half a second from then on; outside its window, any code waits the same for a 403 `ROUND_CLOSED`; past 20 wrong codes in 10 minutes from one address, 429 `RATE_LIMITED` at once, right codes too, until the 10 minutes end; 503 `TEAMS_UNAVAILABLE` before a first round | 10 |
| `<stack>-upload` | `POST {token, name, content}`; writes `uploads/<round>/<team id>/<time it arrived>_<name>` and never replaces a file; 256 KB a file and 2,000 files a team at most | 10 |

The function URLs are public: they are in the page. A request over the reserved
concurrency is throttled and not billed, and the login function cannot slow
uploads down. The limits and the token lifetime are stack parameters.

A login function reads a replaced `teams.json` within a minute. One it cannot read leaves it
on the file it read before, and logs `reload-failed`.

The page keeps what it could not upload, over a reload or a logout too, and retries until it
gets through, telling the team after a few seconds. A file whose answer was lost can arrive
twice, with the same name after the time. Of strategy steps waiting together only the last
goes up, since its log holds the others.

What still waits when the token expires, 48 hours after login, needs the team to log in again
on the same browser. For that, give the team a window of its own and run `backup-round:prepare-teams` again,
as for a changed window. Until then the files stay in the browser.

**Guessing codes.** An address, or an IPv6 /64, gets its first 3 wrong codes in 10 minutes
answered at once, so a typo holds up no other team. Each one after them holds one of the
login function's ten instances for half a second: at most about 20 guesses a second, from
everyone together, which over a 4-hour round is roughly a 3 % chance of hitting some
team's code for every 1,000 teams. The free ones come on top, so many addresses at once can
guess faster, up to the 100 requests a second AWS lets through (below). Raising
`LoginConcurrency` raises both in proportion, and so does a longer window.

Past `WrongCodesPerIp` wrong codes in the 10 minutes, an address's logins are answered at
once with 429, so a script on one machine cannot keep the instances asleep. A school behind
one address shares that allowance; raise it if a school's typos lock it out. Each instance
counts in its own memory, and a new instance starts from nothing, so an address may get
ten times the allowance or more. The log names a limited address by a keyed hash
(`source-limited`), never the address.

**A flood can still shut teams out.** AWS lets a function URL take
[10 requests a second](https://docs.aws.amazon.com/lambda/latest/dg/urls-configuration.html) for
each unit of reserved concurrency, so 100 here, and a 429 counts as any other request. Past
that AWS refuses teams and script alike. Raising `LoginConcurrency` makes room, at the price
of more guesses; new addresses (§ *Stopping it*) help until the script finds them in the page.

## After the round

Give the last uploads a few minutes, then, before the next round's `backup-round:prepare-teams`, on a machine with the round's completed list:

```bash
npm run backup-round:score -- --round 2026-online
```

It downloads the uploads and writes `scripts/admin-output/backup-2026-online/`: a
`durer-results-<year>-<competition id>.tsv` for each competition, in the columns of the live
round's ([`ADMIN.md`](ADMIN.md#the-scoring-pull)), and `warnings.txt`. Run again, it takes what
arrived since. A rehearsal with `--reference` is scored with it too. Run it from a checkout
with the round's own problems, the one the page was built from.

The relay is judged again from the team's answers. The strategy score is counted from the
won and lost games the page reported: their moves are in the last `stratstep` file, for
settling a dispute, and nothing checks them.

**Evaluate every team with more than one match yourself.** They head `warnings.txt`, each match
with its start, last step and points, a relay's for each problem too. A team can start again on another computer or after
logging out, and then knows the problems. The results hold the first match started while the
team could log in: right for a team that started over, too strict for one whose computer
died, which usually shows as a short first match. Change the results by hand where another
should count.

The page runs in the team's browser, so read the other warnings too:

- **a start that arrived outside the login time**, but by the team's clock was in it: the match
  counts, though the clock may have been changed
- **a start outside the team's own window but in the round's**: it counts, as a team let in
  again to send its files keeps the match it played
- **an answer that arrived well after the time**: the network was down, or the computer's
  clock was changed
- **a page that showed another score** than its answers are worth
- **uploads of a team not on the list**

A team that played on both the live site and the backup is in both results; which counts is
for you to decide.

## Stopping it

- **At once, by hand:** reserved concurrency 0 refuses every call.

  ```bash
  aws lambda put-function-concurrency --function-name <stack>-upload --reserved-concurrent-executions 0
  ```

  The same with `<stack>-login`, and 10 to start either again.
- **By the budget:** when the account's costs this month pass `BudgetUsd`, an
  action attaches the `UploadsOff` policy to the upload role, and the
  organiser on `BudgetEmail` hears about it. To undo it, reset
  the action in the Budgets console, or detach the policy from the role.

The stack is `durer-backup` unless `--stack` names another. `backup-round:prepare-teams` says when either
switch is still on from an earlier round.

**New addresses.** If the URLs are flooded, `npm run backup-round:setup-aws -- --url-generation g2`
(then `g3`) replaces both with new random ones; build and deploy the page again with them.

**The uploads.** `backup-round:score` downloads them; by hand, the command below. Each file has a
`received-at` metadata entry, the time the function took it.

```bash
aws s3 sync s3://<bucket>/uploads/<round>/ uploads/
```

The bucket keeps the earlier versions of a replaced file. The upload function replaces none,
so an upload with more than one version was tampered with; the S3 console lists them under
*Show versions*, and a `teams.json` replaced by mistake is there too.

**Tear down.** Deleting the stack keeps the bucket and what is in it. Empty and
delete the bucket by hand, and the `<stack>-code-…` one. The console's *Empty* removes the
earlier versions too, which `aws s3 rm` leaves.

# Deploying the dry run for testers in the year's private repo

Either use `npm run deploy` or the `dry-run-deploy` GitHub Action, there is
no automatic deploy partly because the site's only protection is that its `github.io`
URL is unguessable.

It serves the round its build names in `round-banks.ts`. A round made on
the admin page gets there as a bank: [`COMPETITIONS.md`](COMPETITIONS.md) § *In the database, and back into
code*, *Into the dry run*.

---

The public practice site (`gyakorlo.durerinfo.hu`) is a different thing entirely: built and
published by `.github/workflows/pages-deploy.yml` on every push to `main`.
