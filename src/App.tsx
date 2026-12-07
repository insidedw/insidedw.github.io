import {
  Avatar,
  Badge,
  Button,
  Card,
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
import { NavLink, Route, Routes, useParams } from 'react-router'

const posts = [
  { slug: 'slow-reading', title: '천천히 읽는다는 것에 대하여', category: '생각과 기록', date: '2026.12.07', summary: '한 문장을 오래 곁에 두는 읽기의 감각' },
  { slug: 'morning-walk', title: '아침 산책이 바꾼 하루', category: '일상', date: '2026.12.02', summary: '동네를 걷다 발견한 작고 선명한 것들' },
  { slug: 'small-notes', title: '메모를 오래 남기는 방법', category: '기록의 기술', date: '2026.11.24', summary: '흩어진 생각을 나만의 문장으로 모으기' },
  { slug: 'json-parse-stringify', title: 'JSON.parse(JSON.stringify(obj)) 의미', category: 'IT / web', date: '2025.08.15', summary: 'JSON 변환을 이용한 깊은 복사의 동작과 주의점', author: '내일은교양왕' },
]

const useStyles = makeStyles({
  page: {
    minHeight: '100vh',
    backgroundColor: 'var(--page-bg)',
    color: 'var(--text-main)',
    fontFamily: 'Georgia, "Times New Roman", serif',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    minHeight: '88px',
    padding: '12px 32px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: '7px',
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'var(--surface-bg)',
    position: 'sticky',
    top: 0,
    zIndex: 2,
    '@media (max-width: 600px)': { padding: '10px 18px', minHeight: '82px' },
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
    color: 'var(--text-muted)',
    fontSize: '14px',
  },
  layout: { display: 'flex', alignItems: 'stretch', flex: 1 },
  sidebar: {
    width: '260px',
    flex: '0 0 260px',
    padding: '34px 18px',
    borderRight: '1px solid #e6e7df',
    backgroundColor: 'var(--surface-bg)',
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
      borderBottom: '1px solid #e6e7df',
    },
  },
  sidebarLabel: {
    display: 'block',
    padding: '0 12px',
    marginBottom: '14px',
    color: 'var(--text-faint)',
    fontFamily: 'Arial, sans-serif',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '1.2px',
  },
  postList: { display: 'flex', flexDirection: 'column', gap: '5px' },
  postLink: {
    display: 'block',
    padding: '12px',
    borderRadius: '7px',
    color: 'var(--text-secondary)',
    textDecoration: 'none',
    ':hover': { backgroundColor: 'var(--hover-bg)' },
  },
  postLinkActive: { backgroundColor: 'var(--active-bg)', color: 'var(--active-text)' },
  postLinkTitle: { display: 'block', fontSize: '14px', fontWeight: 600, lineHeight: 1.45 },
  postLinkMeta: {
    display: 'block',
    marginTop: '6px',
    color: 'var(--text-faint)',
    fontFamily: 'Arial, sans-serif',
    fontSize: '11px',
  },
  articlePane: { flex: 1, minWidth: 0 },
  content: { width: 'min(100% - 48px, 760px)', margin: '0 auto' },
  article: { paddingTop: '70px', paddingBottom: '70px' },
  eyebrow: {
    color: 'var(--accent-text)',
    fontFamily: 'Arial, sans-serif',
    fontSize: '12px',
    fontWeight: 700,
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
  },
  title: {
    display: 'block',
    marginTop: '18px',
    color: 'var(--text-main)',
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontSize: 'clamp(38px, 7vw, 62px)',
    fontWeight: 500,
    lineHeight: 1.12,
    letterSpacing: '-2px',
  },
  dek: {
    display: 'block',
    marginTop: '20px',
    maxWidth: '620px',
    color: 'var(--text-muted)',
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
  muted: { color: 'var(--text-faint)', fontSize: '12px' },
  cover: {
    height: '350px',
    marginTop: '42px',
    borderRadius: '8px',
    background: 'linear-gradient(135deg, #ced9c2 0%, #94a88b 48%, #596d5a 100%)',
    display: 'flex',
    alignItems: 'flex-end',
    padding: '28px',
    boxSizing: 'border-box',
    overflow: 'hidden',
    '@media (max-width: 600px)': { height: '245px', padding: '18px' },
  },
  coverCard: {
    maxWidth: '260px',
    padding: '16px 18px',
    backgroundColor: 'var(--cover-card-bg)',
    border: '1px solid rgba(255,255,255,.7)',
    backdropFilter: 'blur(8px)',
  },
  coverLabel: {
    color: 'var(--accent-text)',
    fontFamily: 'Arial, sans-serif',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '1.3px',
  },
  coverTitle: { display: 'block', marginTop: '7px', color: 'var(--text-main)', fontSize: '18px' },
  body: {
    maxWidth: '660px',
    margin: '50px auto 0',
    color: 'var(--text-secondary)',
    fontSize: '18px',
    lineHeight: 1.95,
  },
  paragraph: { margin: '0 0 25px' },
  sectionTitle: { display: 'block', margin: '42px 0 16px', color: 'var(--text-main)', fontSize: '28px' },
  codeBlock: {
    overflow: 'hidden',
    margin: '22px 0 28px',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    backgroundColor: 'var(--code-surface)',
    fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
  },
  codeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: '38px',
    padding: '0 12px',
    borderBottom: '1px solid var(--border-color)',
    color: 'var(--text-muted)',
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
    color: 'var(--text-faint)',
    textAlign: 'right',
    userSelect: 'none',
  },
  codeContent: { display: 'table-cell', paddingRight: '18px', whiteSpace: 'pre' },
  codeCopy: { minWidth: 'auto', padding: '0 6px', height: '26px', fontSize: '12px' },
  codeLabel: { textTransform: 'uppercase', letterSpacing: '.5px' },
  quote: {
    margin: '34px 0',
    padding: '4px 0 4px 22px',
    borderLeft: '3px solid #8ba080',
    color: 'var(--accent-text)',
    fontSize: '22px',
    lineHeight: 1.6,
  },
  tags: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '42px' },
  separator: { height: '1px', margin: '44px 0', backgroundColor: 'var(--border-color)' },
  comments: { paddingBottom: '90px' },
  commentsTitle: { display: 'block', marginBottom: '8px', color: 'var(--text-main)' },
  commentsDescription: { display: 'block', marginBottom: '24px', color: 'var(--text-muted)', fontSize: '14px' },
  footer: {
    padding: '24px 20px',
    borderTop: '1px solid #e6e7df',
    color: 'var(--text-faint)',
    textAlign: 'center',
    fontFamily: 'Arial, sans-serif',
    fontSize: '12px',
  },
  mobileListHint: {
    display: 'none',
    color: 'var(--text-faint)',
    fontFamily: 'Arial, sans-serif',
    fontSize: '11px',
    margin: '0 12px 10px',
    '@media (max-width: 560px)': { display: 'block' },
  },
  '@media (max-width: 560px)': {
    layout: { flexDirection: 'column' },
    postList: { flexDirection: 'row', overflowX: 'auto' },
    postLink: { minWidth: '190px', flex: '0 0 auto' },
  },
})

