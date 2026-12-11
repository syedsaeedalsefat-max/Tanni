# Tanni — Deep Ocean Romance & Literary Elegance (Django)

An interactive romantic proposal web application built with **Python Django** (`ProposalProject` / `core` app) and **HTML/CSS/Vanilla JavaScript**.

## Project Structure
- `ProposalProject/` — Django configuration (`settings.py`, `urls.py`, `wsgi.py`, `asgi.py`)
- `core/` — Main application (`views.py`, `urls.py`)
- `templates/index.html` — Django template using `{% load static %}`
- `static/css/style.css` — Deep Ocean Romance glassmorphism & animations
- `static/js/script.js` — 6-stage interactive storyline, typewriter effect, dodging "No" button, and confetti finale
- `static/images/` — 10 scene-based teddy bear PNG illustrations

## Running Locally
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```
Then open `http://127.0.0.1:8000` in your browser (note: run via `python manage.py runserver`, do not open `templates/index.html` directly as a file).

## Deploying to Render

The repository includes a Render Blueprint in `render.yaml`. In Render, create a
new Blueprint and select this GitHub repository. Render will install the
dependencies, collect static files, run database migrations, and start Django
with Gunicorn. The service uses Render's generated `DJANGO_SECRET_KEY` and
external hostname automatically.

GitHub Pages cannot serve this Django project because it does not execute
Python or render Django templates.
