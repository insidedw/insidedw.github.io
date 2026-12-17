import Giscus from '@giscus/react'
import { Highlight, themes } from 'prism-react-renderer'
import { useEffect, useState } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router'
import { articleTranslations } from './article-translations'
import { languageNames, loadMessages, normalizeLanguage, type Language, type LocalizedText } from './i18n'
import posts from './posts.json'

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const pathLanguage = location.pathname.split('/')[1]
  const language = normalizeLanguage(pathLanguage === 'posts' ? undefined : pathLanguage)
  const [isDark, setIsDark] = useState(() => {
    const preference = window.localStorage.getItem('site-theme')
    if (preference === 'dark') return true
    if (preference === 'light') return false
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })
  const [localized, setLocalized] = useState<{ language: Language; text: LocalizedText } | null>(null)

  useEffect(() => {
    let current = true
    loadMessages(language).then((text) => {
      if (current) setLocalized({ language, text })
    })
    return () => { current = false }
  }, [language])

  useEffect(() => {
    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)')
    const updateTheme = (event: MediaQueryListEvent) => {
      if (window.localStorage.getItem('site-theme') === null) setIsDark(event.matches)
    }
    colorScheme.addEventListener('change', updateTheme)
    return () => colorScheme.removeEventListener('change', updateTheme)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
  }, [isDark])

  useEffect(() => {
    document.documentElement.lang = language
    if (localized?.language === language) {
      document.title = `${localized.text.title} | ${localized.text.siteName}`
    }
  }, [language, localized])

  const switchLanguage = (nextLanguage: Language) => {
    const slug = location.pathname.match(/\/posts\/([^/]+)/)?.[1] ?? posts[0].slug
    const destination = location.pathname.includes('/posts/')
      ? `/${nextLanguage}/posts/${slug}`
      : `/${nextLanguage}`
    navigate(destination)
  }
  if (!localized || localized.language !== language) {
    return <div aria-busy="true" style={{ minHeight: '100vh' }} />
  }
  const text = localized.text

  return (
      <div className="page" data-theme={isDark ? 'dark' : 'light'}>
        <header className="header">
          <NavLink to={`/${language}`} style={{ color: 'inherit', textDecoration: 'none' }}><span className="brand">{text.siteName}</span></NavLink>
          <nav className="nav" aria-label={text.navPosts}>
            <select id="language-select" className="languageSelect" value={language} aria-label="Language" onChange={(event) => switchLanguage(event.target.value as Language)}>
              {Object.entries(languageNames).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
            </select>
            <button
              className="themeToggle"
              type="button"
              aria-label={isDark ? text.enableLightTheme : text.enableDarkTheme}
              title={isDark ? text.enableLightTheme : text.enableDarkTheme}
              onClick={() => {
                const nextTheme = !isDark
                window.localStorage.setItem('site-theme', nextTheme ? 'dark' : 'light')
                setIsDark(nextTheme)
              }}
            >
              <span aria-hidden="true">{isDark ? '☀' : '☾'}</span>
            </button>
          </nav>
        </header>
        <div className="layout">
          <main className="articlePane">
            <Routes>
              <Route path="/" element={<PostListPage language={language} text={text} />} />
              <Route path="/ko" element={<LanguageHome language="ko" text={text} />} />
              <Route path="/en" element={<LanguageHome language="en" text={text} />} />
              <Route path="/ko/posts/:slug" element={<PostRoute isDark={isDark} language="ko" text={text} />} />
              <Route path="/en/posts/:slug" element={<PostRoute isDark={isDark} language="en" text={text} />} />
              <Route path="/posts/:slug" element={<PostRoute isDark={isDark} language="ko" text={text} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
        <footer className="footer">
          <span className="footerNotice">{text.footerNotice}</span>
          <span>© {new Date().getFullYear()} {text.siteName} · {text.footer}</span>
        </footer>
      </div>
  )
}

type BlogPost = (typeof posts)[number]

function getPostTitle(post: BlogPost, text: LocalizedText) {
  if (post.slug === 'dishwashing-detergent-necessary') return text.dishwashingTitle
  if (post.slug === 'git-worktree-background') return text.worktreeTitle
  if (post.slug === 'preconnect-keep-alive-cors') return text.preconnectTitle
  if (post.slug === 'shift-left-testing-frontend') return text.shiftLeftTitle
  return text.title
}

function getPostSummary(post: BlogPost, text: LocalizedText) {
  if (post.slug === 'dishwashing-detergent-necessary') return text.dishwashingSummary
  if (post.slug === 'git-worktree-background') return text.worktreeSummary
  if (post.slug === 'preconnect-keep-alive-cors') return text.preconnectSummary
  if (post.slug === 'shift-left-testing-frontend') return text.shiftLeftSummary
  return text.summary
}

function getPostDate(post: BlogPost, text: LocalizedText) {
  if (post.slug === 'dishwashing-detergent-necessary') return text.dishwashingDate
  if (post.slug === 'git-worktree-background') return text.worktreeDate
  if (post.slug === 'preconnect-keep-alive-cors') return text.preconnectDate
  if (post.slug === 'shift-left-testing-frontend') return text.shiftLeftDate
  return text.date
}

function getPostCategory(post: BlogPost, text: LocalizedText) {
  if (post.slug === 'dishwashing-detergent-necessary') return text.dishwashingCategory
  return text.category
}

function PostListPage({ language, text }: { language: Language; text: LocalizedText }) {
  return (
    <section className="homeListing" aria-label={text.navPosts}>
      <h1 className="title">{text.navPosts}</h1>
      <div className="homeList">
        {[...posts].reverse().map((post) => (
          <NavLink key={post.slug} className="homePostCard" to={`/${language}/posts/${post.slug}`}>
            <span className="homePostCategory">{getPostCategory(post, text)}</span>
            <span className="homePostTitle">{getPostTitle(post, text)}</span>
            <span className="homePostSummary">{getPostSummary(post, text)}</span>
            <span className="homePostDate">{getPostDate(post, text)}</span>
          </NavLink>
        ))}
      </div>
    </section>
  )
}
function MigratedArticle({ isDark, text }: { isDark: boolean; text: LocalizedText }) {
  return (
    <div className="body">
      <p className="paragraph">{text.intro}</p>
      <h2 className="sectionTitle">{text.heading}</h2>
      <p className="paragraph">{text.shallow}</p>
      <CodeBlock isDark={isDark} language="typescript" copyLabel={text.copy} copiedLabel={text.copied} code={`const original = [{ channel: { name: 'news' } }]
const shallowCopy = [...original]

shallowCopy[0].channel.name = 'updated'
// Mutates the nested object shared with the original.`} />
      <h2 className="sectionTitle">{text.jsonHeading}</h2>
      <p className="paragraph">{text.jsonIntro}</p>
      <CodeBlock isDark={isDark} language="typescript" copyLabel={text.copy} copiedLabel={text.copied} code="const deepCopy = JSON.parse(JSON.stringify(original))" />
      <blockquote className="quote">
        {text.warning}
      </blockquote>
      <p className="paragraph">{text.limits} <code>structuredClone()</code>{text.limitsEnd}</p>
      <p className="paragraph">{text.conclusion}</p>
    </div>
  )
}

function CodeBlock({
  isDark,
  language,
  code,
  copyLabel = '복사',
  copiedLabel = '복사됨',
}: {
  isDark: boolean
  language: string
  code: string
  copyLabel?: string
  copiedLabel?: string
}) {
  const [copied, setCopied] = useState(false)

  const copyCode = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="codeBlock">
      <div className="codeHeader">
        <span className="codeLabel">{language}</span>
        <button className="codeCopy" type="button" onClick={copyCode}>
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>
      <Highlight theme={isDark ? themes.dracula : themes.github} code={code} language={language}>
        {({ style, tokens, getLineProps, getTokenProps }) => (
          <pre className="codeBody" style={{ ...style, backgroundColor: 'transparent' }}>
            {tokens.map((line, lineIndex) => {
              const lineProps = getLineProps({ line })
              return (
                <div
                  key={lineIndex}
                  {...lineProps}
                  className={`codeLine ${lineProps.className ?? ''}`}
                >
                  <span className="codeNumber">{lineIndex + 1}</span>
                  <span className="codeContent">
                    {line.map((token, tokenIndex) => (
                      <span key={tokenIndex} {...getTokenProps({ token })} />
                    ))}
                  </span>
                </div>
              )
            })}
          </pre>
        )}
      </Highlight>
    </div>
  )
}

