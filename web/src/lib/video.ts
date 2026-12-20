// A listing can carry a YouTube film (`video`) and an Instagram post/reel
// (`instagram`). YouTube wins: it's what the "Watch video" button opens and
// what the Film section embeds. Instagram is the fallback for both.
// (Older records may still hold an Instagram link in `video` — handled too.)

export interface ListingVideo {
  /** Where the "Watch video" button goes ("" = no button). */
  url: string;
  /** YouTube id to embed in the Film section. */
  youtubeId: string;
  /** Instagram post/reel to embed when there's no YouTube film. */
  instagram: { id: string; type: string } | null;
}

const YT = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/;
const IG = /instagram\.com\/(p|reel|tv)\/([\w-]+)/;

export function listingVideo(...links: (string | undefined)[]): ListingVideo {
  const urls = links.map((u) => (u || "").trim()).filter(Boolean);
  let yt = "", ytUrl = "", ig: ListingVideo["instagram"] = null;
  for (const u of urls) {
    const y = u.match(YT);
    if (y && !yt) { yt = y[1]; ytUrl = `https://www.youtube.com/watch?v=${y[1]}`; }
    const i = u.match(IG);
    if (i && !ig) ig = { type: i[1], id: i[2] };
  }
  const igUrl = ig ? `https://www.instagram.com/${ig.type}/${ig.id}/` : "";
  return { url: ytUrl || igUrl, youtubeId: yt, instagram: yt ? null : ig };
}