function App() {
  const styles = useStyles()
  const [isDark, setIsDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)')
    const updateTheme = (event: MediaQueryListEvent) => setIsDark(event.matches)
    colorScheme.addEventListener('change', updateTheme)
    return () => colorScheme.removeEventListener('change', updateTheme)
  }, [])

  return (
    <FluentProvider theme={isDark ? webDarkTheme : webLightTheme}>
      <div className={styles.page} data-theme={isDark ? 'dark' : 'light'}>
        <header className={styles.header}>
          <NavLink to="/" style={{ color: 'inherit', textDecoration: 'none' }}><Text className={styles.brand}>아는 것이 힘 모르는 것이 약</Text></NavLink>
          <nav className={styles.nav} aria-label="주 메뉴">
            <Text className={styles.navText}>글</Text>
            <Text className={styles.navText}>소개</Text>
            <Button appearance="subtle" size="small">구독하기</Button>
          </nav>
        </header>
        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <Text className={styles.sidebarLabel}>ARCHIVE · 2025—2026</Text>
            <Text className={styles.mobileListHint}>읽고 싶은 글을 선택하세요</Text>
            <div className={styles.postList}>
              {posts.map((post) => (
                <NavLink
                  key={post.slug}
                  to={`/posts/${post.slug}`}
                  className={({ isActive }) => `${styles.postLink} ${isActive ? styles.postLinkActive : ''}`}
                >
                  <Text className={styles.postLinkTitle}>{post.title}</Text>
                  <Text className={styles.postLinkMeta}>{post.category} · {post.date}</Text>
                </NavLink>
              ))}
            </div>
          </aside>
          <main className={styles.articlePane}>
            <Routes>
              <Route path="/" element={<PostPage styles={styles} post={posts[0]} isDark={isDark} />} />
              <Route path="/posts/:slug" element={<PostRoute styles={styles} isDark={isDark} />} />
              <Route path="*" element={<PostPage styles={styles} post={posts[0]} isDark={isDark} />} />
            </Routes>
          </main>
        </div>
        <footer className={styles.footer}>© 2026 아는 것이 힘 모르는 것이 약 · 천천히 모으는 생각들</footer>
      </div>
    </FluentProvider>
  )
}

type BlogPost = (typeof posts)[number]
type PageStyles = ReturnType<typeof useStyles>