function PostRoute({ isDark, language, text }: { isDark: boolean; language: Language; text: LocalizedText }) {
  const { slug } = useParams()
  const post = posts.find((item) => item.slug === slug)
  return <PostPage post={post ?? posts[0]} isDark={isDark} language={language} text={text} />
}

function LanguageHome({ language, text }: { language: Language; text: LocalizedText }) {
  return <PostListPage language={language} text={text} />
}

function LocalizedArticleBody({ markdown, isDark, text }: { markdown: string; isDark: boolean; text: LocalizedText }) {
  const renderInline = (value: string) => value.split(/(<code>[\s\S]*?<\/code>)/g).map((part, index) => {
    if (part.startsWith('<code>')) return <code key={index}>{part.slice(6, -7)}</code>
    return part
  })

  return (
    <div className="body">
      {markdown.trim().split(/\n\s*\n/).map((block, index) => {
        const lines = block.split('\n')
        const firstLine = lines[0]
        if (firstLine.startsWith('## ')) return <h2 className="sectionTitle" key={index}>{firstLine.slice(3)}</h2>
        if (firstLine.startsWith('~~~')) {
          const codeLanguage = firstLine.slice(3).trim() || 'text'
          return <CodeBlock key={index} isDark={isDark} language={codeLanguage} code={lines.slice(1, -1).join('\n')} copyLabel={text.copy} copiedLabel={text.copied} />
        }
        if (lines.every((line) => /^\d+\. /.test(line))) {
          return <ol key={index}>{lines.map((line) => <li key={line}>{renderInline(line.replace(/^\d+\. /, ''))}</li>)}</ol>
        }
        if (lines.every((line) => /^- /.test(line))) {
          return <ul key={index}>{lines.map((line) => <li key={line}>{renderInline(line.replace(/^- /, ''))}</li>)}</ul>
        }
        if (firstLine.startsWith('> ')) return <blockquote className="quote" key={index}>{renderInline(block.replace(/^> /, ''))}</blockquote>
        return <p className="paragraph" key={index}>{renderInline(lines.join(' '))}</p>
      })}
    </div>
  )
}

