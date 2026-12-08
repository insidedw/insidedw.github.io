import {
  Avatar,
  Badge,
  Button,
  FluentProvider,
  Text,
  Title1,
  Title2,
  makeStyles,
  webDarkTheme,
  webLightTheme,
} from '@fluentui/react-components'
import Giscus from '@giscus/react'
import { Highlight, themes } from 'prism-react-renderer'
import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router'
import { languageNames, loadMessages, normalizeLanguage, type Language, type LocalizedText } from './i18n'
import posts from './posts.json'

const useStyles = makeStyles({
  page: {
    minHeight: '100vh',
    backgroundColor: 'var(--color-background-secondary)',
    color: 'var(--color-text-primary)',
    fontFamily: 'Arial, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    minHeight: 'var(--height-header)',
    padding: '0 32px',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '7px',
    borderBottom: '1px solid var(--color-border-primary)',
    backgroundColor: 'var(--color-background-primary)',
    position: 'sticky',
    top: 0,
    zIndex: 2,
    '@media (max-width: 600px)': { padding: '0 18px', minHeight: 'var(--height-header)' },
  },
  brand: {
    fontSize: '20px',
    fontWeight: 700,
    letterSpacing: '-.5px',
    whiteSpace: 'nowrap',
    '@media (max-width: 600px)': { fontSize: '16px' },
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '22px',
    '@media (max-width: 600px)': { gap: '16px' },
  },
  navText: {
    color: 'var(--color-text-secondary)',
    fontSize: '14px',
  },
  layout: {
    display: 'flex',
    alignItems: 'stretch',
    flex: 1,
    '@media (max-width: 560px)': { flexDirection: 'column' },
  },
  sidebar: {
    width: '260px',
    flex: '0 0 260px',
    padding: '34px 18px',
    borderRight: '1px solid var(--color-border-secondary)',
    backgroundColor: 'var(--color-background-primary)',
    boxSizing: 'border-box',
    '@media (max-width: 760px)': {
      width: '220px',
      flexBasis: '220px',
      padding: '28px 12px',
    },
    '@media (max-width: 560px)': {
      width: '100%',
      flexBasis: '100%',
      padding: '18px 16px',
      borderRight: 0,
      borderBottom: '1px solid var(--color-border-secondary)',
    },
  },
  sidebarLabel: {
    display: 'block',
    padding: '0 12px',
    marginBottom: '14px',
    color: 'var(--color-text-tertiary)',
    fontFamily: 'Arial, sans-serif',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '1.2px',
  },
  postList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    '@media (max-width: 560px)': { flexDirection: 'row', overflowX: 'auto' },
  },
  postLink: {
    display: 'block',
    padding: '12px',
    borderRadius: '7px',
    color: 'var(--color-text-secondary)',
    textDecoration: 'none',
    ':hover': { backgroundColor: 'var(--color-background-secondary)' },
    '@media (max-width: 560px)': { minWidth: '190px', flex: '0 0 auto' },
  },
  postLinkActive: { backgroundColor: 'var(--color-background-selected)', color: 'var(--color-text-clickable)' },
  postLinkTitle: { display: 'block', fontSize: '14px', fontWeight: 600, lineHeight: 1.45 },
  postLinkMeta: {
    display: 'block',
    marginTop: '6px',
    color: 'var(--color-text-tertiary)',
    fontFamily: 'Arial, sans-serif',
    fontSize: '11px',
  },
  articlePane: { flex: 1, minWidth: 0 },
  content: { marginLeft: '1rem', marginRight: '1rem' },
  article: {
    paddingTop: '70px',
    paddingBottom: '70px',
  },
  category: {
    display: 'block',
    color: 'var(--color-primary)',
    fontFamily: 'Arial, sans-serif',
    fontSize: '12px',
    fontWeight: 700,
    letterSpacing: '1.5px',
  },
  eyebrow: {
    color: 'var(--color-primary)',
    fontFamily: 'Arial, sans-serif',
    fontSize: '12px',
    fontWeight: 700,
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  },
  title: {
    display: 'block',
    marginTop: '18px',
    color: 'var(--color-text-primary)',
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: 'clamp(30px, 5vw, 44px)',
    fontWeight: 500,
    lineHeight: 1.12,
    letterSpacing: '-2px',
  },
  dek: {
    display: 'block',
    marginTop: '20px',
    maxWidth: '620px',
    color: 'var(--color-text-secondary)',
    fontSize: '19px',
    lineHeight: 1.65,
  },
  byline: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginTop: '28px',
    fontFamily: 'Arial, sans-serif',
  },
  bylineText: { display: 'flex', flexDirection: 'column', gap: '3px' },
  muted: { color: 'var(--color-text-tertiary)', fontSize: '12px' },
  body: {
    marginTop: '50px',
    color: 'var(--color-text-secondary)',
    fontSize: '18px',
    lineHeight: 1.95,
  },
  paragraph: { margin: '0 0 25px' },
  sectionTitle: { display: 'block', margin: '42px 0 16px', color: 'var(--color-text-primary)', fontSize: '28px' },
  codeBlock: {
    overflow: 'hidden',
    margin: '22px 0 28px',
    border: '1px solid var(--color-border-primary)',
    borderRadius: '8px',
    backgroundColor: 'var(--color-background-primary)',
    fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
  },
  codeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: '38px',
    padding: '0 12px',
    borderBottom: '1px solid var(--color-border-primary)',
    color: 'var(--color-text-secondary)',
    fontFamily: 'Arial, sans-serif',
    fontSize: '12px',
  },
  codeBody: {
    margin: 0,
    padding: '12px 0',
    overflowX: 'auto',
    fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
    fontSize: '13px',
    lineHeight: 1.75,
  },
  codeLine: { display: 'table-row' },
  codeNumber: {
    display: 'table-cell',
    width: '1%',
    padding: '0 14px',
    color: 'var(--color-text-tertiary)',
    textAlign: 'right',
    userSelect: 'none',
  },
  codeContent: { display: 'table-cell', paddingRight: '18px', whiteSpace: 'pre' },
  codeCopy: { minWidth: 'auto', padding: '0 6px', height: '26px', fontSize: '12px' },
  codeLabel: { textTransform: 'uppercase', letterSpacing: '.5px' },
  quote: {
    margin: '34px 0',
    padding: '4px 0 4px 22px',
    borderLeft: '3px solid var(--color-primary)',
    color: 'var(--color-primary)',
    fontSize: '22px',
    lineHeight: 1.6,
  },
  tags: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '42px' },
  separator: { height: '1px', margin: '44px 0', backgroundColor: 'var(--color-border-primary)' },
  comments: { paddingBottom: '90px' },
  commentsTitle: { display: 'block', marginBottom: '8px', color: 'var(--color-text-primary)' },
  commentsDescription: { display: 'block', marginBottom: '24px', color: 'var(--color-text-secondary)', fontSize: '14px' },
  footer: {
    padding: '24px 20px',
    borderTop: '1px solid var(--color-border-secondary)',
    color: 'var(--color-text-tertiary)',
    textAlign: 'center',
    fontFamily: 'Arial, sans-serif',
    fontSize: '12px',
  },
  mobileListHint: {
    display: 'none',
    color: 'var(--color-text-tertiary)',
    fontFamily: 'Arial, sans-serif',
    fontSize: '11px',
    margin: '0 12px 10px',
    '@media (max-width: 560px)': { display: 'block' },
  },
  languageSelect: {
    maxWidth: '130px',
    padding: '6px 8px',
    border: '1px solid var(--color-border-primary)',
    borderRadius: '6px',
    backgroundColor: 'var(--color-background-primary)',
    color: 'var(--color-text-primary)',
    fontSize: '12px',
  },
})