function MigratedArticle({ styles, isDark }: { styles: PageStyles; isDark: boolean }) {
  return (
    <div className={styles.body}>
      <p className={styles.paragraph}>
        객체나 배열을 복사할 때 spread 문법을 쓰면 바깥쪽 컨테이너만 새로 만들어집니다.
        내부에 중첩된 객체가 있다면 그 객체는 원본과 복사본이 함께 참조할 수 있습니다.
      </p>
      <Title2 className={styles.sectionTitle}>얕은 복사와 깊은 복사</Title2>
      <p className={styles.paragraph}>
        얕은 복사는 최상위 레벨만 복제하고, 더 안쪽의 참조는 공유합니다. 중첩된 값까지 독립적으로
        다루려면 깊은 복사가 필요합니다.
      </p>
      <CodeBlock styles={styles} isDark={isDark} language="typescript" code={`const original = [{ channel: { name: 'news' } }]
const shallowCopy = [...original]

shallowCopy[0].channel.name = 'updated'
// original[0].channel.name도 'updated'가 됩니다.`} />
      <Title2 className={styles.sectionTitle}>JSON 변환을 이용한 복제</Title2>
      <p className={styles.paragraph}>
        JSON으로 표현할 수 있는 단순한 데이터라면 직렬화한 뒤 다시 파싱해 새 객체를 만들 수 있습니다.
        이 과정에서 원본 객체와의 참조가 분리됩니다.
      </p>
      <CodeBlock styles={styles} isDark={isDark} language="typescript" code="const deepCopy = JSON.parse(JSON.stringify(original))" />
      <blockquote className={styles.quote}>
        이 방법은 간단하지만, 모든 JavaScript 값을 온전히 보존하는 범용 복사 기능은 아닙니다.
      </blockquote>
      <p className={styles.paragraph}>
        함수나 undefined 같은 값은 JSON 변환 과정에서 빠질 수 있고, Date는 문자열로 바뀝니다.
        순환 참조가 있는 객체는 직렬화할 수 없습니다. 지원되는 값을 복제하려면 환경에서
        <code>structuredClone()</code>을 사용할 수 있는지도 확인하세요.
      </p>
      <p className={styles.paragraph}>
        따라서 이 패턴은 데이터가 JSON 형태로 제한되어 있고, 복사할 값이 작다는 점을 알고 있을 때
        선택하는 편이 좋습니다. 큰 데이터나 복잡한 객체에서는 반복적인 직렬화 비용과 타입 변환을
        함께 고려해야 합니다.
      </p>
    </div>
  )
}

function CodeBlock({
  styles,
  isDark,
  language,
  code,
}: {
  styles: PageStyles
  isDark: boolean
  language: string
  code: string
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
          {copied ? '복사됨' : '복사'}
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

function PostRoute({ styles, isDark }: { styles: PageStyles; isDark: boolean }) {
  const { slug } = useParams()
  const post = posts.find((item) => item.slug === slug)
  return <PostPage styles={styles} post={post ?? posts[0]} isDark={isDark} />
}

function PostPage({ styles, post, isDark }: { styles: PageStyles; post: BlogPost; isDark: boolean }) {
  return (
    <>
      <div className={styles.content}>
          <article className={styles.article}>
            <Badge appearance="tint" color="success">{post.category}</Badge>
            <Text className={styles.eyebrow}>작은 습관 · 6분 읽기</Text>
            <Title1 className={styles.title}>{post.title}</Title1>
            <Text className={styles.dek}>
              {post.summary}. 빨리 읽고 많이 아는 것보다 오래 곁에 두는 일이 필요한 날이 있습니다.
            </Text>

            <div className={styles.byline}>
              <Avatar name="김도윤" color="colorful" size={40} />
              <div className={styles.bylineText}>
                <Text weight="semibold" size={300}>{'author' in post ? post.author : '김도윤'}</Text>
                <Text className={styles.muted}>{post.date.replaceAll('.', '년 ').replace(/년 (\d+)$/, '월 $1일')}</Text>
              </div>
            </div>

            <div className={styles.cover} role="img" aria-label="초록빛 언덕과 오후의 빛">
              <Card className={styles.coverCard}>
                <Text className={styles.coverLabel}>NOTES ON SLOW LIVING</Text>
                <Text className={styles.coverTitle}>오늘의 속도로 읽기</Text>
              </Card>
            </div>

            {post.slug === 'json-parse-stringify' ? (
              <MigratedArticle styles={styles} isDark={isDark} />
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
            <Title2 className={styles.commentsTitle}>이야기를 나눠요</Title2>
            <Text className={styles.commentsDescription}>
              이 글에 대한 생각이나 질문을 남겨주세요.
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
              lang="ko"
              loading="lazy"
            />
          </section>
      </div>
    </>
  )
}

export default App
