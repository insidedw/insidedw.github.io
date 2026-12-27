import type { Language } from './i18n'

export type GuideSlug = 'git-worktree-background' | 'preconnect-keep-alive-cors' | 'unit-test-scope-and-mocks'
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
    'unit-test-scope-and-mocks': String.raw`
Should a unit test check whether the code is correct, or should it test a unit of functionality? These are not opposing ideas. They differ in perspective (what you use as the basis for the test) and scope (how much code you group together). Both are used in unit testing. Teams clarify the distinction because it affects whether tests get in the way of refactoring and how quickly a failure points to its cause.

## Two perspectives
- Question: “Did this function or class calculate things correctly according to its internal logic?” versus “Does this module produce the expected result for a promised input?”
- Focus: algorithms, branches, boundaries, exceptions, and implementation details versus public interfaces, state changes, and externally observable results.
- Mocks: implementation-focused tests often split dependencies and use mocks actively. Behavior-focused tests isolate external I/O such as databases, networks, and clocks while keeping internal collaborators real.
- Strength: implementation-focused failures can point to a narrow location. Behavior-focused tests are more resilient to refactoring.
- Trade-off: implementation-focused tests can become brittle. Behavior-focused failures may not immediately reveal which internal line failed.

An implementation-focused test asks whether a particular function or class followed a specific internal path. It may check which collaborator was called, how often it was called, or whether a particular helper was used. This can make failures easy to localize, but the test can fail after a harmless refactor even when the behavior remains correct.

A behavior-focused test treats the unit as a meaningful action or contract. It checks inputs and externally observable results, such as returned values, errors, or state changes. These tests tend to survive refactoring, though a failure may not point to the exact internal line that caused it.

These approaches are often associated with two testing traditions. Classicist (Detroit) testing tends to define the unit around behavior and use real collaborators. It avoids checking private methods or implementation order and focuses on input and observable output or state changes. Mockist (London) testing tends to define the unit as a class or function and replace collaborating objects with mocks to check that isolated unit. They are useful lenses, not rules that every team must follow in every test.

## A coupon example
Suppose <code>applyCoupon(price, coupon)</code> applies a discount.

An implementation-focused test might check:

- Whether <code>couponValidator.validate()</code> is called exactly once.
- Whether <code>roundingPolicy.roundHalfUp()</code> is used.

This checks the internal steps. If validation or rounding is later reorganized, the test can fail even though users still get the correct price.

A behavior-focused test checks the contract:

- An expired coupon leaves the price unchanged.
- A valid 10% coupon returns the price multiplied by 0.9, with the documented rounding rule.
- A negative price produces the documented error.

If the internals are replaced while these promises stay the same, these tests should keep passing. For a pure calculation, checking the precise result and edge cases is not “testing implementation for its own sake”; the calculation is the behavior.

When reviewing a test, ask: “Would this test block a harmless refactor, or would it catch a regression users care about?”
`,
  },
}

export const koreanArticles: Record<'unit-test-scope-and-mocks', string> = {
  'unit-test-scope-and-mocks': String.raw`
단위 테스트는 <code>코드의 정확성을</code> 확인하는 테스트일까요, 아니면 <code>단위 기능을 테스트</code>하는 걸까요? 핵심부터 말하면, 두 표현은 서로 대립하는 개념이 아닙니다. 관점(무엇을 기준으로 볼 것인가)과 범위(어디까지 묶어서 볼 것인가)의 차이입니다. 둘 다 단위 테스트에서 쓰이지만, 팀에서 이 차이를 분명히 하는 이유는 테스트가 리팩터링을 방해하는지, 버그가 났을 때 원인을 빠르게 짚을 수 있는지가 달라지기 때문입니다.

## 두 관점의 차이
코드의 정확성을 확인하는 관점은 “이 함수나 클래스가 내부 로직대로 정확히 계산했나?”를 묻습니다. 단위 기능을 테스트하는 관점은 “이 모듈이 약속된 입력에 대해 기대한 결과를 내놓나?”를 묻습니다.

<code>코드의 정확성을 확인하는 테스트</code>는 알고리즘, 분기, 경계값, 예외, 내부 구현 세부사항에 초점을 둡니다. 의존성을 잘게 나누고 Mock을 적극적으로 사용하기도 합니다. 실패 지점이 좁고 명확하다는 장점이 있지만, 내부 코드를 바꾸면 기능이 멀쩡해도 테스트가 깨지는 취약한 테스트가 되기 쉽습니다.

<code>단위 기능·행위 중심 테스트</code>는 공개 인터페이스(API), 상태 변화, 외부에서 관찰 가능한 결과에 초점을 둡니다. DB·네트워크·시계 같은 외부 I/O만 격리하고 내부 협력 객체는 실제로 두는 편입니다. 리팩터링에 강하지만, 실패했을 때 내부 어느 줄이 문제인지 바로 보이지 않을 수 있습니다.

실무에서 이 차이는 흔히 두 유파의 논쟁으로 나타납니다. 고전파(Detroit/Classicist)는 단위를 코드 한 줄이나 함수 하나가 아니라 검증하려는 행동 단위로 봅니다. private 메서드나 구현 순서를 검증하지 않고 입력과 출력·상태 변화를 확인합니다. 런던파(London/Mockist)는 단위를 클래스나 함수 하나로 보고 협력 객체를 Mock으로 대체해 해당 코드의 정확성을 고립시켜 검증합니다.

## 쿠폰 예제로 보기
<code>applyCoupon(price, coupon)</code>이 할인을 적용한다고 해봅시다.

코드의 정확성을 확인하는 테스트 예:

- <code>couponValidator.validate()</code>가 정확히 한 번 호출됐는지 확인합니다.
- <code>roundingPolicy.roundHalfUp()</code>을 사용했는지 확인합니다.

이 테스트는 내부에서 어떤 과정을 거쳤는지를 확인합니다. 나중에 검증이나 반올림 방식을 재구성하면 사용자에게 보이는 가격은 맞더라도 테스트가 실패할 수 있습니다.

단위 기능·행위 중심 테스트 예:

- 만료된 쿠폰이면 가격이 바뀌지 않습니다.
- 유효한 10% 쿠폰이면 문서화된 반올림 규칙에 따라 가격에 0.9를 곱한 결과를 반환합니다.
- 가격이 음수면 문서화된 예외를 발생시킵니다.

내부 구조를 바꿔도 이 약속이 유지된다면 테스트도 통과해야 합니다. 순수 계산의 정확한 결과와 경계값을 확인하는 것은 구현만을 위한 테스트가 아닙니다. 그 계산 자체가 기능이기 때문입니다.

리뷰할 때 이렇게 물어보세요. “이 테스트는 무해한 리팩터링을 막을까, 아니면 사용자가 체감하는 회귀를 잡아낼까?”
  `,
}
