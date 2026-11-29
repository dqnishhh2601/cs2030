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

## Updating content

- Plan: `data/curriculum.js` · Exam analysis: `data/exams.js` · Reference: `data/reference.js`
- Lessons: `data/lessons/dayNN.js`. Set `ready: true` on that day in `curriculum.js` to show it.
- To update the live site, upload the changed files to the repo again (same names overwrite).

Note: the public repo contains only original material plus question numbers. Exam paper text is not included.