function WorktreeArticle({ isDark, language, text }: { isDark: boolean; language: Language; text: LocalizedText }) {
  if (language !== 'ko') {
    return <LocalizedArticleBody markdown={articleTranslations[language]['git-worktree-background']} isDark={isDark} text={text} />
  }
  return (
    <div className="body">
      <p className="paragraph">브랜치를 바꿀 때마다 진행 중인 작업을 정리하느라 번거로웠던 적 있나요? 기능을 개발하다가 급한 버그 수정 요청을 받으면, 작업을 커밋하거나 임시 저장(stash)한 뒤 브랜치를 전환하고, 수정이 끝나면 다시 원래 작업으로 돌아오곤 합니다.</p>
      <p className="paragraph">Git의 <strong>worktree</strong>는 이런 불편을 줄여주는 기능입니다. 하나의 저장소에서 여러 작업 디렉터리를 만들어 각각 다른 브랜치를 동시에 작업할 수 있습니다.</p>

      <h2 className="sectionTitle">브랜치 전환의 번거로움</h2>
      <p className="paragraph">일반적으로 Git 저장소에는 작업 디렉터리가 하나 있습니다. <code>git switch</code>로 브랜치를 바꾸면 그 디렉터리의 파일이 새 브랜치 상태에 맞게 바뀝니다.</p>
      <CodeBlock code="git switch main" language="bash" isDark={isDark} copyLabel={text.copy} copiedLabel={text.copied} />
      <p className="paragraph">작업 중인 변경 사항이 있으면 브랜치 전환이 막히거나, 변경 사항을 임시 저장해 두고 나중에 다시 복원해야 할 수 있습니다. 특히 아직 커밋하기 애매한 작업을 하던 중 다른 일을 처리해야 한다면 번거롭습니다.</p>
      <p className="paragraph">예를 들어 기능 개발 중에 긴급한 버그 수정이 들어온 상황을 생각해 봅시다.</p>
      <ol><li>기능 작업을 커밋하거나 stash에 저장합니다.</li><li><code>main</code> 브랜치로 전환합니다.</li><li>버그를 수정하고 커밋합니다.</li><li>기능 브랜치로 돌아와 작업을 이어갑니다.</li></ol>
      <p className="paragraph">이 과정은 익숙해지면 어렵지 않지만, 작업이 자주 끊기면 반복이 귀찮고 실수할 여지도 있습니다.</p>

      <h2 className="sectionTitle">Worktree를 사용하면</h2>
      <p className="paragraph">worktree는 하나의 저장소에 여러 작업 디렉터리를 연결합니다. 각 디렉터리에서는 서로 다른 브랜치를 체크아웃할 수 있습니다.</p>
      <pre className="codeBlock" style={{ padding: '16px', whiteSpace: 'pre', overflowX: 'auto' }}>{'blog/             → main 브랜치\nblog-feature/     → feature 브랜치\nblog-hotfix/      → hotfix 브랜치'}</pre>
      <p className="paragraph">기능 작업을 하던 디렉터리는 그대로 두고, 다른 디렉터리에서 버그를 수정하면 됩니다. 디렉터리 사이를 오갈 때 브랜치를 전환하거나 작업을 stash에 넣을 필요가 없습니다.</p>

      <h2 className="sectionTitle">Worktree 만들기</h2>
      <p className="paragraph">새 브랜치와 worktree를 한 번에 만들려면 다음처럼 실행합니다.</p>
      <CodeBlock code="git worktree add -b feature/search ../blog-search main" language="bash" isDark={isDark} copyLabel={text.copy} copiedLabel={text.copied} />
      <p className="paragraph">이 명령은 <code>main</code>을 기준으로 <code>feature/search</code> 브랜치를 만들고, <code>../blog-search</code> 디렉터리를 새 worktree로 연결합니다.</p>
      <p className="paragraph">이미 존재하는 브랜치에 worktree를 연결할 수도 있습니다.</p>
      <CodeBlock code="git worktree add ../blog-hotfix hotfix" language="bash" isDark={isDark} copyLabel={text.copy} copiedLabel={text.copied} />
      <p className="paragraph">연결된 worktree를 확인하려면 다음 명령을 사용합니다.</p>
      <CodeBlock code="git worktree list" language="bash" isDark={isDark} copyLabel={text.copy} copiedLabel={text.copied} />

      <h2 className="sectionTitle">저장소를 복제하는 것과 무엇이 다를까?</h2>
      <p className="paragraph"><code>git clone</code>은 별도의 저장소 복사본을 만듭니다. 반면 worktree는 하나의 저장소가 여러 작업 디렉터리를 관리하도록 합니다.</p>
      <p className="paragraph">각 worktree는 파일과 스테이징 영역을 따로 갖지만, 커밋 기록과 같은 저장소 데이터는 공유합니다. 그래서 저장소 전체를 여러 번 복제하지 않고도 브랜치별 작업 공간을 만들 수 있습니다.</p>

      <h2 className="sectionTitle">충돌은 생길까?</h2>
      <p className="paragraph">worktree를 사용한다고 병합 충돌이 없어지는 것은 아닙니다. 서로 다른 worktree에서 같은 파일을 수정한 뒤 브랜치를 합치면, Git이 변경 사항을 자동으로 결합하지 못해 충돌이 날 수 있습니다. 이 점은 일반적인 브랜치 작업과 같습니다.</p>
      <p className="paragraph">worktree는 작업 디렉터리를 분리해 주지만, 브랜치 변경 사항을 합치는 규칙까지 바꾸지는 않습니다.</p>

      <h2 className="sectionTitle">알아둘 점</h2>
      <p className="paragraph">같은 브랜치를 여러 worktree에서 동시에 체크아웃할 수는 없습니다. 브랜치마다 작업 디렉터리 하나를 연결해 사용한다고 생각하면 이해하기 쉽습니다.</p>
      <p className="paragraph">worktree를 다 쓴 뒤에는 다음 명령으로 제거할 수 있습니다.</p>
      <CodeBlock code="git worktree remove ../blog-search" language="bash" isDark={isDark} copyLabel={text.copy} copiedLabel={text.copied} />
      <p className="paragraph">제거하기 전에 해당 디렉터리의 변경 사항을 확인하세요. 변경 사항이 남아 있으면 Git이 제거를 거부할 수 있습니다.</p>

      <h2 className="sectionTitle">마무리</h2>
      <p className="paragraph">Git worktree는 브랜치 전환 과정에서 작업을 정리하고 다시 복원하는 수고를 줄여줍니다. 기능 개발과 긴급 수정처럼 서로 다른 작업을 동시에 진행해야 할 때 특히 유용합니다.</p>
      <p className="paragraph">먼저 <code>git worktree add</code>, <code>git worktree list</code>, <code>git worktree remove</code> 세 명령부터 익혀 보세요. 하나의 저장소에서 여러 브랜치를 각자의 작업 공간으로 다룰 수 있게 됩니다.</p>
      <div className="tags"><span className="tagBadge">Git</span><span className="tagBadge">Worktree</span><span className="tagBadge">개발</span></div>
    </div>
  )
}

