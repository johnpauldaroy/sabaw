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

To rebuild from the scripts: `pip install bpy`, make an `out` folder inside `blender/`, then run `python scooter.py` (or `bikes.py`, `trike.py`, `jeep.py`, `cars.py`, `customers.py` for the three customers, `street.py` for street people, `facades.py` for the building fronts, `xs.py` for far-away vehicles). The files in `public/models/` were then shrunk with `npx @gltf-transform/cli quantize in.glb out.glb`.

## Voices

Outside Claude, characters use the phone's own Filipino voice when it has one, and a babble sound when it does not. To use real recordings, put them in `public/voice/` and list them in `RECORDED` at the top of `src/voice.js`, for example `'baby-3': 'voice/baby-3.mp3'`.

## Music

Replace `public/music/ride.mp3` and `menu.mp3`. Set the tempo and bar count in `TRACKS` in `src/sound.js` so the loop stays clean.

## Credits

See `CREDITS.md`. Keep the credits in the game menu: both licences require them.
