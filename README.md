# Imposter

A party word game for 3 to 20 people sharing one phone. Everyone sees the secret word except the imposter, who only sees a hint. Works offline and installs like an app. No accounts, ads or paid packs.

## Run it

Service workers need a web address, so start a small server in this folder:

    python3 -m http.server 8000

Then open http://localhost:8000. Opening `index.html` directly also works, but without offline mode or installing.

## Play on phones over your own Wi-Fi

1. On the computer, run `python3 -m http.server 8000` in this folder (on Windows: `python -m http.server 8000`).
2. Find the computer's local address: `ipconfig` on Windows, or `ipconfig getifaddr en0` on a Mac. It looks like `192.168.1.20`.
3. On a phone on the same Wi-Fi, open `http://192.168.1.20:8000`, using your own address.

This link only works on that Wi-Fi while the computer is running. For a link that works anywhere, deploy the folder.

## Files

| File | What it does |
| --- | --- |
| `js/words.js` | The word packs. Add words as `Word:Hint` |
| `js/game.js` | The rules: dealing, votes, scores. No screen code |
| `js/app.js` | The screens and taps |
| `js/faces.js` | The characters |
| `css/style.css` | The look |
| `sw.js` | Offline support |
| `manifest.webmanifest`, `icons/` | Name, colours and icons when installed |
| `tests/game.test.js` | Rule checks. Run `node tests/game.test.js` |

## Deploy

There is no build step. Upload this folder as it is to any static host that gives you https, such as Netlify, Cloudflare Pages, Vercel or GitHub Pages. It also works from a subfolder.

Each time you publish a change, raise the number in `VERSION` at the top of `sw.js`. Otherwise phones that already have the game keep the old one.

## Adding online rooms later

`js/game.js` takes plain data and returns plain data, so the same file can run on a server. The server should call `deal`, keep the round private, and send each phone only the result of `cardFor` for its own player. That way nobody can find the word by inspecting the page.

## Fonts

Bagel Fat One and Gabarito, both under the SIL Open Font License. The licences are in `fonts/`.
