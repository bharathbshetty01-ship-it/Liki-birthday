# Birthday Surprise

Open `index.html` in a browser, or use a simple static server such as VS Code Live Server. No build step is needed.

## Personalize it

- Edit `js/content.js` for the letter, photo captions/messages, allowed login values, video filename, and final text.
- Put the birthday video at `assets/video/surprise.mp4`. Keep that filename, or update `videoSrc` in `js/content.js`.
- Replace `assets/images/photo1.svg` through `photo6.svg` with your own `.jpg`, `.png`, or `.webp` files. Then update each `image` path in `js/content.js`. Add/remove any number of `polaroids` entries; the gallery renders them automatically.
- Write the letter in `letterText`. Use `\n` for new lines.

The initial SVG images are deliberately lightweight placeholders so the whole site can be previewed offline before real photos or video are added.
