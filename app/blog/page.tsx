import { readFileSync } from "fs";
import { join } from "path";
import Link from "next/link";
import Header from "@/components/Header";
import { POSTS, PostMeta } from "@/lib/posts";

export const metadata = {
  title: "Blog - Crypto Swap Guides",
  description: "Guides to swapping crypto without an account, getting and using Monero, and keeping your coins in your own wallet.",
  alternates: { canonical: "/blog" },
};

// Built once per deploy, while the files below can be read.
export const dynamic = "force-static";

// A post's picture is found in the post's own file, so adding a post needs no
// extra step here. A post without one is shown as text only.
function picture(slug: string): string | null {
  try {
    const code = readFileSync(join(process.cwd(), "app/blog", slug, "page.tsx"), "utf8");
    return code.match(/src="(\/blog\/[^"]+)"/)?.[1] ?? null;
  } catch {
    return null;
  }
}

// Plain <img>: no script, and it loads only when scrolled to. Vercel makes the
// small copies (the widths must be listed in next.config.js).
function Picture({ slug, sizes, first }: { slug: string; sizes: string; first?: boolean }) {
  const src = picture(slug);
  if (!src) return null;
  const copy = (w: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75 ${w}w`;
  return (
    <img
      src={src} srcSet={[384, 640, 1200].map(copy).join(", ")} sizes={sizes}
      width={1200} height={400} alt="" loading={first ? "eager" : "lazy"} decoding="async"
    />
  );
}

const Meta = ({ p }: { p: PostMeta }) => (
  <span className="bl-m"><span className="blog-tag">{p.tag === "Guides" ? "Guide" : p.tag}</span><span className="blog-date">{p.date}</span></span>
);

export default function Blog() {
  const [newest, ...rest] = POSTS;
  return (
    <main className="wrap">
      <Header />
      <div className="pg">
        <h1>Blog</h1>
        <p>Crypto swap guides, tips and updates.</p>
      </div>

      <Link href={"/blog/" + newest.slug} className="hx bl-top">
        <div className="hx-text">
          <div>
            <Meta p={newest} />
            <h2>{newest.title}</h2>
            <p>{newest.description}</p>
          </div>
        </div>
        <Picture slug={newest.slug} sizes="(max-width: 920px) 92vw, 560px" first />
      </Link>

      <div className="bl-grid">
        {rest.map((p) => (
          <Link key={p.slug} href={"/blog/" + p.slug} className="bl">
            <Picture slug={p.slug} sizes="(max-width: 620px) 92vw, (max-width: 1020px) 46vw, 384px" />
            <span>
              <Meta p={p} />
              <h2>{p.title}</h2>
              <p>{p.description}</p>
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
