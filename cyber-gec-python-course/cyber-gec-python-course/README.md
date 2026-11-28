# Cyber GEC Club — Python for Cybersecurity

A beginner-first, browser-based course for the Cyber GEC Club at GEC Brazzaville, Republic of the Congo.

## Who this course is for

This course is for students who are new to Python and cybersecurity. You do not need previous coding experience. Lessons use short sentences, everyday examples, guided exercises, and safe sample data.

## What you will learn

1. Setup: prepare Python and Git on Linux or WSL.
2. Python basics: values, lists, dictionaries, conditions, loops, and functions.
3. Automation: read files, calculate hashes, and run safe local commands.
4. APIs: understand JSON and retrieve public CVE information from the NIST NVD API.
5. Log parsing: count failed SSH logins and spot a later successful login.
6. Capstone: combine the skills in a small threat report.

## Safety notice

Use these lessons only on your own computer, on sample files, or with public documentation and services in ways their owners permit. The reserved example IP ranges `203.0.113.0/24` and `198.51.100.0/24` are for documentation. Do not scan, test, or access systems without clear permission. This course contains no exploit code. Browser exercises use embedded sample data and do not make network requests.

## Run locally

You need a recent browser and Python 3 for the local web server. The browser downloads the pinned Pyodide runtime from jsDelivr, so internet access is needed the first time it loads.

1. Open a terminal in this project folder.
2. Start the local web server:

   ```bash
   python3 -m http.server 8000
   ```

   `python3` starts Python. `-m http.server` starts a simple file server. `8000` is the local port number.
3. Open `http://localhost:8000` in your browser.
4. Choose a lesson from the left navigation.

Do not open `index.html` by double-clicking it. Use the local server so browser module and file-loading rules work correctly.

## Prepare the Python scripts

The full scripts in `scripts/` run on a normal Linux or WSL machine. They are separate from the in-browser editor.

```bash
python3 --version
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install requests
```

A virtual environment is a private Python workspace for this project. On Windows PowerShell, activate it with `.venv\\Scripts\\Activate.ps1`.

Examples:

```bash
python scripts/file_hasher.py data/sample_hashes.txt
python scripts/ssh_log_parser.py data/sample_ssh.log
python scripts/cve_lookup.py CVE-2024-3094
```

The CVE example needs internet access to the NIST NVD API. The other two examples work locally. NVD may limit request rates; wait and try again if the service asks you to slow down.

## Publish on GitHub Pages

1. Create a new public GitHub repository, for example `cyber-gec-python-course`.
2. In a terminal opened in this folder, run:

   ```bash
   git init
   git add .
   git commit -m "Build Cyber GEC Python course"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/cyber-gec-python-course.git
   git push -u origin main
   ```

   Replace `YOUR-USERNAME` with your GitHub username. `git init` starts version tracking; `git add` selects files; `git commit` saves a version; `git remote` connects your local folder to GitHub; `git push` uploads it.
3. On GitHub, open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for the Pages address to appear. It will look like `https://YOUR-USERNAME.github.io/cyber-gec-python-course/`.

Every new commit pushed to `main` updates the published site. Never commit passwords, API keys, or private student information.

## Add a lesson

Lesson content lives in `lessons.json`. The platform reads the lesson list from that file. To add a lesson:

1. Make a copy of an existing lesson object in the `lessons` array.
2. Give it a unique `id`, a clear `title`, and short `objectives`.
3. Add an analogy, explanation, small steps, and 2–3 exercises.
4. Each exercise needs `starterCode`, `solution`, `expectedOutput`, three `hints`, and `checks`.
5. Add a short quiz, glossary terms, resources, and a defensive-security use sentence.
6. Check the JSON commas and quotation marks, then refresh the site.

No changes to `app.js` are needed for ordinary lesson additions. The capstone is shown as a final lesson like the others.

## Further learning resources

These are established learning sites. Check each link again before publishing, because websites can change.

- [Python Tutorial (official)](https://docs.python.org/3/tutorial/)
- [Python documentation](https://docs.python.org/3/)
- [Automate the Boring Stuff with Python](https://automatetheboringstuff.com/)
- [Real Python](https://realpython.com/)
- [TryHackMe](https://tryhackme.com/)
- [picoCTF](https://picoctf.org/)
- [OverTheWire: Bandit](https://overthewire.org/wargames/bandit/)
- [NIST National Vulnerability Database](https://nvd.nist.gov/)
- [Pyodide documentation](https://pyodide.org/en/stable/)

## Assumptions and limits

- The site is static. There is no server-side account system.
- Progress is stored in the current browser and device. It does not sync between students or devices.
- Pyodide runs Python in WebAssembly inside the browser. Browser exercises use Python's standard library and sample data. They do not run operating-system commands such as `subprocess`.
- The real-world scripts use Python 3.10 or newer. The CVE lookup uses the public NIST NVD API and the `requests` package.
- This is a strong teaching starter, not a replacement for a formal security review, accessibility audit, or testing on the club's target devices.
