# Grocery Hyperdeck

Grocery Hyperdeck is a computer science class project that uses an interactive grocery basket to teach linear regression. It runs entirely in the browser with plain HTML, CSS, and JavaScript.

## Run locally

Download or clone this repository and open `index.html` in a modern browser. There are no dependencies to install. The app starts with a sample basket and resets on reload.

## What to try

- Add an item, mark it bought, or load a meal-plan preset. The dashboard recalculates spending, freshness, and the model prediction as the basket changes.
- Inspect a linear spending model that trains by gradient descent on the bundled sample data. Its inputs are basket size, produce share, and a mix of freshness, snack share, and pending items.
- Drag points in the Regression Lab and watch the ordinary least-squares fit, slope, and R² update.
- Try the market swing and forecast panels to see how simulated prices and freshness affect the dashboard. The “BMI Oracle” is a fictional meal-plan scoring demo.

## Source layout

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and controls |
| `css/styles.css` | Styling and responsive layout |
| `js/data.js` | Sample baskets, meal plans, and training data |
| `js/ml.js` | Regression, gradient descent, and basket features |
| `js/app.js` | Dashboard, event handling, and interactive chart |
| `images/market-hero.svg` | Grocery illustration |
