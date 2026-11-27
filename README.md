# Minimalist Syntax: animated lessons

Ten silent, animated lessons after Andrew Radford's *Minimalist Syntax: Exploring the Structure of English*.
Each chapter draws its ideas line by line (statements, comparisons, syntax trees with movement arrows, derivation chains), then asks quick-check questions and a short chapter practice.

## Layout
```
index.html            cover and contents (this must stay at the repo root for GitHub Pages)
site/unit-art.js       one sketch per unit
site/lib/              papermorph engine (unchanged) + kit.js (shared drawing helpers)
site/ch01 … ch10/      one folder per chapter (generated)
body/ch01.js … ch10.js the lesson scripts: edit these
build.py               regenerates site/chNN/index.html from body/*.js and the contents list
```

## Run it
Serve `site/` with any static server (`python3 -m http.server` inside `site/`) and open `/`.
Any static host works, e.g. GitHub Pages: publish the `site/` folder.

## Edit or add a chapter
1. Edit `body/chNN.js`. A chapter is a list of beats:
   - `K.intro(id, kicker, title, subtitle)`
   - `K.points(id, title, heading, [statements or {t, e}])` (`e` is an example line)
   - `K.compare(id, title, heading, [{h, color, items}])` (two or three columns)
   - `K.tree(id, title, K.N(label, kids) / K.W(category, word) / K.TR(category, word, id), steps, arrows)`
     steps: `{t: caption, hl: [node ids], arr: [arrow ids]}`; arrows: `{id, from, to, kind: 'move'|'head'|'abar'|'agree'}`
   - `K.chain(id, title, heading, sentence, [{l, s}])` (boxes joined by arrows)
   - `K.quiz(id, title, [{id: 'c-…', q, o: [3 options], a: index, yes, w: [why each wrong option is wrong]}])`
   - `K.summary(id, [3 statements])`, `K.finish()`
   Practice questions are `K.quiz('final', 'Chapter practice', [...], true)` with ids starting `p-`.
2. Run `python3 build.py`. To add a chapter, also add it to `CH` in `build.py` and to `units` in `site/index.html`.

Tree layout is automatic (binary trees up to about 9 levels read well; abbreviate deeper structure).

## What was simplified
Chapter content follows the book's chapter summaries and key examples. Several trees are simplified on purpose (for example the VP in the Affix Hopping tree, and the lower predicate in the raising tree is a single labelled node). Each lesson covers the main claims, not every section; Chapters 8 to 10 in particular are condensed.

## Voice (narration)
Every chapter page loads `audio/en/timings.js` and plays one clip per beat from `chNN/audio/en/`. Until those files exist the lessons stay silent, as before.
Narration text per beat is in `voice/plan.json` (edit the `say` fields to fix a pronunciation, then re-run).

```
pip install edge-tts            # needs ffmpeg on PATH
python3 voice/make_voice.py synth --engine edge                      # en-GB-RyanNeural, rate -5%

pip install kokoro-onnx numpy   # model: kokoro-v1.0.onnx + voices-v1.0.bin in the working folder
python3 voice/make_voice.py synth --engine kokoro                    # bm_george, speed 0.95
```
Options: `--chapter 3`, `--voice en-GB-SoniaNeural` / `bm_fable`, `--rate +0%`, `--speed 1.0`.
Each sentence is voiced separately and the on-screen statements are timed to it, so both engines stay in sync.
Re-planning from the chapter pages (`python3 voice/make_voice.py plan`) needs Node and overwrites `plan.json`.
Commit the generated `chNN/audio/` folders (about 1 to 2 MB per chapter) so the published site has sound.
