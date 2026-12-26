# Connect an assistant

An AI assistant such as Claude can search the household's recipes, add new ones, and work with the shopping list and the meal plan through Garnish's connector. The assistant has to support MCP, the Model Context Protocol, which is the standard way an assistant calls another program. How you connect depends on where the assistant runs.

- An assistant you use on the web or the phone, such as Claude, calls Garnish from its maker's servers, not from your device. It needs a public https address, which means a tunnel. Start at [Set up the tunnel](#set-up-the-tunnel).
- A client running on a computer at home, such as Claude Code, can use Garnish's address on your network and needs no tunnel. Go to [Connect from your own network](#connect-from-your-own-network).

Either way you'll need a pairing code from **Settings › Assistants**, which only a device on your home network can open. Have one to hand when you connect.

## Set up the tunnel

A tunnel is a service you run that gives a computer at home a public https address without opening a port on your router. [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/) and [Tailscale Funnel](https://tailscale.com/kb/1223/funnel) are two examples. Garnish doesn't set one up for you and can't see how yours is configured. Follow your tunnel's own instructions, using the paths below.

Before you start, you need Garnish running at home, a tunnel service with a public https name for it (this guide uses `https://garnish.example.com`), and another device that isn't on your home network to test from. A phone with Wi-Fi turned off works.

> Garnish has no sign-in. Whatever the tunnel forwards, anyone on the internet who knows the address can use. A tunnel that forwards everything still lets the assistant connect, so nothing tells you it's wrong, but it also puts the whole app online: Settings with its pairing code, `/api/backup.zip` with every recipe, and `/api/restore`, which replaces the household's data. Forward only the connector's paths.

1. Point the tunnel at Garnish's address on your network, such as `http://192.168.1.20:9980`, and forward only these paths:

   ```
   /api/mcp
   /api/oauth/*
   /.well-known/oauth-protected-resource
   /.well-known/oauth-protected-resource/api/mcp
   /.well-known/oauth-authorization-server
   ```

   If your tunnel matches by prefix, `/.well-known/oauth-*` covers the last three. Don't shorten the first two to `/api/*`: that also forwards the backup download, restore, file import, recipe exports and photos.

2. From the device outside your network, open `https://garnish.example.com/` in a browser. You should see an error or a blank page from the tunnel, not Garnish. If Garnish's pages load, the tunnel is forwarding everything. Stop the tunnel and correct step 1 before going on.

   Then check the backup download, which a rule like `/api/*` exposes even when the home page is blocked. From a computer outside your network:

   ```bash
   curl -s -o /dev/null -w '%{http_code}\n' https://garnish.example.com/api/backup.zip
   ```

   Anything but `200` is right. `200` means anyone can download the household's recipes, so stop the tunnel and correct step 1.

3. On a computer outside your network, ask the connector for its sign-in instructions:

   ```bash
   curl -i https://garnish.example.com/api/mcp
   ```

   A correct tunnel answers `401` with this header, naming your public address:

   ```
   www-authenticate: Bearer resource_metadata="https://garnish.example.com/.well-known/oauth-protected-resource/api/mcp", scope="read write delete"
   ```

   If the address inside `resource_metadata` starts with `http://` or names your home address, the tunnel isn't telling Garnish it's https. Set `GARNISH_PUBLIC_URL` (step 4). Any other answer, such as a 404 or the tunnel's error page, means `/api/mcp` isn't forwarded.

4. Only if step 3 named the wrong address: add `GARNISH_PUBLIC_URL: https://garnish.example.com` under `environment:` in `docker-compose.yml` and run `docker compose up -d`. Repeat step 3. From then on, every client must use the public address, including Claude Code at home, because a client given the home address can no longer sign in ([Configuration › MCP](../reference/configuration.md#mcp)). If the variable can't be used, Settings › Assistants shows **GARNISH_PUBLIC_URL is not used** and the reason.

## Connect an assistant on the web or the phone

1. Add Garnish to the assistant as a remote MCP server. In Claude, for example, that's Settings › Connectors › Add custom connector. Name it `Garnish` and give it `https://garnish.example.com/api/mcp`, your tunnel's address with `/api/mcp` on the end. Choose Streamable HTTP if you're asked.
2. Connect. Your browser opens a Garnish page headed `<the assistant's name> wants to use garnish`. If the page instead says **Cannot connect to garnish**, it names the problem. Most often the assistant was set up for a different address, so remove the connector and add it again.
3. Choose what it may do. Under **It may** are three boxes: read, change, and delete (the one that begins **Delete recipes**). The boxes the assistant asked for start ticked, which is usually all three. Untick the delete box unless you want the assistant to delete recipes and remove shopping lines and plan entries. [What the assistant can do](#what-the-assistant-can-do) says what each box risks. A box the assistant didn't ask for starts unticked, and ticking it grants nothing.
4. On a device at home, open **Settings › Assistants** and press **Show** or **Copy** beside **Pairing code**. Type it into the consent page. Letter case and dashes don't matter.
5. Press **Allow**. The browser returns to the assistant, which reports the connector as connected. In Settings › Assistants, under **Connected**, the assistant's name appears with a line such as `Connected <date>, not used yet. May read, write.` The pairing code has changed. The one you typed won't work again, so the next connection needs the new one.

If the consent page shows a message above the boxes instead:

| Message | What to do |
|---|---|
| `That code is not right. It is in garnish, under Settings › Assistants.` | Check the code in Settings › Assistants and type it again. |
| `Too many wrong codes. Wait a minute and try again.` | Ten wrong codes in a minute, from anyone, pause the check. Wait, then type the right code. If the message keeps coming back, someone else is still typing codes: switch the tunnel off for a while. |
| `That code was just used. Use the new one in Settings › Assistants.` | Another connection was allowed at the same moment. Use the code Settings shows now. |
| `Tick at least one thing it may do, or press Deny.` | Tick a box, then **Allow** again. The code isn't spent. |

To check the connection, ask the assistant something only Garnish knows, such as *"Which of my recipes use chicken thighs?"* It should answer from your recipes, and Settings › Assistants should now say `last used` with today's date.

## Connect from your own network

A desktop client at home, such as Claude Code, can use the address Settings › Assistants shows under **Address** when you open it at home, such as `http://192.168.1.20:9980/api/mcp`. If `GARNISH_PUBLIC_URL` is set, Settings shows the public address instead, and that's the one to use.

```bash
claude mcp add --transport http garnish http://192.168.1.20:9980/api/mcp
```

Then run `/mcp` in Claude Code and choose Garnish to sign in. The same consent page opens in your browser. Continue from step 3 above.

A connection made at the home address works only there, and one made through the tunnel only through the tunnel. Each sign-in is tied to the address it was made at.

## What the assistant can do

| Box on the consent page | Settings calls it | Lets it |
|---|---|---|
| Read recipes, ingredients, the shopping list and the meal plan | read | Search and read recipes, ingredients, units and tags; read the shopping list and the meal plan |
| Add and change recipes, the shopping list and the meal plan | write | Create, import and change recipes, and have Garnish restyle them; add to the shopping list and the meal plan; tick shopping lines |
| Delete recipes, and remove lines from the shopping list and the meal plan | delete | Delete recipes; remove shopping lines and plan entries |

The assistant can't see a tool for a box you left unticked. The full list of tools is in the [MCP reference](../reference/mcp.md#tools).

With delete, a recipe the assistant deletes may not be in any backup. Garnish backs up the household before a delete, but at most once every ten minutes, so a recipe added or changed in those minutes and then deleted is in the last backup only as it was before the change, or not at all ([why](../understanding/backup.md#is-a-recipe-an-assistant-deletes-covered-by-a-backup)).

With write, an assistant's changes are adjustments made along the way, and the latest one stands. It isn't refused when someone has saved the recipe in the app meanwhile, as the editor would be. If it sends back the recipe's parts, an edit you made since it read them is lost ([how an assistant edits](../understanding/mcp.md#why-does-an-assistant-write-lines-not-ids)).

With write, an assistant can also ask Garnish to import a recipe from an address on your home network, such as your router's admin page, and Garnish fetches it from inside your network. A web page the assistant is reading could steer it into asking. Grant write only to an assistant you trust with that ([what comes back](../understanding/import.md#can-an-import-reach-the-households-own-network)).

## Disconnect

In **Settings › Assistants**, under **Connected**, press **Disconnect** beside the assistant, then **Disconnect** again in the dialog. Its next request is refused, and the row disappears. To come back, it has to connect again with a new pairing code.

Removing the connector in the assistant's own settings may not tell Garnish. If the row is still under **Connected** afterwards, press **Disconnect** there too.

**Regenerate** beside the pairing code makes a new code without disconnecting anyone. Use it if someone saw the code who shouldn't have.

## If the assistant stops working

The assistant holds a refresh token that lasts 30 days and is replaced each time it's used, so an assistant in regular use stays connected. One that goes about 30 days without using Garnish lapses: its next request is refused and it asks you to connect again. That needs a fresh pairing code, so read it at home. The lapsed connection stays under **Connected** with its old `last used` date until you press **Disconnect**.

| What you see | Likely cause | What to do |
|---|---|---|
| The assistant asks you to connect again | About 30 days unused, someone pressed **Disconnect**, or Garnish saw an old refresh token used again and cut the connection as stolen | Connect again with the code Settings › Assistants shows now. Disconnect the old row. |
| It can't reach Garnish at all | The tunnel is down, or `/api/mcp` isn't forwarded | Repeat the `curl` check in [Set up the tunnel](#set-up-the-tunnel). |
| Sign-in fails with `invalid_target`, or a message that the protected resource doesn't match | `GARNISH_PUBLIC_URL` is set and the client was given another address | Give the client the public address. |
| It has no delete tools | The delete box was unticked | Connect again with it ticked, then disconnect the old row. |
| The consent page says `The request asks to send you to an address this client did not register.` | The assistant's saved details are out of date | Remove the connector in the assistant and add it again. |

How the sign-in works, and what each part of it protects against, is in [The MCP connector](../understanding/mcp.md).
