# Run Garnish at home

Choose a computer that stays on when you take your phone into the kitchen. That computer runs Garnish and holds the household’s recipes and photos. Everyone else opens the same collection in a browser.

**Keep Garnish on your trusted home network.** Anyone who can reach the app can change or delete recipes. There’s no sign-in screen. Leave port forwarding on your router off for Garnish.

## Start the server

You’ll need [Docker with Compose](https://docs.docker.com/compose/install/) on that computer. Run `docker compose version` there. If it prints a version, you’re ready.

Create a folder called `garnish` somewhere you want to keep the collection. Save this file inside it as `docker-compose.yml`.

```yaml
services:
  garnish:
    image: ghcr.io/sixthshift/garnish:latest
    ports:
      - "9980:9980"
    volumes:
      - ${GARNISH_DATA_DIR:-./data}:/data
    environment:
      DATA_DIR: /data
    restart: unless-stopped
```

Open a terminal in the folder containing that file and run both commands.

```bash
docker compose up -d
docker compose ps
```

The first command downloads Garnish and starts it in the background. In the second command’s output, look for the **garnish** service. If its health says **starting**, run `docker compose ps` again after a moment. You’re looking for **healthy**.

## Open the collection

On the computer running Docker, open [http://localhost:9980](http://localhost:9980). If you’re running Garnish on a server without a screen, use another computer on the same network. To find the server’s local address, look for it in your router’s list of connected devices, or in that computer’s own network settings. If its address is `192.168.1.20`, open `http://192.168.1.20:9980`.

Choose **Recipes**. On a fresh installation you’ll see **No recipes yet** and **Add your first recipe**. Keep that browser tab open.

## If it won’t open

- **Docker says the port is already in use.** Change `"9980:9980"` to `"9989:9980"` in the file. Run `docker compose up -d` again and use port `9989` in every browser, including your phone. The second number stays the same because Garnish still listens on 9980 inside the container.
- **The service is unhealthy or restarting.** Run `docker compose logs garnish` in the same folder. If the log says Garnish can’t open the database, check that the data folder is writable and the disk has space. After correcting the problem, check the service again. [Garnish won’t start](../guides/maintenance.md#garnish-wont-start) lists the usual reasons.
- **The browser connects but the app won’t load.** Add `/api/health` to the server address. A working server returns `"ok": true` along with its version. If you see `"ok": false`, read the `error` field for the startup failure.

## Where the recipes live

By default, Garnish creates a `data` folder beside `docker-compose.yml`. The line ending in `:/data` gives the container access to that folder. If you set `GARNISH_DATA_DIR`, it uses that location instead. Replacing the container keeps the collection as long as you point it at the same folder.

If a previously full collection suddenly looks empty, check that folder before adding recipes or restoring anything. Keep a [backup](../guides/backup.md) on another machine.

[Add and cook your first recipe](first-recipe.md)
