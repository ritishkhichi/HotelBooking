# Hotel room reservation (Unstop-style assessment)

Angular + TypeScript app: **97 rooms** (floors 1–9 with 101–110 … 901–910, floor 10 with **1001–1007**), **lift/stairs** column on the left, **Book / Reset / Random**, and booking logic that prefers **same-floor** sets when possible, otherwise minimizes **total travel time** (see `src/app/core/`).

**Typical brief coverage:** number input, Book / Reset / Random, booked vs available visualization, occupancy summary, success/error feedback, last-booking highlight, column headers for corridor position, footer reminder of travel rules. Submission still needs your **live URL**, **repo**, and **Google Doc** per Unstop.

## Run locally

```bash
npm install
ng serve
```

The dev server uses port **4300** (port 4200 is often already in use). Open **`http://localhost:4300/`** — always use the `Local:` URL printed in the terminal if a port is busy.

## Tests

```bash
ng test
```

Headless (CI-style):

```bash
ng test --no-watch --browsers=ChromeHeadless
```

## Production build

```bash
ng build
```

Static files are emitted under **`dist/hotel-booking/browser/`** (Angular application builder). Point **Vercel** / **Netlify** static output at that folder (build command: `npm run build` or `ng build`).

## Push to GitHub

```bash
git status
git remote add origin https://github.com/<your-user>/hotel-booking.git
git branch -M main
git push -u origin main
```

(Create the empty repo on GitHub first, then use your URL.)

## Stack

- Angular 19, standalone components, signals-based state in `HotelStateService`
- Core logic in `src/app/core/` (layout, travel metric, combinatorial optimizer)

---

Generated with [Angular CLI](https://github.com/angular/angular-cli). Further Angular CLI help: [CLI docs](https://angular.dev/tools/cli).
