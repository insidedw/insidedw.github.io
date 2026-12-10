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
  ja: {
    'git-worktree-background': String.raw`
ブランチを切り替えるたびに作業を片付けるのが面倒だと感じたことはありませんか。Git worktree を使うと、1つのリポジトリに複数の作業ディレクトリを作り、別々のブランチを同時に扱えます。

## ブランチ切り替えの手間
通常、作業ディレクトリは1つです。git switch を実行するとファイルが別ブランチの状態に変わります。未コミットの変更があると切り替えられなかったり、stash に保存して後で戻したりする必要があります。

~~~bash
git switch main
~~~

機能開発中に緊急の修正が入ると、作業を保存し、main で修正してから元のブランチへ戻ることになります。この手順が続くと作業が中断されます。

## Worktree の使い方
worktree は同じリポジトリに別の作業ディレクトリを接続します。各ディレクトリで別のブランチをチェックアウトできます。機能用ディレクトリをそのままにして、別の場所でバグを修正できます。

~~~text
blog/             → main ブランチ
blog-feature/     → feature ブランチ
blog-hotfix/      → hotfix ブランチ
~~~

## Worktree の作成
新しいブランチと作業ディレクトリを同時に作成したり、既存ブランチを接続したりできます。

~~~bash
git worktree add -b feature/search ../blog-search main
git worktree add ../blog-hotfix hotfix
git worktree list
~~~

## clone との違い・注意点
git clone は別のリポジトリを作ります。worktree はコミット履歴などを共有しながら、ファイルとステージング領域を分けます。マージコンフリクトはなくならず、同じブランチを複数の worktree で同時にチェックアウトすることもできません。

~~~bash
git worktree remove ../blog-search
~~~

削除前に未コミットの変更がないか確認してください。git worktree add、git worktree list、git worktree remove から使い始めると、作業の保存と復元を繰り返す手間を減らせます。
`,
    'preconnect-keep-alive-cors': String.raw`
ページを開くとブラウザーは必要なファイルをリクエストします。別のサーバーにあるファイルでは、DNS 検索、接続設定、HTTPS のハンドシェイクに時間がかかります。preconnect は、近いうちに使いそうなオリジンへの接続を先に準備するヒントです。

## preconnect は接続を準備する
フォントや画像をダウンロードする機能ではありません。DNS、TCP、TLS の準備を先に行い、後続のリクエストで接続を再利用できるようにします。ブラウザーは一部だけ実行したり、ヒントを無視したりすることもあります。

~~~html
<link rel="preconnect" href="https://cdn.example.com">
~~~

## CORS と Web フォント
オリジンはプロトコル、ホスト、ポートの組み合わせです。別オリジンのリソースは CORS によって利用可否を確認します。Web フォントは匿名 CORS リクエストを使い、通常サーバーは Access-Control-Allow-Origin ヘッダーで許可を示します。

~~~html
<link rel="preconnect" href="https://fonts.example.com" crossorigin>
~~~

値を省略した crossorigin は anonymous モードです。フォントの先読みではなく、準備する接続の資格情報モードを実際のリクエストに合わせます。モードが異なると別の接続が必要になることがあります。

## HTTP/1.1 と keep-alive
HTTP/1.1 はレスポンス後も接続を維持し、再利用するのが標準です。Connection: close が送られると接続を閉じます。持続接続を有効にするために Keep-Alive ヘッダーを追加する必要は通常ありません。timeout=5 などの値は提案であり、保証ではありません。HTTP/2 と HTTP/3 の仕組みは異なります。

## 接続を閉じるのは誰？
ブラウザー、サーバー、プロキシなどが、アイドル時間やリソース制限、ネットワーク変更を理由に接続を閉じます。リクエスト時に接続が開いていて条件が合えば再利用し、それ以外は新しい接続を開きます。接続数や維持時間に固定値はありません。

~~~text
preconnect のヒント → 先に準備 → 接続が使えれば再利用 → それ以外は再接続
~~~

## いつ使う？
重要で、すぐにリクエストする外部オリジンに使います。Google Fonts は CSS とフォントファイルの配信元が異なる場合があります。優先度が低い場合は DNS だけを先に調べる dns-prefetch を検討します。

~~~html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
~~~

つまり preconnect はヒントです。Web フォントは匿名 CORS を使い、HTTP/1.1 の持続接続は標準ですが、接続が開いていてリクエスト条件が合う場合だけ再利用できます。
`,
  },
  'zh-cn': {
    'git-worktree-background': String.raw`
你是否曾为了切换分支，不得不先整理手头的工作？Git worktree 可以在同一个仓库中创建多个工作目录，让你同时处理不同分支。

## 切换分支的麻烦
通常一个仓库只有一个工作目录。运行 git switch 后，文件会切换到另一个分支的状态。未提交的修改可能阻止切换，或者需要先 stash 再恢复。

~~~bash
git switch main
~~~

开发功能时如果突然需要紧急修复，就要先保存当前工作，切到 main 修复并提交，再回到功能分支继续。反复这样做会打断工作。

## Worktree 如何帮忙
worktree 把另一个工作目录连接到同一个仓库，每个目录可以检出不同分支。保留功能开发目录，在另一个目录修复问题即可，无需切换分支或恢复 stash。

~~~text
blog/             → main 分支
blog-feature/     → feature 分支
blog-hotfix/      → hotfix 分支
~~~

## 创建 Worktree
可以同时创建新分支和工作目录，也可以连接已有分支：

~~~bash
git worktree add -b feature/search ../blog-search main
git worktree add ../blog-hotfix hotfix
git worktree list
~~~

## 与 clone 的区别及注意事项
git clone 会创建独立仓库。worktree 共享提交历史等仓库数据，但文件和暂存区各自独立。它不能避免合并冲突，同一分支也不能同时在多个 worktree 中检出。

~~~bash
git worktree remove ../blog-search
~~~

移除前请确认没有未提交的修改。先熟悉 git worktree add、git worktree list 和 git worktree remove，就能减少切换任务时反复保存和恢复工作的麻烦。
`,
    'preconnect-keep-alive-cors': String.raw`
页面打开后，浏览器会请求所需文件。如果文件来自其他服务器，DNS 查询、连接建立和 HTTPS 握手都会增加延迟。preconnect 提示浏览器提前准备可能很快会用到的来源连接。

## preconnect 只准备连接
它不会下载字体或图片，只是提前进行 DNS、TCP，以及 HTTPS 所需的 TLS 连接步骤，让之后的请求有机会复用连接。浏览器也可以只完成部分步骤或忽略提示。

~~~html
<link rel="preconnect" href="https://cdn.example.com">
~~~

## CORS 与 Web 字体
来源由协议、主机和端口组成。浏览器会按 CORS 规则检查跨来源响应是否允许使用。Web 字体使用匿名 CORS 请求，服务器通常需要通过 Access-Control-Allow-Origin 响应头授权页面。

~~~html
<link rel="preconnect" href="https://fonts.example.com" crossorigin>
~~~

省略 crossorigin 的值表示 anonymous。它不会预加载字体，而是使预连接的凭据模式与实际字体请求一致。模式不同，浏览器可能需要另建连接。

## HTTP/1.1 与 keep-alive
HTTP/1.1 通常会在响应后保持连接，以供后续请求复用。服务器发送 Connection: close 时会关闭连接，因此通常不必用 Keep-Alive 响应头来开启持久连接。timeout=5 等值只是建议，不是浏览器必须遵循的保证。HTTP/2 和 HTTP/3 的机制不同。

## 谁会关闭连接？
浏览器、服务器或代理等中间设备都可能因空闲超时、资源限制或网络变化而关闭连接。请求到来时，如果连接仍然打开且条件匹配就复用，否则会新建连接。连接数量和保留时间没有固定值。

~~~text
preconnect 提示 → 提前准备 → 连接可用时复用 → 否则重新连接
~~~

## 什么时候使用？
只对重要且很快会请求的外部来源使用。Google Fonts 的 CSS 和字体文件可能来自不同服务器，应确认需要哪些来源。优先级较低时可以用 dns-prefetch，只提前查询 DNS。

~~~html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
~~~

总之，preconnect 是提示；Web 字体使用匿名 CORS；HTTP/1.1 默认支持持久连接。只有连接仍打开且请求条件匹配时才能复用。
`,
  },
  'zh-tw': {
    'git-worktree-background': String.raw`
你是否曾為了切換分支，不得不先整理手邊的工作？Git worktree 可以在同一個儲存庫中建立多個工作目錄，讓你同時處理不同分支。

## 切換分支的麻煩
通常一個儲存庫只有一個工作目錄。執行 git switch 後，檔案會切換成另一個分支的狀態。尚未提交的修改可能會阻止切換，或需要先 stash 再還原。

~~~bash
git switch main
~~~

開發功能時若突然需要緊急修正，就得先保存目前工作，切到 main 修正並提交，再回到功能分支繼續。反覆這樣做會打斷工作。

## Worktree 如何幫忙
worktree 將另一個工作目錄連到同一個儲存庫，每個目錄都能檢出不同分支。保留功能開發目錄，在另一個目錄修正問題即可，不必切換分支或還原 stash。

~~~text
blog/             → main 分支
blog-feature/     → feature 分支
blog-hotfix/      → hotfix 分支
~~~

## 建立 Worktree
可以同時建立新分支與工作目錄，也可以連接既有分支：

~~~bash
git worktree add -b feature/search ../blog-search main
git worktree add ../blog-hotfix hotfix
git worktree list
~~~

## 與 clone 的差異及注意事項
git clone 會建立獨立儲存庫。worktree 共用提交歷史等儲存庫資料，但檔案與暫存區各自獨立。它無法避免合併衝突，同一分支也不能同時在多個 worktree 中檢出。

~~~bash
git worktree remove ../blog-search
~~~

移除前請確認沒有尚未提交的修改。先熟悉 git worktree add、git worktree list 和 git worktree remove，就能減少切換工作時反覆保存與還原的麻煩。
`,
    'preconnect-keep-alive-cors': String.raw`
開啟頁面後，瀏覽器會要求所需檔案。如果檔案來自其他伺服器，DNS 查詢、建立連線與 HTTPS 交握都會增加延遲。preconnect 提示瀏覽器預先準備可能很快會用到的來源連線。

## preconnect 只準備連線
它不會下載字型或圖片，只會提前進行 DNS、TCP，以及 HTTPS 所需的 TLS 連線步驟，讓後續請求有機會重用連線。瀏覽器也可能只完成部分步驟或忽略提示。

~~~html
<link rel="preconnect" href="https://cdn.example.com">
~~~

## CORS 與網頁字型
來源由通訊協定、主機與連接埠組成。瀏覽器會依 CORS 規則檢查跨來源回應是否允許使用。網頁字型使用匿名 CORS 請求，伺服器通常需要透過 Access-Control-Allow-Origin 回應標頭授權頁面。

~~~html
<link rel="preconnect" href="https://fonts.example.com" crossorigin>
~~~

省略 crossorigin 的值代表 anonymous。它不會預載字型，而是讓預連線的憑證模式與實際字型請求一致。模式不同時，瀏覽器可能需要另建連線。

## HTTP/1.1 與 keep-alive
HTTP/1.1 通常會在回應後保持連線，供後續請求重用。伺服器傳送 Connection: close 時會關閉連線，因此通常不必用 Keep-Alive 回應標頭啟用持續連線。timeout=5 等值只是建議，不是瀏覽器必須遵循的保證。HTTP/2 和 HTTP/3 的機制不同。

## 誰會關閉連線？
瀏覽器、伺服器或代理等中間設備都可能因閒置逾時、資源限制或網路變更而關閉連線。請求到達時，若連線仍開啟且條件相符就重用，否則會建立新連線。連線數量與保留時間沒有固定值。

~~~text
preconnect 提示 → 提前準備 → 連線可用時重用 → 否則重新連線
~~~

## 何時使用？
只對重要且很快會請求的外部來源使用。Google Fonts 的 CSS 與字型檔可能來自不同伺服器，應確認需要哪些來源。優先度較低時可使用 dns-prefetch，只預先查詢 DNS。

~~~html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
~~~

簡單來說，preconnect 是提示；網頁字型使用匿名 CORS；HTTP/1.1 預設支援持續連線。只有連線仍開啟且請求條件相符時才能重用。
`,
  },
}
