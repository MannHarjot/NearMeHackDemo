# NearMe - High-Fidelity Frontend Prototype

**Course:** 4HC3 - Human Computer Interaction  
**Group:** 20

NearMe is a high-fidelity, frontend-only web prototype for discovering independent local spots (cafes, restaurants, art spaces, attractions, and hidden gems).  
It includes one horizontal prototype and two vertical prototypes designed for demo and usability testing.

---

## How To Run

This project uses only **HTML, CSS, and JavaScript** (no backend setup required).

### Option 1 - Open directly
1. Download or clone the repository.
2. Open `index.html` in your browser.

### Option 2 - VS Code Live Server
1. Install the **Live Server** extension.
2. Right-click `index.html` and choose **Open with Live Server**.

---

## Project Structure

```
index.html              # Horizontal prototype (main demo flow)
css/style.css
js/main.js

vertical1/              # Vertical Prototype 1: Search + map + itinerary
  index.html
  css/vertical1.css
  js/vertical1.js

vertical2/              # Vertical Prototype 2: Trending feed + likes/saves
  index.html
  css/vertical2.css
  js/vertical2.js
```

---

## Current Features

### Horizontal Prototype (`index.html`)
- Polished hero section with quick search, filter pills, and spotlight tags.
- Interactive **Leaflet** home map with sample local business markers.
- Search flow with:
  - keyword search
  - category / rating / price filters
  - list/map toggle
  - result count and empty-state handling
- Card-based browsing with details modal.
- Save-to-past-visits flow with duplicate prevention.
- Keyboard-friendly interactions (`Enter`, `Space`, `Esc`).
- Browser persistence for past visits using `localStorage`.

### Vertical Prototype 1 (`vertical1`)
- Search-focused workflow with advanced filters.
- Interactive Leaflet map + map status messaging.
- Clickable result cards with details modal.
- Add/remove itinerary interactions with browser persistence.
- Reset filters action and empty-state handling.

### Vertical Prototype 2 (`vertical2`)
- Trending feed with category filter + sorting.
- Like/Save interactions with live counter updates.
- Details modal (Wizard-of-Oz simulation style).
- Browser persistence for likes/saves.
- Reset controls, result count, and empty-state handling.

---

## Tech Stack

- HTML5
- CSS3
- JavaScript (ES6)
- jQuery
- Leaflet.js + OpenStreetMap tiles

---

## Notes For Demo

- Data is intentionally hardcoded for prototype realism and repeatable testing.
- User actions like saved visits, itinerary items, likes, and saves are stored in browser `localStorage`.
- If you need a clean demo state, clear browser storage for the page.

---

## Known Limitations

- No backend, authentication, or real database.
- Business dataset is small and static.
- Coordinates are sample values, not production-accurate geodata.
- Best experience is on modern desktop browsers (mobile supported, but less dense).

---

## Contributors

**Group 20**
- Harjot Singh Mann
- Krutarth Shah
- Jack Jin
- Zuhong Wu