function PreconnectArticle({ isDark, language, text }: { isDark: boolean; language: Language; text: LocalizedText }) {
  if (language !== 'ko') {
    return <LocalizedArticleBody markdown={articleTranslations[language]['preconnect-keep-alive-cors']} isDark={isDark} text={text} />
  }
  return (
    <div className="body">
      <p className="paragraph">페이지가 처음 열릴 때 브라우저는 HTML을 읽고 필요한 파일을 요청합니다. 파일이 다른 서버에 있다면 DNS 조회, 연결 설정, HTTPS 보안 협상에 시간이 들 수 있습니다. <code>&lt;link rel="preconnect"&gt;</code>는 브라우저에 “이 출처의 리소스를 곧 쓸 것 같다”고 알려 연결 준비를 앞당기는 힌트입니다.</p>

      <h2 className="sectionTitle">preconnect는 파일을 미리 받는 기능이 아니다</h2>
      <p className="paragraph"><code>preconnect</code>는 폰트나 이미지 파일을 다운로드하지 않습니다. 브라우저가 해당 출처에 연결을 준비하고, 나중의 실제 요청에 쓸 수 있도록 연결 풀에 둘 수 있게 합니다.</p>
      <CodeBlock isDark={isDark} language="html" copyLabel={text.copy} copiedLabel={text.copied} code={'<link rel="preconnect" href="https://cdn.example.com">'} />
      <p className="paragraph">HTTPS라면 브라우저는 가능할 때 DNS 조회와 TCP·TLS 협상까지 미리 할 수 있습니다. 다만 이것은 힌트라서 브라우저는 자원 상황에 따라 일부 단계만 하거나 생략할 수 있습니다.</p>

      <h2 className="sectionTitle">CORS는 다른 출처의 사용 허가를 확인하는 규칙</h2>
      <p className="paragraph">출처(origin)는 프로토콜, 호스트, 포트의 조합입니다. 예를 들어 <code>https://blog.example</code>에서 <code>https://cdn.example.com</code>의 파일을 가져오면 출처 간 요청입니다. 브라우저는 리소스 종류에 따라 서버 응답의 CORS 헤더를 확인해 페이지가 그 응답을 사용할 수 있는지 판단합니다.</p>
      <p className="paragraph">웹폰트는 다른 출처에서 가져올 때 익명 CORS 요청으로 처리됩니다. 서버는 보통 응답에 <code>Access-Control-Allow-Origin</code>을 보내 허용할 출처를 표시해야 합니다. 허용되지 않으면 브라우저는 폰트를 사용할 수 없게 합니다.</p>
      <CodeBlock isDark={isDark} language="html" copyLabel={text.copy} copiedLabel={text.copied} code={'<link rel="preconnect" href="https://fonts.example.com" crossorigin>'} />
      <p className="paragraph"><code>crossorigin</code>을 값 없이 쓰면 <code>anonymous</code>와 같습니다. 이 속성은 폰트를 미리 다운로드하라는 뜻이 아니라, 미리 준비하는 연결의 자격 증명 모드를 실제 폰트 요청과 맞춥니다. 모드가 다르면 준비한 연결을 재사용하지 못하고 별도 연결이 필요할 수 있습니다.</p>

      <h2 className="sectionTitle">HTTP/1.1의 지속 연결과 keep-alive</h2>
      <p className="paragraph">HTTP/1.1에서는 요청 하나마다 연결을 닫는 방식이 기본이 아닙니다. 연결을 유지한 채 여러 요청에 재사용할 수 있고, 서버가 <code>Connection: close</code>를 보내면 닫습니다. 그러므로 보통 HTTP/1.1에서 지속 연결을 켜려고 별도의 <code>Keep-Alive</code> 헤더를 추가할 필요는 없습니다.</p>
      <p className="paragraph"><code>Keep-Alive</code> 헤더는 과거 HTTP/1.0 호환이나 연결 유지 시간·요청 수를 제안하는 용도로 쓰였습니다. 예를 들어 <code>Keep-Alive: timeout=5, max=100</code>은 서버의 제안이지 브라우저가 반드시 지키는 약속은 아닙니다. 서버 설정은 연결 재사용 기회에 영향을 주지만 연결 수명 전체를 혼자 결정하지 않습니다.</p>
      <p className="paragraph">HTTP/2와 HTTP/3도 연결을 재사용하지만, 여러 요청을 한 연결에서 다루는 방식이 HTTP/1.1과 다릅니다. HTTP/1.1의 <code>Keep-Alive</code> 헤더를 이 프로토콜들의 동작 기준으로 생각하면 안 됩니다.</p>

      <h2 className="sectionTitle">연결은 누가, 언제 닫을까?</h2>
      <p className="paragraph">브라우저, 서버, 프록시·로드밸런서 같은 중간 장비 중 어느 쪽이든 연결을 닫을 수 있습니다. 유휴 시간 제한, 자원 부족, 네트워크 변경, 서버의 종료 신호 등이 이유가 될 수 있습니다. 한쪽이 연결을 닫으면 다른 쪽이 열어 둔 연결처럼 취급할 수 없고, 다음 요청 때 브라우저가 새 연결을 만듭니다.</p>
      <pre className="codeBlock" style={{ padding: '16px', whiteSpace: 'pre-wrap', overflowX: 'auto' }}>{'preconnect 힌트\n  → 브라우저가 연결을 미리 준비할 수 있음\n  → 요청 시 연결이 살아 있고 요청 조건이 맞으면 재사용\n  → 닫혔거나 조건이 다르면 새 연결 생성'}</pre>
      <p className="paragraph">준비된 연결이 얼마나 오래 유지되는지, 한 출처에 몇 개가 열리는지는 고정값이 아닙니다. 브라우저는 네트워크, 기기 자원, 협상된 프로토콜과 연결 풀 상태를 고려합니다. <code>preconnect</code> 한 줄이 연결 하나를 반드시 열거나 영구 보관하라는 뜻은 아닙니다.</p>

      <h2 className="sectionTitle">언제 사용하는 게 좋을까?</h2>
      <p className="paragraph">첫 화면에 중요하고 곧 요청할 외부 출처에만 사용하세요. 외부 폰트가 핵심이라면 폰트 파일이 실제로 제공되는 출처를 확인해 그 출처에 힌트를 둡니다. Google Fonts처럼 CSS 서버와 폰트 파일 서버가 분리되어 있으면 두 출처 중 필요한 곳을 확인해야 합니다.</p>
      <CodeBlock isDark={isDark} language="html" copyLabel={text.copy} copiedLabel={text.copied} code={'<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'} />
      <p className="paragraph">미리 연결할 출처가 너무 많으면 쓰이지 않을 연결 준비에 자원을 쓰게 됩니다. 중요도가 낮은 출처는 DNS만 미리 확인하는 <code>dns-prefetch</code>를 고려하고, 실제 성능 변화는 브라우저 개발자 도구의 네트워크 패널에서 확인하세요.</p>

      <h2 className="sectionTitle">정리</h2>
      <ol><li><code>preconnect</code>는 서버 연결 준비를 앞당기는 힌트이며 파일 다운로드가 아닙니다.</li><li>CORS는 브라우저가 출처 간 응답을 사용할 수 있는지 확인하는 규칙입니다. 웹폰트는 익명 CORS 요청을 사용합니다.</li><li>HTTP/1.1은 지속 연결이 기본이며, <code>Keep-Alive</code>는 지속 연결을 켜는 필수 스위치가 아닙니다.</li><li>브라우저·서버·중간 장비 중 누구든 연결을 닫을 수 있습니다. 살아 있고 요청 조건이 맞으면 재사용하고, 아니면 새 연결을 엽니다.</li></ol>
      <div className="tags"><span className="tagBadge">HTML</span><span className="tagBadge">성능 최적화</span><span className="tagBadge">HTTP</span></div>
    </div>
  )
}

