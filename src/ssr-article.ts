import type { Language } from './i18n'

export const ssrArticle: Record<Language, string> = {
  ko: String.raw`
React SSR(Server-Side Rendering)은 같은 컴포넌트를 서버와 브라우저에서 각각 실행하는 방식입니다(총 두 번 실행). 서버에서 컴포넌트를 실행해 HTML 문자열을 만들고, 브라우저에서 컴포넌트를 다시 실행해 그 HTML에 동작을 연결합니다.

## 서버에서 HTML을 만들기
서버에서 컴포넌트를 실행할 때 API를 호출해 데이터를 가져왔다면, 그 결과를 직렬화해 HTML과 함께 브라우저로 내려줍니다. 그러면 브라우저에서 컴포넌트를 다시 실행할 때 같은 API를 다시 호출하지 않고 전달받은 데이터를 사용할 수 있습니다.

서버가 이미 HTML 문서를 만들어 보내므로 브라우저는 JavaScript 다운로드와 실행이 끝나기 전에도 페이지 내용을 보여줄 수 있습니다. 다만 이때는 버튼 클릭 같은 인터랙션이 아직 동작하지 않습니다.

## 하이드레이션으로 동작 연결하기
JavaScript 다운로드와 실행이 끝나면 하이드레이션이 진행됩니다. 하이드레이션은 이미 화면에 있는 DOM을 클라이언트 컴포넌트의 결과와 맞춰 보고, 이벤트 처리와 상태 같은 동작을 연결합니다.

이 과정이 제대로 맞물리려면 서버 렌더 결과와 클라이언트의 첫 렌더 결과가 같아야 합니다. 두 결과가 다르면 hydration mismatch가 생길 수 있습니다.

정리하면 SSR은 서버가 먼저 HTML을 만들어 빠르게 내용을 보여주고, 브라우저가 같은 컴포넌트를 다시 실행해 페이지에 동작을 붙이는 과정입니다.
`,
  en: String.raw`
React SSR (server-side rendering) runs the same components once on the server and once in the browser (twice in total). The server runs the components to produce an HTML string, and the browser runs them again to connect behavior to that HTML.

## The server creates the HTML
If a component fetched data while rendering on the server, that result can be serialized and sent to the browser alongside the HTML. The browser can then use the data it received for its first render instead of calling the same API again.

Because the server has already sent an HTML document, the browser can show the page content before JavaScript has finished downloading and running. At this point, however, interactions such as button clicks do not work yet.

## Hydration connects behavior
Hydration begins after the JavaScript has downloaded and run. It matches the DOM already on screen with the client component output, then connects behavior such as event handlers and state.

For this process to line up, the server-rendered result and the client's first render must be the same. If they differ, a hydration mismatch can occur.

In short, SSR lets the server create HTML so content can appear first, then the browser runs the same components again and adds behavior to the page.
`,
}
