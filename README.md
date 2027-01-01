# SABAW

A browser game set in Iloilo City. Deliver hot La Paz batchoy without spilling the soup.

Plain JavaScript, Three.js and Vite. No backend: coins and scores are kept in the player's browser.

## Run

    npm install
    npm run dev

`npm run build` writes the finished site to `dist/`. 

## Put it online with Vercel

Easiest, from this folder:

    npx vercel --prod

Sign in when it asks and accept the suggested settings. It prints the public link.

Or push the folder to GitHub, open vercel.com/new, pick the repo and press Deploy. After that every push updates the site. `vercel.json` already holds the build and caching settings, and nothing needs an environment variable.

## Where things are

| File | What it does |
| --- | --- |
| `src/game.js` | Game loop, controls, soup, customers, rides, challenges, menus. Tuning numbers are in `T`, `RIDES` and `MODES`. |
| `src/city.js` | Builds the streets, buildings, trees and landmarks |
| `src/fest.js` | Dinagyang: tribes, crowd, banners, confetti, and the Philippine calendar |
| `src/share.js` | Draws the score picture people share |
| `src/stats.js` | Player counts through Vercel Web Analytics |
| `src/models.js` | Loads the Blender models, repaints traffic, turns wheels and handlebars |
| `src/actors.js` | Customers, dogs, the bowl, jeepney signs, loads on the roof |
| `public/models/` | Finished models (`_lo` files are the lighter street traffic) |
| `public/ui/` | Vehicle pictures from `blender/thumbs.py`, and customer portraits taken with the game's own lighting |
| `blender/` | The `.blend` files and the Python scripts that build them |
| `src/sound.js` | Engine, effects and music loops |
| `src/voice.js` | Character voices |
| `public/*.json` | Routes traced from OpenStreetMap |
| `public/tex/` | Building textures made from real photos |

## Changing a vehicle

Open the `.blend` file, edit it, then export as glTF Binary (`.glb`) with vertex colours on, over the file in `public/models/`. Keep the part names (`body`, `rider`, `steer`, `wheelF`, `wheelR`) because the game turns the wheels and handlebar by name, and keep the paint names (`paintA`, `paintB`, `paintC`) because traffic gets its colours from them.

To rebuild from the scripts: `pip install bpy`, make an `out` folder inside `blender/`, then run `python scooter.py` (or `bikes.py`, `trike.py`, `jeep.py`, `cars.py`, `customers.py` for the three customers, `street.py` for street people, `facades.py` for the building fronts, `xs.py` for far-away vehicles, `tribe.py` for the Dinagyang dancers, `crowd_lo.py` for far-away people). The files in `public/models/` were then shrunk with `npx @gltf-transform/cli meshopt in.glb out.glb --level high`.

## Voices

Outside Claude, characters use the phone's own Filipino voice when it has one, and a babble sound when it does not. To use real recordings, put them in `public/voice/` and list them in `RECORDED` at the top of `src/voice.js`, for example `'baby-3': 'voice/baby-3.mp3'`.

## Music

Replace `public/music/budots.mp3` (riding) and `menu.mp3`. Set the tempo and bar count in `TRACKS` in `src/sound.js` so the loop stays clean.

## Credits

See `CREDITS.md`. Keep the credits in the game menu: both licences require them.

## Loading

The menu opens first, with only the vehicle, the near buildings and small landmark photos from `public/tex/lo/`. Traffic, people, the full landmark photos and the Dinagyang dancers load after it. If you change a landmark photo in `public/tex/`, make a new small copy too (150 pixels on the long side).

## First ride

Until a player wins once, a normal ride is easier and shows three short lessons. The easier numbers are in `rookie()` in `src/game.js`. The order of the day, the challenges and Sir Boy are always at full difficulty.

## Order of the day

Everyone gets the same route, customer, challenge, potholes and dogs, chosen from the Philippine date in `daily()` in `src/game.js`. Traffic still moves at random. The ride is always a plain Toto 125.

## Dinagyang

The challenge appears by itself every January. On the main days (the fourth Sunday of January and the two days before it) it is also the order of the day. To see it in any other month, open the site with `?dinagyang=1`. The drum track is made by `tools/drums.py`.

## Player counts

Turn on Web Analytics for the project in the Vercel dashboard, then redeploy. The game sends its steps as page views:

| Page | Meaning |
| --- | --- |
| `/` | Opened the site |
| `/sakay/<route>/<challenge>` | Started a ride |
| `/abot/<route>/<challenge>/<verdict>` | Finished a delivery |
| `/undang/<route>/<n>-percent` | Quit, and how far they got |
| `/bukas/<time>` | The menu was ready, and how long that took |
| `/alis/loading/<time>` | Left while the game was still loading |
| `/alis/<route>/<n>-percent` | Switched away in the middle of a ride. They may have come back. |
| `/palya/...` | A download failed |
| `/wala-3d` | The browser has no 3D |
| `/share/<how>` | Shared a score |

## Voices

See `VOICES.md` for the lines that are recorded and the ones still needed.