function App() {
  const styles = useStyles()
  const location = useLocation()
  const navigate = useNavigate()
  const pathLanguage = location.pathname.split('/')[1]
  const language = normalizeLanguage(pathLanguage === 'posts' ? undefined : pathLanguage)
  const [isDark, setIsDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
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
    const updateTheme = (event: MediaQueryListEvent) => setIsDark(event.matches)
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
    colorScheme.addEventListener('change', updateTheme)
    return () => colorScheme.removeEventListener('change', updateTheme)
  }, [isDark])

  useEffect(() => {
    document.documentElement.lang = language === 'zh-cn' ? 'zh-CN' : language === 'zh-tw' ? 'zh-TW' : language
    if (localized?.language === language) {
      document.title = `${localized.text.title} | ${localized.text.siteName}`
    }
  }, [language, localized])

  const switchLanguage = (nextLanguage: Language) => {
    const slug = location.pathname.match(/\/posts\/([^/]+)/)?.[1] ?? posts[0].slug
    navigate(`/${nextLanguage}/posts/${slug}`)
  }
  if (!localized || localized.language !== language) {
    return <FluentProvider theme={isDark ? webDarkTheme : webLightTheme}><div aria-busy="true" style={{ minHeight: '100vh' }} /></FluentProvider>
  }
  const text = localized.text

  return (
    <FluentProvider theme={isDark ? webDarkTheme : webLightTheme}>
      <div className={styles.page} data-theme={isDark ? 'dark' : 'light'}>
        <header className={styles.header}>
          <NavLink to={`/${language}`} style={{ color: 'inherit', textDecoration: 'none' }}><Text className={styles.brand}>{text.siteName}</Text></NavLink>
          <nav className={styles.nav} aria-label={text.navPosts}>
            <NavLink to={`/${language}`} style={{ color: 'inherit', textDecoration: 'none' }}><Text className={styles.navText}>{text.navPosts}</Text></NavLink>
            <Text className={styles.navText}>{text.navAbout}</Text>
            <Button appearance="subtle" size="small">{text.subscribe}</Button>
            <select className={styles.languageSelect} value={language} aria-label="Language" onChange={(event) => switchLanguage(event.target.value as Language)}>
              {Object.entries(languageNames).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
            </select>
          </nav>
        </header>
        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <Text className={styles.sidebarLabel}>{text.archive} · 2025</Text>
            <Text className={styles.mobileListHint}>{text.mobileHint}</Text>
            <div className={styles.postList}>
              {posts.map((post) => (
                <NavLink
                  key={post.slug}
                  to={`/${language}/posts/${post.slug}`}
                  className={({ isActive }) => `${styles.postLink} ${isActive ? styles.postLinkActive : ''}`}
                >
                  <Text className={styles.postLinkTitle}>{post.slug === 'git-worktree-background' ? text.worktreeTitle : text.title}</Text>
                  <Text className={styles.postLinkMeta}>{text.category} · {post.slug === 'git-worktree-background' ? text.worktreeDate : text.date}</Text>
                </NavLink>
              ))}
            </div>
          </aside>
          <main className={styles.articlePane}>
            <Routes>
              <Route path="/" element={<PostPage styles={styles} post={posts[0]} isDark={isDark} language={language} text={text} />} />
              <Route path="/:lang" element={<LanguageHome styles={styles} isDark={isDark} language={language} text={text} />} />
              <Route path="/:lang/posts/:slug" element={<PostRoute styles={styles} isDark={isDark} language={language} text={text} />} />
              <Route path="/posts/:slug" element={<PostRoute styles={styles} isDark={isDark} language={language} text={text} />} />
              <Route path="*" element={<PostPage styles={styles} post={posts[0]} isDark={isDark} language={language} text={text} />} />
            </Routes>
          </main>
        </div>
        <footer className={styles.footer}>© 2026 {text.siteName} · {text.footer}</footer>
      </div>
    </FluentProvider>
  )
}