function ShiftLeftArticle({ isDark, language, text }: { isDark: boolean; language: Language; text: LocalizedText }) {
  const korean = String.raw`
테스트는 보통 기능을 다 만든 뒤에 시작하는 일로 여겨집니다. 하지만 문제가 늦게 발견될수록 원인을 찾고 고치는 데 더 많은 시간과 비용이 듭니다. **Shift Left**는 테스트와 품질 확인을 개발 과정의 앞 단계로 옮겨, 문제를 더 일찍 발견하는 접근 방식입니다.

프런트엔드 개발자는 이를 어떻게 실천할 수 있을까요? 핵심은 요구사항을 구체화하고, 개발 중에 다양한 상태를 확인하며, 중요한 사용자 흐름을 반복해서 검증하는 것입니다.

## 1. 요구사항을 테스트할 수 있는 조건으로 구체화하기
“로그인 실패 시 오류를 보여준다”는 요구사항만으로는 화면 동작을 충분히 알기 어렵습니다. 어떤 경우에 어떤 오류를 보여주는지, 사용자가 입력한 값은 유지되는지 등을 정해야 합니다.

예를 들어 다음처럼 구체화할 수 있습니다.

- 잘못된 비밀번호를 입력하면 비밀번호 입력칸 아래에 오류 문구를 표시한다.
- 오류가 발생해도 이메일 입력값은 유지한다.
- 필수 입력값이 비어 있으면 제출 버튼을 비활성화한다.

조건이 구체적이면 개발자와 디자이너, 기획자, 테스터가 같은 기대 결과를 공유할 수 있습니다. 구현을 시작하기 전에 요구사항을 함께 확인하는 것 자체가 초기 테스트의 한 형태입니다.

## 2. 화면의 여러 상태를 먼저 살펴보기
프런트엔드 화면은 정상 데이터가 있을 때만 동작하지 않습니다. 실제 사용자는 로딩 중일 수도 있고, 검색 결과가 없거나, API 요청이 실패한 화면을 볼 수도 있습니다.

기능을 구현하기 전에 필요한 상태를 정리해 보세요.

- 정상 상태
- 로딩 상태
- 빈 상태
- 오류 상태
- 권한이 없는 상태

예를 들어 검색 페이지라면 검색어가 비어 있을 때, 결과가 없을 때, 요청 중일 때, 서버 오류가 발생했을 때의 화면을 각각 정의합니다. API가 아직 준비되지 않았다면 목(mock) 데이터로 상태별 화면을 먼저 만들어 확인할 수도 있습니다.

## 3. 자주 바뀌는 동작은 작은 테스트로 확인하기
모든 동작을 브라우저에서 처음부터 끝까지 확인하는 것보다, 작은 단위로 나누어 검증하면 피드백을 빠르게 받을 수 있습니다.

폼 검증 함수에는 입력값에 따른 결과를 테스트할 수 있습니다. UI 컴포넌트에는 오류 메시지가 표시되는지, 버튼이 조건에 따라 활성화되는지 확인하는 테스트를 붙일 수 있습니다.

예를 들어 다음과 같은 내용을 검증할 수 있습니다.

- 이메일 형식이 올바르지 않으면 안내 문구를 표시한다.
- 필수 입력값이 비어 있으면 제출 버튼을 비활성화한다.
- API 요청 중에는 중복 제출을 막는다.

단위 테스트나 컴포넌트 테스트 도구는 팀에서 이미 사용하는 기술과 설정을 우선 활용하는 편이 좋습니다.

## 4. 접근성과 반응형 동작도 개발 중 확인하기
접근성은 기능이 완성된 뒤 한꺼번에 점검하기보다, 컴포넌트를 만들 때 함께 고려하는 것이 좋습니다. 입력 요소에 적절한 라벨이 연결되어 있는지, 키보드만으로 버튼과 메뉴를 사용할 수 있는지 등을 확인하세요.

화면 크기에 따라 레이아웃이 달라지는 기능이라면 데스크톱뿐 아니라 모바일 화면에서도 일찍 확인해야 합니다. 이렇게 하면 출시 직전에 발견되는 레이아웃 문제를 줄일 수 있습니다.

## 5. PR과 CI에서 반복 검사를 자동화하기
개발자가 매번 수동으로 확인해야 하는 항목은 놓치기 쉽습니다. 린트, 타입 검사, 단위 테스트와 컴포넌트 테스트를 PR마다 자동 실행하도록 설정하면 기본적인 회귀 문제를 더 빨리 발견할 수 있습니다.

검사가 빠르고 실패 원인을 알아보기 쉬울수록 개발 흐름에 자연스럽게 자리 잡습니다. 이를 위해 변경 범위를 작게 유지하고, 실패한 검사와 관련된 코드가 어디인지 쉽게 확인할 수 있도록 구성하는 것도 도움이 됩니다.

## 6. 중요한 사용자 흐름은 E2E 테스트로 확인하기
단위 테스트가 각각의 함수나 컴포넌트를 확인한다면, E2E 테스트는 사용자의 실제 흐름을 따라갑니다. 로그인부터 주요 페이지 진입까지, 또는 상품 검색부터 구매까지 여러 화면과 기능이 연결된 경로를 검증할 수 있습니다.

다만 모든 세부 동작을 E2E 테스트로 만들 필요는 없습니다. 유지 비용이 높아질 수 있으므로 로그인, 결제, 검색처럼 사용자 영향이 큰 핵심 흐름부터 자동화하는 것이 좋습니다.

## 작은 기능 하나부터 시작하기
Shift Left를 도입한다고 해서 처음부터 많은 테스트를 작성해야 하는 것은 아닙니다. 먼저 자주 변경되거나 사용자에게 큰 영향을 주는 기능 하나를 선택해 보세요. 요구사항을 구체화하고, 화면 상태를 정리한 뒤, 적절한 테스트를 PR 검사에 연결하면 됩니다.

테스트의 목적은 테스트 개수를 늘리는 것이 아닙니다. **문제를 더 일찍 발견하고, 팀이 기대하는 동작을 지속해서 확인하는 것**입니다. 프런트엔드 개발 과정에 이런 확인을 조금씩 앞당기면 출시 직전의 불확실성을 줄이고 더 안정적으로 기능을 제공할 수 있습니다.
`
  const english = String.raw`
Testing is often seen as something that begins after a feature is finished. But the later a problem is found, the more time and effort it takes to identify and fix its cause. **Shift Left** is an approach that moves testing and quality checks earlier in the development process so problems can be found sooner.

How can frontend developers put this into practice? The key is to make requirements specific, check different interface states during development, and repeatedly verify important user journeys.

## 1. Turn requirements into testable conditions
The requirement “show an error when login fails” does not describe enough about how the interface should behave. Specify which error should appear in each situation and whether the values entered by the user should be preserved.

For example, make the requirement more specific:

- If the user enters an incorrect password, show an error message below the password field.
- Keep the email address entered by the user when an error occurs.
- Disable the submit button when a required field is empty.

Specific conditions help developers, designers, product managers, and testers share the same expectations. Reviewing requirements together before implementation begins is itself an early form of testing.

## 2. Review the different states of the interface first
Frontend interfaces do not only handle successful data. A user may see a loading screen, no search results, or a screen where an API request has failed.

List the states you need to support before implementing a feature:

- Normal state
- Loading state
- Empty state
- Error state
- Unauthorized state

For a search page, for example, define what the interface shows when the search query is empty, when there are no results, while a request is in progress, and when a server error occurs. If the API is not ready yet, you can use mock data to build and review each state first.

## 3. Check frequently changing behavior with small tests
Breaking checks into small units can provide faster feedback than verifying every behavior from beginning to end in a browser.

You can test a form validation function against different inputs. For UI components, add tests to check whether an error message appears and whether a button is enabled or disabled under the right conditions.

For example, verify that:

- An instruction appears when an email address is invalid.
- The submit button is disabled when a required field is empty.
- Duplicate submissions are prevented while an API request is in progress.

Prefer unit and component testing tools that your team already uses and has configured.

## 4. Check accessibility and responsive behavior
Consider accessibility as you build components instead of checking everything only after a feature is complete. Verify that form controls have appropriate labels and that buttons and menus can be used with a keyboard alone.

If a feature's layout changes with screen size, check it early on mobile as well as desktop. This can reduce layout problems discovered just before release.

## 5. Automate recurring checks in PRs and CI
Checks that developers have to remember to run manually are easy to miss. Configure linting, type checks, and unit and component tests to run automatically for every PR so basic regressions can be found sooner.

Checks fit naturally into the development workflow when they run quickly and make failures easy to understand. Keeping changes small and making it clear which code is related to a failed check can help, too.

## 6. Verify important user journeys with end-to-end tests
Unit tests check individual functions or components, while end-to-end (E2E) tests follow a user's actual journey. They can verify a path that connects multiple screens and features, such as logging in and opening a key page, or searching for a product and making a purchase.

You do not need to turn every detail into an E2E test. Since these tests can be costly to maintain, start by automating critical journeys with a high impact on users, such as login, payment, and search.

## Start with one small feature
Adopting Shift Left does not mean you need to write a large number of tests from the start. Choose one feature that changes often or has a significant impact on users. Clarify its requirements, list its interface states, and connect appropriate tests to your PR checks.

The goal of testing is not to increase the number of tests. **It is to find problems earlier and continuously check that the behavior matches the team's expectations.** Moving these checks earlier in frontend development can reduce uncertainty just before release and help the team deliver features more reliably.
`
  return <LocalizedArticleBody markdown={language === 'ko' ? korean : english} isDark={isDark} text={text} />
}

