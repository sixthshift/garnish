# Use Garnish on your phone

Join your home Wi-Fi and open the same server you used to [save the mushrooms](first-recipe.md). The recipe is already there. You don’t need to send it to your phone.

## Find the recipe

If you opened Garnish at `localhost` on your computer, that address won’t work on your phone. Each device uses `localhost` to mean itself.

1. Use the local address of the computer running Docker. [Open the collection](install.md#open-the-collection) says where to find it. For example, if it’s `192.168.1.20` and you kept the default port, open `http://192.168.1.20:9988` in the phone’s browser.
2. Tap **Recipes → Garlic butter mushrooms**. Look for **250 g** of mushrooms and **Method · 3 steps**.
3. Tap **Start cooking**, or **Resume cooking** if you already started on the computer. Tap **5 minutes** in step two when you’re ready to start the timer.

![Garnish on a phone with the first step marked Now and the five-minute mushroom timer running above Finish.](../screenshots/mushrooms-timer.png)

If the address works on the computer but the phone can’t connect, try that exact address on the computer in place of `localhost`. Check the port you chose during [installation](install.md) and make sure the phone is on the household Wi-Fi. A guest network can block access to other devices.

## What HTTPS adds

Over the plain address, `http://192.168.1.20:9988`, you can read recipes, cook, plan and shop. Browsers keep a few features for secure addresses, meaning HTTPS, or `localhost` on the computer itself. Over plain HTTP, Garnish does without them, and some fail without a word:

| Needs HTTPS | Over plain HTTP |
|---|---|
| The screen stays on while a recipe is open | The screen dims and locks as usual, with no message. |
| A timer rings the phone with the screen off or Garnish closed | **Settings › Alerts** says **Not available here**, and its advice about installing doesn't help, because the address is the cause. A timer still rings on the open page while the screen is on. |
| Installing Garnish on Android, which puts it in the browser's share menu | Chrome doesn't offer to install it. An iPhone never lists Garnish in its share menu, whatever the address. |
| **Copy link**, **Copy ingredients** and **Copy as Cooklang** in a recipe's ⋯ menu | Garnish says **Could not copy link**, **Could not copy ingredients** or **Could not copy cooklang**. |

If you can do without these, you can stop here. To have them, give the phone an HTTPS address.

### Give the phone an HTTPS address

If you already have a private HTTPS address for Garnish, open it on your phone and check that the same recipe appears without a certificate warning.

Otherwise, use a reverse proxy, a service that accepts HTTPS from the phone and passes requests to Garnish. Keep it private to your network. Changing `http` to `https` in the original address won’t add this service.

For example, if you run [Caddy](https://caddyserver.com/docs/quick-starts/reverse-proxy) directly on the computer running Docker, add this to its Caddyfile. Replace the example address with that computer’s local address and adjust port 9988 if you changed it.

```text
192.168.1.20 {
    reverse_proxy 127.0.0.1:9988
}
```

Reload Caddy. In this example the phone now opens `https://192.168.1.20` without the port number. Caddy issues a certificate for that private address using its own local authority. The phone must trust that authority too. Follow [Caddy’s local HTTPS instructions](https://caddyserver.com/docs/automatic-https#local-https) for your own server before continuing. If the phone still warns about the certificate, stop there and resolve the warning. Trusting the authority on the phone means installing Caddy's root certificate on the phone itself, and how depends on the phone's make and version, which this guide can't cover.

To check that HTTPS is doing its job, open a recipe on the phone and leave it untouched for longer than the phone's auto-lock time. The screen should stay lit. If it dims, the phone is still on a plain address or doesn't trust the certificate.

### Install Garnish

- **iPhone** — Open the HTTPS address in Safari. Choose **Share → Add to Home Screen**, turn on **Open as Web App** if offered, then tap **Add**. Launch Garnish from that icon. [Apple’s instructions](https://support.apple.com/en-au/guide/iphone/iphea86e5236/ios) show where to find Share.
- **Android** — Open the HTTPS address in Chrome. You can use alerts in Chrome or install Garnish from **More → Install and create shortcut → Install**. See [Chrome’s web app instructions](https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid).

### Get alerts with the screen off

From **Home**, tap the settings gear, open **Alerts** and turn on **Timer alerts on this device**. Allow notifications when asked. If Garnish says notifications are blocked, allow them in the browser’s settings and return to **Alerts**. Each phone has its own switch.

To test delivery, open the mushrooms, start cooking and tap **1 minute** under the garlic step. Lock the phone. Look for a notification when the minute ends. Seeing the countdown on the page only confirms the timer started.

## If the Wi-Fi drops

Keep the recipe open and don't reload it. The phone keeps no copy of Garnish, so a reload, or a page you haven't opened yet, waits for the connection. [What happens when the Wi-Fi drops](../understanding/pwa.md#what-happens-when-the-wi-fi-drops) explains what still works.
