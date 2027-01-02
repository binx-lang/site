// The pictures of shared links: public/share, made by scripts/share-images.mjs.
export const SHARE_IMAGE = { url: "/share/binx.png", width: 1200, height: 630, alt: "A black cat in front of the moon, and the words: Joyful to write. Seriously fast." };

export const articleImage = (slug: string, title: string) => ({ url: `/share/blog/${slug}.png`, width: 1200, height: 630, alt: title });
