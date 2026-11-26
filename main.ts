// NestEgg — the best household budget site (Node 22, standard library only).
//
// The site is plain static files under app/: index.html plus one module per
// job (data, state, format, charts, views, router). No build step, no network
// request — a browser opens app/index.html and everything it loads lives
// under app/.
//
// This program is the hand-in. It copies app/ and screenshots/ from beside
// this file into the grader's output directory, then writes dossier.json
// there with the kit's vendored library, vendor/makefun-frontend.ts. That
// vendor file must stay exactly as the kit shipped it: the scorer rebuilds
// the dossier with its own copy and compares the two byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The site first, then the screenshots (only when the folder exists, so a
// bare checkout still produces a dossier instead of failing the hand-in).
mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's own caps (from the kit's gate): only text_max_bytes shapes the
// bytes; the other limits refuse an entry the scorer would refuse — more than
// 4 screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files. app/ counts beside /output's own 1000-entry
// cap, together with screenshots/ and dossier.json.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    app_max_bytes: 16777216,
    app_max_files: 993,
    screenshots: { max: 4, max_bytes: 262144 },
    text_max_bytes: 163840,
  }),
);
