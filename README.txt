GOLDEN CRUMB BAKERY - WEBSITE
==============================

Website kholne ke liye:
  index.html ko kisi bhi browser (Chrome, Edge, Safari) mein double-click karke kholein.
  Fonts, Tailwind aur icons internet se load hote hain, is liye internet on hona chahiye.

Files:
  index.html       Poori website (sab pages, cart, wishlist, checkout) ek hi file mein.
  src/             Alag-alag source files, agar aap code edit karna chahein:
                     head.html   title, fonts, Tailwind settings
                     style.css   design aur layout
                     body.html   header, footer, search, wishlist drawer
                     art.js      product illustrations (SVG)
                     data.js     business details, products, prices, reviews
                     app.js      pages, cart, checkout, forms
  build.py         src/ ki files ko jor kar naya index.html banata hai:
                     python3 build.py

Launch se pehle zaroor badlein (src/data.js mein CONFIG):
  - WhatsApp number, phone, email, address, Instagram/Facebook links
  - Promo code FRESH10
  - REVIEWS: sample reviews hain, asli customer reviews lagayein
  - Products ki ratings bhi sample hain
  - body.html mein "Preview build" wali top line hata dein

Asli photos lagane ke liye:
  data.js mein kisi bhi product mein  photo: 'https://.../image.jpg'  likh dein.
  Illustration ki jagah woh photo nazar aayegi.

Hosting:
  index.html ko Netlify, Vercel, GitHub Pages ya kisi bhi hosting par upload kar dein.
  Koi backend ya database nahi chahiye. Orders WhatsApp par aate hain.
