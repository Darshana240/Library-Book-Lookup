# Library Book Lookup System
A PWA built with HTML5, CSS3 and vanilla JavaScript.

## Run
Service workers do not work when index.html is opened by double-click. Use a local server:

1. Unzip and open a terminal inside `LibraryBookLookup`.
2. Run `python -m http.server 8000` (or `python3`). VS Code "Live Server" also works.
3. Open http://localhost:8000 in Chrome or Edge.

## Use
- Dashboard: counts and recently added books.
- Books: search by title, author, ISBN or category, and filter by category. Click a book for details.
- Availability: status and copy counts.
- Admin: add, edit, delete and change available copies. Saved in LocalStorage.

## PWA checks
- Service worker: DevTools > Application > Service workers.
- Offline: load once, tick "Offline" (or stop the server), then reload.
- Install: use "Install app" or the address bar install icon.
- After editing files, change `CACHE` in service-worker.js.
- To restore sample data: DevTools > Application > Local Storage > delete `libraryBooks`.

## Limitations
This is a practical-assignment demo. The Admin page has no login, and data is stored per browser.
Installing on a phone requires hosting over HTTPS (for example GitHub Pages).

## Manual test checklist
Open app, search, filter, view details, add/edit/delete, refresh, service worker, offline, install, mobile and desktop layout.
