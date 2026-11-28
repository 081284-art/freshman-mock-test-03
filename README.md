# Freshman English Mock Test 03 — GitHub + Netlify + Google Sheets

## Files and usage
- **Website**: upload only `index.html`, `app.js`, `questions.js`, `netlify.toml`, and the entire `netlify/functions` folder to your GitHub repository. Keep the folder structure unchanged. **Do not upload Code.gs.**
- **Google Sheets**: `Freshman_Mock_Test_03_Code.gs` is a separate teacher-only file; paste it into a Google Apps Script project opened directly from a *new* Google spreadsheet.
- The teacher key is embedded in Apps Script, not in public files. The essay is graded by the teacher, while objective questions are automatically scored /50.

## 1 — Google Sheets (new spreadsheet for Test 03)
1. Create a new spreadsheet called `Freshman English Mock Test 03 Results`.
2. Open **Extensions → Apps Script**, replace `Code.gs` with the contents of `Freshman_Mock_Test_03_Code.gs` and save.
3. Select **Deploy → New deployment → Web app**. Set **Execute as: Me** and **Who has access: Anyone**. Authorise when prompted.
4. Copy the *Web app URL* (ends with `/exec`). Keep it for the Netlify step. It is *not* the Sheet URL or ID.
5. You do not need to set a Sheet ID or create a tab manually; a tab called `Mock Test 3 Results` is created on the first submission.

## 2 — GitHub
1. Create a **new** repository, e.g. `freshman-mock-test-03`, to avoid affecting Test 01/02.
2. Unzip `Freshman_Mock_Test_03_GitHub.zip`. Upload **the contents**, not the ZIP, via **Add file → Upload files**.
3. Check that `index.html` appears at the repository root and `netlify/functions/test.js` exists.
4. Click **Commit changes**.

## 3 — Netlify
1. On Netlify, select **Add new project → Import an existing project → GitHub**; choose `freshman-mock-test-03` and `main` branch.
2. Build command: leave blank. Publish directory: `.` (repo root). Deploy.
3. Inside that project, find **Manage → Keys and secrets → Add a key**. Name `APPS_SCRIPT_URL`. Value for the live app: paste the Google Apps Script `/exec` link. Leave *Value for versions* as `Same as the live app`; all scopes are fine (including Functions). Save.
4. **Important: trigger a *new* deploy after adding this key**. If a Redeploy control is not present, commit a small README change in GitHub on `main`. Wait for the NEW deploy ID/commit to become Live.
5. Test the new project's `https://YOUR-SITE.netlify.app/.netlify/functions/test` in a browser. It must show JSON with `"config":"configured"`. If it says `missing`, the new deploy did not receive the key. This diagnostic reveals no secret values.
6. In the Netlify access settings, make the website publicly accessible to students. A 'Private — only you' site cannot be used by a class.

## 4 — Test with a dummy student BEFORE releasing
1. Open the website in an incognito window. Input name + Student ID/email; press Start.
2. Confirm the spreadsheet receives one row; progress through Reading, Grammar and Cloze. Once moved forward, previous page should be inaccessible.
3. Complete Essay, submit; verify the spreadsheet records answers, three sub-scores, total, essay, timestamps.
4. Only after Essay completion should the site display the correct answer key. Use **a fresh browser/incognito session** for each separate test attempt.

## Time & limitations
- Objective: **30 minutes total across 3 locked pages**, then Essay: **30 minutes**.
- When the web page is open and online, each countdown will submit automatically. If the browser is closed or the network is offline, requests can only send after reopening/reconnecting.
- This is a classroom mock test, not a high-security proctoring service. Avoid sharing the Apps Script source and answer key. Students can still inspect any data present on their browser or copy question text.
- The existing Test 01/02 sites and Google Sheets are independent.
