import type { Language } from './i18n'

export type GuideSlug = 'git-worktree-background' | 'preconnect-keep-alive-cors'
type NonKoreanLanguage = Exclude<Language, 'ko'>

export const articleTranslations: Record<NonKoreanLanguage, Record<GuideSlug, string>> = {
  en: {
    'git-worktree-background': String.raw`
Have you ever had to put your current work aside just to switch branches? Git worktree lets one repository have several working directories, so you can work on different branches at the same time.

## Why switching branches gets tedious
A repository usually has one working directory. Running git switch changes its files to match another branch. Uncommitted changes can block the switch, or you may need to stash them and restore them later.

~~~bash
git switch main
~~~

If an urgent bug fix arrives during feature work, you have to save the feature changes, switch to main, fix and commit the bug, then return to the feature branch. Repeating this interrupts work.

## How worktree helps
A worktree connects another working directory to the same repository. Each directory can check out a different branch. Keep the feature directory as it is and fix the bug in another one without switching branches or restoring a stash.

~~~text
blog/             → main branch
blog-feature/     → feature branch
blog-hotfix/      → hotfix branch
~~~

## Create a worktree
Create a new branch and its directory together, or connect an existing branch:

~~~bash
git worktree add -b feature/search ../blog-search main
git worktree add ../blog-hotfix hotfix
git worktree list
~~~

## Clone, conflicts, and cleanup
git clone creates a separate repository copy. Worktree shares repository data such as commit history, while files and staging areas stay separate. Worktree does not prevent merge conflicts, and the same branch cannot be checked out in multiple worktrees at once.

~~~bash
git worktree remove ../blog-search
~~~

Check for uncommitted changes before removing a worktree. Start with git worktree add, git worktree list, and git worktree remove to avoid the repeated save-and-restore cycle when switching tasks.
`,
    'preconnect-keep-alive-cors': String.raw`
When a page opens, the browser requests its required files. If a file lives on another server, DNS lookup, connection setup, and the HTTPS handshake add delay. preconnect hints that the browser should prepare an origin you are likely to use soon.

## preconnect prepares a connection
It does not download a font or image. It can move DNS, TCP, and TLS setup earlier so a later request may reuse the connection. The browser can also do only part of the work or skip the hint.

~~~html
<link rel="preconnect" href="https://cdn.example.com">
~~~

## CORS and web fonts
An origin is the combination of protocol, host, and port. For cross-origin resources, the browser checks whether the response is allowed under CORS. Web fonts use anonymous CORS requests, and the server usually needs an Access-Control-Allow-Origin response header.

~~~html
<link rel="preconnect" href="https://fonts.example.com" crossorigin>
~~~

An empty crossorigin attribute means anonymous mode. It matches the credentials mode of the prepared connection to the eventual font request; it does not preload the font. If the modes differ, the browser may need another connection.

## HTTP/1.1 and keep-alive
HTTP/1.1 connections can normally stay open after a response and be reused. The server can close one with Connection: close, so a Keep-Alive header is not usually needed to enable persistence. Keep-Alive values such as timeout=5, max=100 are suggestions, not guarantees. HTTP/2 and HTTP/3 manage connection reuse differently.

## Who closes a connection?
The browser, server, or an intermediary such as a proxy can close it because of idle timeouts, resource limits, or network changes. If the connection is still open and compatible when a request arrives, the browser can reuse it; otherwise it opens another. The number and lifetime of preconnected sockets are not fixed.

~~~text
preconnect hint → prepare early → reuse if open and compatible → otherwise connect again
~~~

## When to use it
Use preconnect for a critical external origin that the page is likely to request soon. Google Fonts may serve CSS and font files from different origins, so identify which ones are needed. For less critical origins, dns-prefetch can prepare only the DNS lookup.

~~~html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
~~~

In short: preconnect is a hint, fonts use anonymous CORS, HTTP/1.1 persistence is the default, and a connection is reused only while it is open and suitable for the request.
`,
  },
}
