# CS2030 in 30 Days

A self-contained study site (HTML/CSS/JS, no build step, no dependencies).

## Deploy to GitHub Pages (about 5 minutes, laptop browser)

1. Sign in at github.com → **+** (top right) → **New repository**.
   Name it `cs2030`, choose **Public** (free Pages needs a public repo), and click **Create repository**.
2. On the new repo page, click **uploading an existing file**.
   Unzip `cs2030-site.zip`, open the unzipped folder, select **everything inside it** (`index.html`, `assets`, `data`, …),
   and drag it into the browser. Click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, set Source to **Deploy from a branch**, Branch **main**, folder **/ (root)**, and click **Save**.
4. Wait 1–2 minutes, then refresh. The URL appears at the top: `https://<your-username>.github.io/cs2030/`.

## Add it to your iPhone home screen

Open the URL in **Safari** → Share button → **Add to Home Screen** → Add. It opens full-screen like an app.

## Progress and backups

Progress is stored in each browser (localStorage). The iPhone and the laptop keep **separate** progress, and clearing Safari website data erases it.
Use **Progress → Export backup** weekly, and **Import** on the other device to carry progress across.

## Updating the live site (version 2)

Upload the whole unzipped folder again (Add file → Upload files, drag everything in, Commit). Files with the same names are overwritten.
Version 2 adds new files and folders: `sw.js`, `data/glossary.js`, `data/coursemap.js`, `data/lessons/` (new lessons) and `data/lessons-v1/` (the old lessons, kept as an archive).
The old `data/lessons/day09.js` … `day18.js` already in your repo are not used by version 2 and can stay; they are harmless. If you want a clean repo, delete the old `data/lessons` folder on GitHub before uploading.

## Build record

| Stage | Days | Status |
|---|---|---|
| 1 Fundamentals | 1–6 | Full-depth lessons written; all code run in Java 21 |
| 2 Lectures 1–6 | 7–19 | Full-depth lessons written; all code run in Java 21 |
| 3 Lectures 7–11 + integration | 20–26 | Full-depth lessons written; all code run in Java 21 |
| 4 Mocks | 27–30 | Guided papers with worked solutions (locked until the paper is done), mark sheets, drills, readiness report |

## Files

- Plan: `data/curriculum.js` (a day shows its full lesson when `deep: true` and `data/lessons/dayNN.js` exists)
- Lessons: `data/lessons/dayNN.js` · Old lessons: `data/lessons-v1/`
- Glossary: `data/glossary.js` · Audit, ZIP inventory and coverage matrix: `data/coursemap.js` (shown at `#/map`)
- Exam analysis: `data/exams.js` · Reference: `data/reference.js`

Note: the public repo contains only original material, question numbers, short paraphrases of questions and my own worked answers. Exam paper text and the course's own lecture text are not included; lessons paraphrase the course material and name their sources.
