The hero plays /video/hero.webm or /video/hero.mp4 (muted, looping, inline) with
hero-poster.webp (the clip's first frame) as poster. It falls back to the photo crossfade if the video fails, and is skipped
for visitors who prefer reduced motion. Licence details: LICENCE.txt.

To swap the clip: download a licensed, watermark-free clip (Pexels/Pixabay/Mixkit/Coverr),
then re-encode, e.g.
  ffmpeg -t 16 -i in.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 27 -preset slow -movflags +faststart hero.mp4
  ffmpeg -t 16 -i in.mp4 -an -vf scale=1280:-2 -c:v libvpx-vp9 -b:v 0 -crf 38 hero.webm
and update LICENCE.txt.

After swapping the clip, regenerate the poster from its first frame and the small blurred
placeholder (.hero-poster background in src/index.css), e.g.
  ffmpeg -i hero.mp4 -frames:v 1 -c:v libwebp -quality 78 hero-poster.webp