type BlogPost = (typeof posts)[number]
type PageStyles = ReturnType<typeof useStyles>
function MigratedArticle({ styles, isDark, text }: { styles: PageStyles; isDark: boolean; text: LocalizedText }) {
  return (
    <div className={styles.body}>
      <p className={styles.paragraph}>{text.intro}</p>
      <Title2 className={styles.sectionTitle}>{text.heading}</Title2>
      <p className={styles.paragraph}>{text.shallow}</p>
      <CodeBlock styles={styles} isDark={isDark} language="typescript" copyLabel={text.copy} copiedLabel={text.copied} code={`const original = [{ channel: { name: 'news' } }]
const shallowCopy = [...original]

shallowCopy[0].channel.name = 'updated'
// Mutates the nested object shared with the original.`} />
      <Title2 className={styles.sectionTitle}>{text.jsonHeading}</Title2>
      <p className={styles.paragraph}>{text.jsonIntro}</p>
      <CodeBlock styles={styles} isDark={isDark} language="typescript" copyLabel={text.copy} copiedLabel={text.copied} code="const deepCopy = JSON.parse(JSON.stringify(original))" />
      <blockquote className={styles.quote}>
        {text.warning}
      </blockquote>
      <p className={styles.paragraph}>{text.limits} <code>structuredClone()</code>{text.limitsEnd}</p>
      <p className={styles.paragraph}>{text.conclusion}</p>
    </div>
  )
}