function DishwashingArticle({ language }: { language: Language }) {
  const korean = (
    <>
      <p className="paragraph">매일 반복하는 설거지. 우리는 보통 식기를 씻을 때 주방세제를 당연하게 사용합니다.</p>
      <p className="paragraph">그런데 문득 이런 의문이 생깁니다.</p>
      <p className="paragraph"><strong>설거지할 때 세제를 꼭 사용해야 할까? 물로만 깨끗하게 씻으면 안 될까?</strong></p>
      <p className="paragraph">특히 세제가 식기에 남아 우리 몸에 들어갈 가능성을 생각하면 세제 사용이 꺼려지기도 합니다.</p>
      <p className="paragraph">오늘은 주방세제가 필요한 이유와 물로만 씻어도 되는 경우, 올바른 설거지 방법까지 알아보겠습니다.</p>
      <h2 className="sectionTitle">1. 주방세제를 사용하는 이유</h2>
      <p className="paragraph">주방세제의 핵심 성분은 계면활성제입니다.</p>
      <p className="paragraph">계면활성제는 물과 기름이 잘 섞이도록 도와주는 물질입니다.</p>
      <p className="paragraph">물만으로는 기름기가 잘 제거되지 않지만, 계면활성제를 사용하면 기름때를 작은 입자로 분산시켜 물과 함께 씻어낼 수 있습니다.</p>
      <p className="paragraph">주방세제가 필요한 대표적인 이유는 다음과 같습니다.</p>
      <ul><li><strong>기름기 제거:</strong> 고기, 생선, 식용유 등의 기름때를 효과적으로 제거합니다.</li><li><strong>음식물 오염 제거:</strong> 음식물 찌꺼기와 단백질, 지방 등의 오염물을 씻어내는 데 도움을 줍니다.</li><li><strong>위생 관리:</strong> 음식물 잔여물을 제거해 미생물이 증식하기 좋은 환경을 줄여줍니다.</li></ul>
      <p className="paragraph">다만 주방세제 자체가 살균제인 것은 아닙니다. 세척과 살균은 서로 다른 과정입니다.</p>
      <h2 className="sectionTitle">2. 물로만 씻어도 괜찮은 경우는?</h2>
      <p className="paragraph">모든 식기에 반드시 세제를 사용해야 하는 것은 아닙니다.</p>
      <p className="paragraph">식기에 무엇이 담겼는지에 따라 달라집니다.</p>
      <table><thead><tr><th scope="col">식기 상태</th><th scope="col">세제 사용</th></tr></thead><tbody><tr><td>물만 마신 컵</td><td>생략 가능</td></tr><tr><td>물만 담았던 물병</td><td>생략 가능</td></tr><tr><td>기름기가 없는 식기</td><td>오염 정도에 따라 생략 가능</td></tr><tr><td>밥을 먹었던 그릇</td><td>사용 권장</td></tr><tr><td>고기나 생선을 담았던 접시</td><td>사용 권장</td></tr><tr><td>계란이나 유제품이 묻은 식기</td><td>사용 권장</td></tr></tbody></table>
      <p className="paragraph">물만 마셨던 컵처럼 오염이 거의 없는 식기는 물로 충분히 헹구는 것만으로도 괜찮습니다.</p>
      <p className="paragraph">하지만 음식물이 닿았거나 기름기가 남아 있는 식기는 주방세제를 사용하는 것이 좋습니다.</p>
      <h2 className="sectionTitle">3. 주방세제가 몸에 해롭지는 않을까?</h2>
      <p className="paragraph">주방세제를 사용할 때 가장 걱정되는 부분은 세제 잔류입니다.</p>
      <p className="paragraph">세제를 사용한 식기를 충분히 헹구지 않으면 세제 성분이 남을 가능성이 있습니다.</p>
      <p className="paragraph">그렇다고 주방세제를 사용하는 것 자체가 건강에 해로운 것은 아닙니다.</p>
      <p className="paragraph">중요한 것은 적정량을 사용하고 충분히 헹구는 것입니다.</p>
      <p className="paragraph">올바른 사용 방법은 다음과 같습니다.</p>
      <ol><li>음식물 찌꺼기를 먼저 제거합니다.</li><li>적당량의 주방세제를 사용합니다.</li><li>수세미로 식기 전체를 꼼꼼하게 닦습니다.</li><li>흐르는 물로 충분히 헹굽니다.</li><li>물기가 남지 않도록 건조합니다.</li></ol>
      <p className="paragraph">세제를 많이 사용한다고 세척력이 무조건 좋아지는 것은 아닙니다.</p>
      <h2 className="sectionTitle">4. 아기 식기도 세제를 사용해야 할까?</h2>
      <p className="paragraph">이유식을 먹는 아기들의 식기는 더욱 신경 쓰이기 마련입니다.</p>
      <p className="paragraph">아기 식기 역시 식품용으로 적합한 일반 주방세제를 사용할 수 있습니다.</p>
      <p className="paragraph">특히 이유식에는 고기, 생선, 계란, 채소 등 다양한 재료가 들어가기 때문에 음식물 잔여물과 기름기를 꼼꼼하게 제거하는 것이 중요합니다.</p>
      <p className="paragraph">아기 식기를 세척할 때는 다음 사항을 지키는 것이 좋습니다.</p>
      <ul><li>식품용 주방세제를 적정량 사용하기</li><li>식기와 빨대, 뚜껑 등 작은 부품까지 꼼꼼하게 세척하기</li><li>흐르는 물로 충분히 헹구기</li><li>완전히 건조한 후 보관하기</li></ul>
      <p className="paragraph">아기 식기라고 해서 무조건 세제를 피할 필요는 없습니다. 오히려 올바른 세척과 건조가 중요합니다.</p>
      <h2 className="sectionTitle">5. 결론: 설거지할 때 세제는 언제 사용해야 할까?</h2>
      <p className="paragraph">설거지할 때 모든 식기에 세제를 사용할 필요는 없습니다.</p>
      <p className="paragraph">물만 마셨던 컵처럼 오염이 거의 없는 식기는 물로 헹궈도 괜찮습니다.</p>
      <p className="paragraph">하지만 음식물이 묻었거나 기름기가 있는 식기는 주방세제를 사용하는 것이 좋습니다.</p>
      <p className="paragraph">결국 중요한 것은 세제를 무조건 많이 사용하거나 무조건 피하는 것이 아닙니다.</p>
      <p className="paragraph"><strong>오염 정도에 맞게 세제를 사용하고, 충분히 헹구는 것.</strong></p>
      <p className="paragraph">이것이 건강하고 위생적인 설거지 습관입니다.</p>
      <p className="paragraph">작은 생활 습관이지만 매일 반복하는 일이기에 올바른 방법을 알아두면 좋겠습니다.</p>
    </>
  )
  const english = (
    <>
      <p className="paragraph">Washing dishes is part of everyday life. Most of us automatically reach for dish soap when we clean our dishes.</p>
      <p className="paragraph">But every now and then, a question comes to mind:</p>
      <p className="paragraph"><strong>Do we really need to use soap when washing dishes? Can’t we just wash them thoroughly with water?</strong></p>
      <p className="paragraph">The thought that soap might remain on dishes and make its way into our bodies can make us hesitant to use it.</p>
      <p className="paragraph">Let’s look at why dish soap is useful, when water alone may be enough, and how to wash dishes properly.</p>
      <h2 className="sectionTitle">1. Why use dish soap?</h2>
      <p className="paragraph">The key ingredients in dish soap include surfactants.</p>
      <p className="paragraph">Surfactants help water and oil mix.</p>
      <p className="paragraph">Water alone does not remove grease easily. Surfactants disperse grease into small droplets that can be rinsed away with water.</p>
      <p className="paragraph">Dish soap is useful for several reasons:</p>
      <ul><li><strong>Removing grease:</strong> It helps remove grease from meat, fish, cooking oil, and other sources.</li><li><strong>Removing food residue:</strong> It helps wash away food scraps and soils such as protein and fat.</li><li><strong>Maintaining hygiene:</strong> Removing food residue reduces the conditions that can encourage microorganisms to grow.</li></ul>
      <p className="paragraph">However, dish soap itself is not a disinfectant. Cleaning and disinfection are different processes.</p>
      <h2 className="sectionTitle">2. When is it okay to use water alone?</h2>
      <p className="paragraph">You do not necessarily need to use dish soap on every dish.</p>
      <p className="paragraph">It depends on what the dish held.</p>
      <table><thead><tr><th scope="col">Dish or item</th><th scope="col">Use dish soap?</th></tr></thead><tbody><tr><td>A cup used only for water</td><td>Usually not necessary</td></tr><tr><td>A bottle that held only water</td><td>Usually not necessary</td></tr><tr><td>A dish with no grease</td><td>May be skipped depending on how dirty it is</td></tr><tr><td>A bowl used for rice or a meal</td><td>Recommended</td></tr><tr><td>A plate that held meat or fish</td><td>Recommended</td></tr><tr><td>A dish with egg or dairy residue</td><td>Recommended</td></tr></tbody></table>
      <p className="paragraph">For items with almost no residue, such as a cup used only for water, a thorough rinse with water may be enough.</p>
      <p className="paragraph">For dishes that touched food or still have grease on them, it is better to use dish soap.</p>
      <h2 className="sectionTitle">3. Is dish soap harmful to your health?</h2>
      <p className="paragraph">One common concern when using dish soap is residue.</p>
      <p className="paragraph">If dishes are not rinsed thoroughly after washing, some detergent may remain on them.</p>
      <p className="paragraph">That does not mean that using dish soap is inherently harmful to your health.</p>
      <p className="paragraph">The important things are to use an appropriate amount and rinse thoroughly.</p>
      <p className="paragraph">Here is a good dishwashing routine:</p>
      <ol><li>Remove food scraps first.</li><li>Use an appropriate amount of dish soap.</li><li>Scrub the entire dish carefully with a sponge or dishcloth.</li><li>Rinse thoroughly under running water.</li><li>Let the dishes dry completely.</li></ol>
      <p className="paragraph">Using more soap does not necessarily make dishes cleaner.</p>
      <h2 className="sectionTitle">4. Should you use dish soap on baby dishes?</h2>
      <p className="paragraph">It is natural to take extra care with dishes used by babies who are eating solid foods.</p>
      <p className="paragraph">You can use regular dish soap that is suitable for cleaning food-contact items on baby dishes as well.</p>
      <p className="paragraph">Since baby food may contain a variety of ingredients, including meat, fish, eggs, and vegetables, it is important to remove food residue and grease carefully.</p>
      <p className="paragraph">When washing baby dishes, it is a good idea to:</p>
      <ul><li>Use an appropriate amount of dish soap suitable for food-contact items.</li><li>Carefully clean small parts, including dishes, straws, and lids.</li><li>Rinse thoroughly under running water.</li><li>Store the items only after they have dried completely.</li></ul>
      <p className="paragraph">There is no need to avoid dish soap altogether just because the dishes are for a baby. Proper cleaning and drying matter more.</p>
      <h2 className="sectionTitle">5. Conclusion: When should you use dish soap?</h2>
      <p className="paragraph">You do not need to use dish soap on every dish.</p>
      <p className="paragraph">For dishes with almost no residue, such as a cup used only for water, rinsing with water may be enough.</p>
      <p className="paragraph">But for dishes with food or grease on them, it is better to use dish soap.</p>
      <p className="paragraph">What matters is not using as much soap as possible or avoiding it completely.</p>
      <p className="paragraph"><strong>Use soap according to how dirty the dish is, and rinse it thoroughly.</strong></p>
      <p className="paragraph">That is a healthy and hygienic dishwashing habit.</p>
      <p className="paragraph">It may be a small routine, but it is repeated every day, so it is helpful to know how to do it properly.</p>
    </>
  )
  return <div className="body">{language === 'ko' ? korean : english}</div>
}

