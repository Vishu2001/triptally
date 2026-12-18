// On Cloudflare Pages, serves /places/* (photos of the places in the day plans) from the R2 bucket bound
// to the project as PHOTOS, so the photos needn't be in the repository. Locally they're plain files in
// public/places and this isn't used. scripts/upload-photos.mjs fills the bucket.

type StoredPhoto = { body: ReadableStream; httpEtag: string; size: number };
type Context = {
  request: Request;
  params: { path?: string[] };
  env: { PHOTOS: { get(key: string): Promise<StoredPhoto | null> } };
};

const PHOTO = /^(?:thumb\/)?[a-z0-9-]+\/[a-z0-9-]+\.webp$/;

export async function onRequestGet({ request, params, env }: Context) {
  const key = (params.path ?? []).join("/");
  const photo = PHOTO.test(key) ? await env.PHOTOS.get(key) : null;
  if (!photo) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const headers = {
    "Cache-Control": "public, max-age=2592000", // 30 days: a changed photo gets a new name
    "Content-Type": "image/webp",
    "X-Content-Type-Options": "nosniff",
    ETag: photo.httpEtag,
  };
  if (request.headers.get("If-None-Match")?.replace(/^W\//, "") === photo.httpEtag) {
    await photo.body.cancel();
    return new Response(null, { status: 304, headers });
  }
  return new Response(photo.body, { headers });
}
