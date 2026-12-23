import sharp from "sharp";

// Build only. Put the complete scene behind the progressively decoded WebP.
export async function pixelPreview(file: string, width = 192) {
  const thumbnail = await sharp(file)
    .resize({ width })
    .webp({ quality: 65 })
    .toBuffer();
  return "url(data:image/webp;base64," + thumbnail.toString("base64") + ")";
}
