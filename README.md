# Dentmark marketplace prototype

Dentmark is a clickable Ukrainian-language prototype for dental clinic procurement. The featured products, offers, prices, availability and supplier names are demonstration data. Checkout simulates an order request for each supplier in the cart.

## Open the prototype

Clone or download the repository and open `index.html` in a browser. The page uses local assets and runs without installation or a web server.

If your browser restricts local files, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository and open `http://127.0.0.1:8000/`.

1. Search for `Filtek` or the sample SKU `FSX-A3-4`.
2. Open the product, switch to A2, and add offers from two different suppliers.
3. Open the cart and check how items and delivery conditions are grouped.
4. Submit the sample checkout to see two demo requests.

The cart is kept in browser memory and resets when the page reloads. Form entries and demo requests stay in the page.

## Edit the prototype

| File | Content |
| --- | --- |
| `index.html` | Page shell, navigation, search, and icon definitions |
| `styles.css` | Visual design, responsive layouts, and theme |
| `app.js` | Demo products, suppliers, screens, and interaction logic |
| `assets/` | Local product imagery and the Lucide license |

The vector icons are from [Lucide](https://lucide.dev/) and are distributed under the terms in [assets/lucide-license.txt](assets/lucide-license.txt).
