import { readFile, writeFile } from 'node:fs/promises'

const siteUrl = 'https://insidedw.github.io'
const languages = ['ko', 'en', 'zh-cn', 'zh-tw', 'ja']
const posts = JSON.parse(await readFile(new URL('../src/posts.json', import.meta.url), 'utf8'))
const escapeXml = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
const postUrl = (language, slug) => `${siteUrl}/${language}/posts/${encodeURIComponent(slug)}`

const urls = posts.flatMap((post) => languages.map((language) => {
  const alternates = languages.map((alternate) =>
    `    <xhtml:link rel="alternate" hreflang="${alternate === 'zh-cn' ? 'zh-CN' : alternate === 'zh-tw' ? 'zh-TW' : alternate}" href="${escapeXml(postUrl(alternate, post.slug))}" />`,
  )
  alternates.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(postUrl('ko', post.slug))}" />`)
  const lastmod = post.updatedAt ? `\n    <lastmod>${escapeXml(post.updatedAt)}</lastmod>` : ''
  return `  <url>\n    <loc>${escapeXml(postUrl(language, post.slug))}</loc>${lastmod}\n${alternates.join('\n')}\n  </url>`
}))

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`
await writeFile(new URL('../public/sitemap.xml', import.meta.url), sitemap)
console.log(`Generated sitemap.xml with ${urls.length} localized URLs.`)