function CodeBlock({
  styles,
  isDark,
  language,
  code,
  copyLabel = '복사',
  copiedLabel = '복사됨',
}: {
  styles: PageStyles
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
    <div className={styles.codeBlock}>
      <div className={styles.codeHeader}>
        <span className={styles.codeLabel}>{language}</span>
        <Button className={styles.codeCopy} appearance="subtle" size="small" onClick={copyCode}>
          {copied ? copiedLabel : copyLabel}
        </Button>
      </div>
      <Highlight theme={isDark ? themes.dracula : themes.github} code={code} language={language}>
        {({ style, tokens, getLineProps, getTokenProps }) => (
          <pre className={styles.codeBody} style={{ ...style, backgroundColor: 'transparent' }}>
            {tokens.map((line, lineIndex) => {
              const lineProps = getLineProps({ line })
              return (
                <div
                  key={lineIndex}
                  {...lineProps}
                  className={`${styles.codeLine} ${lineProps.className ?? ''}`}
                >
                  <span className={styles.codeNumber}>{lineIndex + 1}</span>
                  <span className={styles.codeContent}>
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

function PostRoute({ styles, isDark, language, text }: { styles: PageStyles; isDark: boolean; language: Language; text: LocalizedText }) {
  const { slug } = useParams()
  const post = posts.find((item) => item.slug === slug)
  return <PostPage styles={styles} post={post ?? posts[0]} isDark={isDark} language={language} text={text} />
}

function LanguageHome({ styles, isDark, language, text }: { styles: PageStyles; isDark: boolean; language: Language; text: LocalizedText }) {
  return <PostPage styles={styles} post={posts[0]} isDark={isDark} language={language} text={text} />
}

function WorktreeArticle({ styles, isDark, text }: { styles: PageStyles; isDark: boolean; text: LocalizedText }) {
  return (
    <div className={styles.body}>
      <p className={styles.paragraph}>브랜치를 바꿀 때마다 진행 중인 작업을 정리하느라 번거로웠던 적 있나요? 기능을 개발하다가 급한 버그 수정 요청을 받으면, 작업을 커밋하거나 임시 저장(stash)한 뒤 브랜치를 전환하고, 수정이 끝나면 다시 원래 작업으로 돌아오곤 합니다.</p>
      <p className={styles.paragraph}>Git의 <strong>worktree</strong>는 이런 불편을 줄여주는 기능입니다. 하나의 저장소에서 여러 작업 디렉터리를 만들어 각각 다른 브랜치를 동시에 작업할 수 있습니다.</p>

      <Title2 className={styles.sectionTitle}>브랜치 전환의 번거로움</Title2>
      <p className={styles.paragraph}>일반적으로 Git 저장소에는 작업 디렉터리가 하나 있습니다. <code>git switch</code>로 브랜치를 바꾸면 그 디렉터리의 파일이 새 브랜치 상태에 맞게 바뀝니다.</p>
      <CodeBlock styles={styles} code="git switch main" language="bash" isDark={isDark} copyLabel={text.copy} copiedLabel={text.copied} />
      <p className={styles.paragraph}>작업 중인 변경 사항이 있으면 브랜치 전환이 막히거나, 변경 사항을 임시 저장해 두고 나중에 다시 복원해야 할 수 있습니다. 특히 아직 커밋하기 애매한 작업을 하던 중 다른 일을 처리해야 한다면 번거롭습니다.</p>
      <p className={styles.paragraph}>예를 들어 기능 개발 중에 긴급한 버그 수정이 들어온 상황을 생각해 봅시다.</p>
      <ol><li>기능 작업을 커밋하거나 stash에 저장합니다.</li><li><code>main</code> 브랜치로 전환합니다.</li><li>버그를 수정하고 커밋합니다.</li><li>기능 브랜치로 돌아와 작업을 이어갑니다.</li></ol>
      <p className={styles.paragraph}>이 과정은 익숙해지면 어렵지 않지만, 작업이 자주 끊기면 반복이 귀찮고 실수할 여지도 있습니다.</p>

      <Title2 className={styles.sectionTitle}>Worktree를 사용하면</Title2>
      <p className={styles.paragraph}>worktree는 하나의 저장소에 여러 작업 디렉터리를 연결합니다. 각 디렉터리에서는 서로 다른 브랜치를 체크아웃할 수 있습니다.</p>
      <pre className={styles.codeBlock} style={{ padding: '16px', whiteSpace: 'pre', overflowX: 'auto' }}>{'blog/             → main 브랜치\nblog-feature/     → feature 브랜치\nblog-hotfix/      → hotfix 브랜치'}</pre>
      <p className={styles.paragraph}>기능 작업을 하던 디렉터리는 그대로 두고, 다른 디렉터리에서 버그를 수정하면 됩니다. 디렉터리 사이를 오갈 때 브랜치를 전환하거나 작업을 stash에 넣을 필요가 없습니다.</p>

      <Title2 className={styles.sectionTitle}>Worktree 만들기</Title2>
      <p className={styles.paragraph}>새 브랜치와 worktree를 한 번에 만들려면 다음처럼 실행합니다.</p>
      <CodeBlock styles={styles} code="git worktree add -b feature/search ../blog-search main" language="bash" isDark={isDark} copyLabel={text.copy} copiedLabel={text.copied} />
      <p className={styles.paragraph}>이 명령은 <code>main</code>을 기준으로 <code>feature/search</code> 브랜치를 만들고, <code>../blog-search</code> 디렉터리를 새 worktree로 연결합니다.</p>
      <p className={styles.paragraph}>이미 존재하는 브랜치에 worktree를 연결할 수도 있습니다.</p>
      <CodeBlock styles={styles} code="git worktree add ../blog-hotfix hotfix" language="bash" isDark={isDark} copyLabel={text.copy} copiedLabel={text.copied} />
      <p className={styles.paragraph}>연결된 worktree를 확인하려면 다음 명령을 사용합니다.</p>
      <CodeBlock styles={styles} code="git worktree list" language="bash" isDark={isDark} copyLabel={text.copy} copiedLabel={text.copied} />

      <Title2 className={styles.sectionTitle}>저장소를 복제하는 것과 무엇이 다를까?</Title2>
      <p className={styles.paragraph}><code>git clone</code>은 별도의 저장소 복사본을 만듭니다. 반면 worktree는 하나의 저장소가 여러 작업 디렉터리를 관리하도록 합니다.</p>
      <p className={styles.paragraph}>각 worktree는 파일과 스테이징 영역을 따로 갖지만, 커밋 기록과 같은 저장소 데이터는 공유합니다. 그래서 저장소 전체를 여러 번 복제하지 않고도 브랜치별 작업 공간을 만들 수 있습니다.</p>

      <Title2 className={styles.sectionTitle}>충돌은 생길까?</Title2>
      <p className={styles.paragraph}>worktree를 사용한다고 병합 충돌이 없어지는 것은 아닙니다. 서로 다른 worktree에서 같은 파일을 수정한 뒤 브랜치를 합치면, Git이 변경 사항을 자동으로 결합하지 못해 충돌이 날 수 있습니다. 이 점은 일반적인 브랜치 작업과 같습니다.</p>
      <p className={styles.paragraph}>worktree는 작업 디렉터리를 분리해 주지만, 브랜치 변경 사항을 합치는 규칙까지 바꾸지는 않습니다.</p>

      <Title2 className={styles.sectionTitle}>알아둘 점</Title2>
      <p className={styles.paragraph}>같은 브랜치를 여러 worktree에서 동시에 체크아웃할 수는 없습니다. 브랜치마다 작업 디렉터리 하나를 연결해 사용한다고 생각하면 이해하기 쉽습니다.</p>
      <p className={styles.paragraph}>worktree를 다 쓴 뒤에는 다음 명령으로 제거할 수 있습니다.</p>
      <CodeBlock styles={styles} code="git worktree remove ../blog-search" language="bash" isDark={isDark} copyLabel={text.copy} copiedLabel={text.copied} />
      <p className={styles.paragraph}>제거하기 전에 해당 디렉터리의 변경 사항을 확인하세요. 변경 사항이 남아 있으면 Git이 제거를 거부할 수 있습니다.</p>

      <Title2 className={styles.sectionTitle}>마무리</Title2>
      <p className={styles.paragraph}>Git worktree는 브랜치 전환 과정에서 작업을 정리하고 다시 복원하는 수고를 줄여줍니다. 기능 개발과 긴급 수정처럼 서로 다른 작업을 동시에 진행해야 할 때 특히 유용합니다.</p>
      <p className={styles.paragraph}>먼저 <code>git worktree add</code>, <code>git worktree list</code>, <code>git worktree remove</code> 세 명령부터 익혀 보세요. 하나의 저장소에서 여러 브랜치를 각자의 작업 공간으로 다룰 수 있게 됩니다.</p>
      <div className={styles.tags}><Badge appearance="outline">Git</Badge><Badge appearance="outline">Worktree</Badge><Badge appearance="outline">개발</Badge></div>
    </div>
  )
}

function PostPage({ styles, post, isDark, language, text }: { styles: PageStyles; post: BlogPost; isDark: boolean; language: Language; text: LocalizedText }) {
  return (
    <>
      <div className={styles.content}>
          <article className={styles.article}>
            <Text className={styles.category}>{text.category}</Text>
            <Title1 className={styles.title}>{post.slug === 'git-worktree-background' ? text.worktreeTitle : text.title}</Title1>
            <Text className={styles.dek}>
              {post.slug === 'git-worktree-background' ? text.worktreeDek : text.dek}
            </Text>

            <div className={styles.byline}>
              <Avatar name="떨스데이" color="colorful" size={40} />
              <div className={styles.bylineText}>
                <Text weight="semibold" size={300}>떨스데이</Text>
                <Text className={styles.muted}>{post.slug === 'git-worktree-background' ? text.worktreeDate : text.date}</Text>
              </div>
            </div>

            {post.slug === 'git-worktree-background' ? (
              <WorktreeArticle styles={styles} isDark={isDark} text={text} />
            ) : post.slug === 'json-parse-stringify' ? (
              <MigratedArticle styles={styles} isDark={isDark} text={text} />
            ) : <div className={styles.body}>
              <p className={styles.paragraph}>
                책장을 넘기는 속도는 마음의 속도와 꼭 같지 않습니다. 눈은 다음 문장을 향해 가는데,
                생각은 방금 읽은 문장에 잠시 머물러 있곤 합니다. 예전에는 그 시간을 낭비라고 여겼습니다.
              </p>
              <p className={styles.paragraph}>
                밑줄을 긋고, 책을 덮고, 창밖을 바라보는 일. 읽기의 바깥에 있는 것처럼 보이는 순간들이
                오히려 문장을 내 것으로 만들어주기도 합니다.
              </p>

              <Title2 className={styles.sectionTitle}>한 문장에 머무는 연습</Title2>
              <p className={styles.paragraph}>
                요즘은 하루에 몇 쪽을 읽었는지 세지 않습니다. 대신 오늘 마음에 남은 한 문장이 있었는지
                돌아봅니다. 그 문장이 왜 남았는지 설명할 수 없어도 괜찮습니다. 설명보다 먼저 도착하는
                감각도 있으니까요.
              </p>
              <blockquote className={styles.quote}>
                “읽는다는 것은 잠시 다른 사람의 마음으로 살아보는 일이다.”
              </blockquote>
              <p className={styles.paragraph}>
                이 글은 샘플 콘텐츠입니다. 제목과 문단, 이미지 영역을 원하는 블로그 분위기에 맞게
                자유롭게 바꿔보세요. 아래 댓글은 GitHub Discussions의 Ideas 카테고리에 연결됩니다.
              </p>

              <div className={styles.tags}>
                <Badge appearance="outline">독서</Badge>
                <Badge appearance="outline">일상</Badge>
                <Badge appearance="outline">기록</Badge>
              </div>
            </div>}
          </article>

          <div className={styles.separator} />
          <section className={styles.comments} aria-label="댓글">
            <Title2 className={styles.commentsTitle}>{text.comments}</Title2>
            <Text className={styles.commentsDescription}>
              {text.commentsDescription}
            </Text>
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
              lang={language === 'zh-cn' ? 'zh-CN' : language === 'zh-tw' ? 'zh-TW' : language}
              loading="lazy"
            />
          </section>
      </div>
    </>
  )
}

export default App
