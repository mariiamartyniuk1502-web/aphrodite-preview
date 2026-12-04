APHRODITE SKIN CLINIC — Client Reviews edition

WHAT IS INCLUDED
- Existing website design, photo assets, booking buttons and certificates modal are retained.
- A Client Reviews menu item and section with name, 1–5 star rating and comment.
- Reviews publish instantly for all visitors and persist on the server as JSON.
- Basic validation, safe text rendering, honeypot and 60-second/IP rate limit.

HOW TO TEST LOCALLY
1. Install Node.js 20 or newer.
2. Open a terminal inside this extracted folder.
3. Run: node server.js
4. Visit http://localhost:3000 in a browser.
5. Submit a review and reload or open another browser to check persistence.

HOW TO DEPLOY
Hosting must run Node.js and provide a persistent disk. Start command: node server.js
Set PORT if required by your host. Set DATA_DIR to a persistent, writable folder
(e.g., a mounted volume); reviews are saved to DATA_DIR/reviews.json.
A static host such as GitHub Pages alone CANNOT provide shared, persistent reviews.
Opening index.html as a local file also cannot publish reviews.
Use HTTPS on the live website.

IMPORTANT
New reviews are published automatically, without manual moderation. This means
spam or inappropriate content can appear publicly; consider captcha, stronger
anti-abuse protection and moderation before public launch. A public privacy notice
should explain that submitted name, rating and comment are published. Do not
store sensitive details in reviews. Back up reviews.json and protect access to the
server and persistent storage. The backend can retain reviews only while its
persistent storage is maintained.
