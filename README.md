# ဆိုင်ကယ်ပစ္စည်းဆိုင် · Moto Shop

A phone-first sample shop for motorcycle parts and accessories. The temporary name is **Moto Shop** / **ဆိုင်ကယ်ပစ္စည်းဆိုင်**. Change it in one file. Customers can browse, search, add to cart, and place a guest order. No account is required.

Burmese is the default language. A **မြန်မာ / EN** switch in the header changes the interface.

Cash on delivery is a real checkout choice for this demo. **KBZ Pay** and **Wave Pay** are instruction placeholders only. This site does not call a payment API, does not move money, and does not need API keys.

Orders are saved in the browser on the phone that placed them. They are not sent to a server.

## Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) on your computer, or on your phone if you are on the same network.

Other commands:

```bash
npm test        # catalog and checkout checks
npm run lint
npm run build   # production build
npm start       # serve the production build
```

The owner passcode for `/admin` is `shop-1234`. It is written in `data/shop.json`. It only hides the editor on that browser. It is not account security.

## Change the shop name, phone, and payment text

Edit `data/shop.json`.

| What | Field |
| --- | --- |
| Shop name | `name.my` and `name.en` |
| Tagline | `tagline` |
| About page | `about` |
| Phone shown in the shop | `phone` |
| Number used by the Call button | `phoneTel` (include the country code, for example `+959...`) |
| Address and hours | `address`, `hours` |
| Delivery time note | `cityNote` |
| Delivery fee in MMK | `deliveryFee` |
| Free delivery from this subtotal | `freeDeliveryOver` |
| Admin passcode | `adminPasscode` (at least 4 characters) |
| Cash on delivery wording | `payments.cod` |
| KBZ Pay placeholder | `payments.kbzpay` (`accountName`, `accountPhone`, `steps`) |
| Wave Pay placeholder | `payments.wavepay` |

Keep both `my` and `en` strings. Restart `npm run dev` if the page does not update.

Townships in the checkout form live in `lib/categories.ts` (`townships`). Button labels live in `lib/copy.ts`.

## Change products

The shelf is `data/products.json`. Each item looks like this:

```json
{
  "id": "shell-ax7",
  "slug": "shell-ax7",
  "category": "oil",
  "brand": "Shell",
  "name": { "my": "Shell Advance AX7 အင်ဂျင်ဆီ ၁ လီတာ", "en": "Shell Advance AX7 1L" },
  "description": { "my": "...", "en": "..." },
  "price": 15500,
  "compareAt": null,
  "stock": 22,
  "featured": true,
  "fitment": ["click", "universal"],
  "specs": [
    { "label": { "my": "အပျစ်", "en": "Viscosity" }, "value": "10W-40" }
  ],
  "mark": "10W-40",
  "icon": ""
}
```

- `price` is in MMK. `compareAt` is an optional old price, or `null`.
- `stock` is a whole number. `0` shows as out of stock and cannot be added to the cart.
- `featured: true` puts it in the “common parts” block on the home page.
- `category` must be one of: `helmets`, `oil`, `tires`, `chains`, `batteries`, `brakes`, `lights`, `accessories`.
- `fitment` uses: `wave`, `dream`, `click`, `scoopy`, `exciter`, `finn`, `fz`, `smash`, `universal`.
- `id` and `slug` should stay in English letters, numbers, and hyphens. The product link is `/p/` plus the slug.
- `mark` is the short label drawn on the card. `icon` is only needed for some accessories (`mount`, `lock`, `glove`, `rain`, `mirror`, `cover`, `usb`, `seat`). Leave `icon` as `""` for parts that use the category drawing.

The file already has a sample shelf (helmets, oil, tires, chains, batteries, brake parts, lights, and accessories). Replace it with the shop’s own stock. Prices in the sample are round MMK figures for the demo, not a live price list.

## Edit from the browser

Open `/admin` and enter the passcode.

- **Save on this phone** keeps edits in this browser. The shop on this phone updates immediately. Other phones still see `data/products.json` until you change that file.
- **Save to catalog files** writes `data/shop.json` and `data/products.json`. This works on `npm run dev` only. A deployed site cannot write those files; the button explains that, and you can download the JSON instead.
- **products.json / shop.json** downloads the current editor contents. Replace the files in `data/`, then redeploy.
- **Import JSON** reads a products array, a shop object, or `{ "shop": ..., "products": ... }`.
- **Discard phone edits** shows the files again.

A yellow strip appears on the shop while this browser is showing unpublished edits.

## Payments

Checkout offers three choices:

1. **ကုန်ရောက်မှ ငွေချေ / Cash on delivery.** The customer pays the rider in cash. Nothing is charged online.
2. **KBZ Pay.** Shows the account name, number, and steps from `data/shop.json`. The customer must confirm they understand it is a placeholder. No transfer is created.
3. **Wave Pay.** Same as KBZ Pay.

The order confirmation repeats that no money was collected. To connect a real wallet later, replace the placeholder copy first. A real integration would be a separate change and is not included here.

## Deploy

`npm run build` then `npm start`, or deploy the Next.js app to a Node host. Do not set payment secrets. There are none.

After changing `data/shop.json` or `data/products.json`, build and deploy again. Browser edits are not part of the deployment unless they were saved into those files.

## Pages

| Path | What it is |
| --- | --- |
| `/` | Home, search, categories, common parts |
| `/categories` | All categories |
| `/c/helmets` | Category, with brand, stock, and sort |
| `/p/shell-ax7` | Part detail |
| `/search?q=wave` | Search |
| `/cart` | Cart |
| `/checkout` | Guest checkout |
| `/order/MS-...` | Confirmation stored on this phone |
| `/orders` | Orders stored on this phone |
| `/about`, `/contact` | Shop details |
| `/admin` | Edit the catalog |