function PostPage({ post, isDark, language, text }: { post: BlogPost; isDark: boolean; language: Language; text: LocalizedText }) {
  return (
    <>
      <div className="content">
          <article className="article">
            <span className="category">{getPostCategory(post, text)}</span>
            <h1 className="title">{getPostTitle(post, text)}</h1>
            <div className="byline">
              <div className="avatar" aria-hidden="true">떨</div>
              <div className="bylineText">
                <span className="authorName">떨스데이</span>
                <span className="muted">{getPostDate(post, text)}</span>
              </div>
            </div>

            {post.slug === 'preconnect-keep-alive-cors' ? (
              <PreconnectArticle isDark={isDark} language={language} text={text} />
            ) : post.slug === 'git-worktree-background' ? (
              <WorktreeArticle isDark={isDark} language={language} text={text} />
            ) : post.slug === 'shift-left-testing-frontend' ? (
              <ShiftLeftArticle isDark={isDark} language={language} text={text} />
            ) : post.slug === 'dishwashing-detergent-necessary' ? (
              <DishwashingArticle language={language} />
            ) : post.slug === 'json-parse-stringify' ? (
              <MigratedArticle isDark={isDark} text={text} />
            ) : <div className="body">
              <p className="paragraph">
                책장을 넘기는 속도는 마음의 속도와 꼭 같지 않습니다. 눈은 다음 문장을 향해 가는데,
                생각은 방금 읽은 문장에 잠시 머물러 있곤 합니다. 예전에는 그 시간을 낭비라고 여겼습니다.
              </p>
              <p className="paragraph">
                밑줄을 긋고, 책을 덮고, 창밖을 바라보는 일. 읽기의 바깥에 있는 것처럼 보이는 순간들이
                오히려 문장을 내 것으로 만들어주기도 합니다.
              </p>

              <h2 className="sectionTitle">한 문장에 머무는 연습</h2>
              <p className="paragraph">
                요즘은 하루에 몇 쪽을 읽었는지 세지 않습니다. 대신 오늘 마음에 남은 한 문장이 있었는지
                돌아봅니다. 그 문장이 왜 남았는지 설명할 수 없어도 괜찮습니다. 설명보다 먼저 도착하는
                감각도 있으니까요.
              </p>
              <blockquote className="quote">
                “읽는다는 것은 잠시 다른 사람의 마음으로 살아보는 일이다.”
              </blockquote>
              <p className="paragraph">
                이 글은 샘플 콘텐츠입니다. 제목과 문단, 이미지 영역을 원하는 블로그 분위기에 맞게
                자유롭게 바꿔보세요. 아래 댓글은 GitHub Discussions의 Ideas 카테고리에 연결됩니다.
              </p>

              <div className="tags">
                <span className="tagBadge">독서</span>
                <span className="tagBadge">일상</span>
                <span className="tagBadge">기록</span>
              </div>
            </div>}
          </article>

          <div className="separator" />
          <section className="comments" aria-label="댓글">
            <h2 className="commentsTitle">{text.comments}</h2>
            <span className="commentsDescription">
              {text.commentsDescription}
            </span>
            <Giscus
              repo="insidedw/insidedw.github.io"
              repoId="R_kgDOWJB0JA"
              category="Ideas"
              categoryId="DIC_kwDOWJB0JM4DM2K5"
              mapping="url"
              strict="0"
              reactionsEnabled="1"
              emitMetadata="0"
              inputPosition="bottom"
              theme={isDark ? 'dark' : 'light'}
              lang={language}
              loading="lazy"
            />
          </section>
      </div>
    </>
  )
}

export default App
