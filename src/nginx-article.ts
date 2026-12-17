import type { Language } from './i18n'

export const nginxArticle: Record<Language, string> = {
  ko: String.raw`
로컬에서 실행 중인 nginx의 <code>worker_connections</code>가 실제로 어떤 의미인지 궁금해졌습니다. 워커 하나와 연결 수 10개로 설정한 뒤 ApacheBench로 요청을 보내 봤습니다. 결과는 “10명까지 허용, 11명부터 거부”처럼 깔끔하게 나뉘지 않았습니다. 부하 테스트 도구가 무엇을 측정하는지 함께 봐야 했습니다.

## Docker Compose로 nginx 설정하기
Compose 서비스에서 8888번 포트를 열고, 호스트의 설정 파일을 공식 nginx 이미지 안에 마운트했습니다.

~~~yaml
services:
  nginx:
    image: nginx:stable-trixie-perl
    ports:
      - "8888:80"
    volumes:
      - ./docker/nginx.conf:/etc/nginx/nginx.conf:ro
~~~

테스트에 사용한 핵심 설정은 다음과 같습니다.

~~~nginx
worker_processes 1;

events {
    worker_connections 10;
}

http {
    keepalive_timeout 0;
    # 나머지 HTTP 설정과 기본 서버 설정...
}
~~~

<code>worker_connections</code>는 워커 하나가 동시에 열 수 있는 연결 수의 상한입니다. 브라우저 연결만 세는 값이 아닙니다. 워커를 하나 두고 10으로 설정했다고 해서 클라이언트 요청 10개가 항상 성공한다는 보장은 없습니다. 자세한 내용은 nginx 공식 문서(https://nginx.org/en/docs/ngx_core_module.html)에서 확인할 수 있습니다.

## ApacheBench로 요청 보내기
ApacheBench, 줄여서 <code>ab</code>는 전체 요청 수와 동시에 보낼 요청 수를 지정하는 부하 테스트 도구입니다.

~~~bash
ab -n 200 -c 10 http://localhost:8888/
~~~

<code>-n 200</code>은 총 200개 요청, <code>-c 10</code>은 동시성 목표를 10으로 설정합니다. nginx 기본 환영 페이지를 대상으로 값을 바꿔 가며 실행했습니다.

- <code>-c 8</code>: 다섯 번 실행했고, 모두 실패가 없었습니다.
- <code>-c 10</code>: 처음에는 실패가 없었지만, 다시 실행했을 때는 1~2개가 실패하기도 했습니다.
- <code>-c 11</code>: 한 번 실행에서 실패 1개가 기록됐습니다.
- <code>-c 20</code>: 한 번 실행에서 실패 40개가 기록됐습니다.
- <code>-c 30</code>: 한 번 실행에서 실패 72개가 기록됐습니다.

실패 유형을 확인하는 것이 중요합니다. ApacheBench는 이 실패를 모두 <code>Length</code>로 분류했고, 연결(Connect), 수신(Receive), 예외(Exceptions) 실패는 0이라고 표시했습니다. 첫 응답을 기준으로 본문 길이 896바이트를 예상했는데 일부 응답의 길이가 달랐다는 뜻입니다. 이 출력만으로 HTTP 상태 코드나 nginx가 명시적으로 연결을 거부했는지까지 알 수는 없습니다.

## nginx 로그 확인하기
동시성을 높여 실행했을 때 nginx 로그에 다음 경고가 남았습니다.

~~~text
10 worker_connections are not enough, reusing connections
~~~

테스트 중 워커의 연결 슬롯이 부족해졌고, nginx가 재사용 가능한 연결을 확보하려 했다는 점은 확인할 수 있습니다. 확인한 액세스 로그 항목은 <code>200</code> 응답과 본문 896바이트였습니다. 하지만 액세스 로그만으로 ApacheBench에서 길이 실패로 분류한 모든 응답의 상태와 본문을 알 수는 없습니다. 두 결과를 함께 참고해야 합니다.

## 이 테스트로 알 수 있는 것과 없는 것
동시성을 높인 요청에서 현재 설정의 연결 한도에 도달했다는 사실은 확인했습니다. 하지만 최대 동시 사용자 수를 정확히 구한 것은 아닙니다. 기본 정적 페이지는 몇 밀리초 안에 응답하므로 연결이 빠르게 생겼다가 닫힙니다. 따라서 <code>-c 30</code>은 동시 요청 목표일 뿐, nginx에 완전히 연결된 클라이언트 30개가 일정 시간 함께 유지됐다는 뜻은 아닙니다.

<code>keepalive_timeout 0</code>은 응답 후 클라이언트 연결을 유휴 상태로 유지해 재사용하는 동작을 끕니다. 요청을 읽거나 응답을 보내는 도중의 연결까지 없애지는 않습니다. nginx가 프록시 역할을 하면 업스트림 연결도 <code>worker_connections</code>에 포함됩니다.

비교하려면 같은 명령을 여러 번 실행하고, ApacheBench의 실패 유형과 실행 시각의 nginx 경고를 함께 기록합니다.

~~~bash
ab -n 200 -c 8 http://localhost:8888/
docker compose logs --tail=100 nginx
~~~

실제 연결 처리 한도를 측정하려면 요청 연결을 더 오래 유지하고 동시성을 조금씩 높이는 편이 낫습니다. 빠른 정적 페이지는 간단한 상태 확인에는 유용하지만, 안정적인 최대 연결 수를 재기에는 적합하지 않습니다. 이번 실험에서 말할 수 있는 결론은 더 제한적입니다. 동시 요청 8개 조건에서는 다섯 차례 모두 실패가 없었습니다. 반면 동시성을 더 높인 테스트에서는 본문 길이 실패가 나타났고, nginx는 연결 슬롯 10개가 부족하다는 경고를 남겼습니다.
`,
  en: String.raw`
I wanted to see what <code>worker_connections</code> means in practice, so I configured a local nginx container with one worker and a connection limit of ten, then sent requests with ApacheBench. The results were less like a clean “ten users allowed, eleven rejected” threshold and more like a reminder to understand what the tool is measuring.

## Put nginx under Docker Compose
The Compose service publishes port 8888 and mounts a configuration file into the official nginx image:

~~~yaml
services:
  nginx:
    image: nginx:stable-trixie-perl
    ports:
      - "8888:80"
    volumes:
      - ./docker/nginx.conf:/etc/nginx/nginx.conf:ro
~~~

The relevant nginx settings were:

~~~nginx
worker_processes 1;

events {
    worker_connections 10;
}

http {
    keepalive_timeout 0;
    # Other HTTP settings and the default server configuration...
}
~~~

<code>worker_connections</code> sets the maximum number of simultaneous connections for each worker. It covers all connections handled by that worker, not only browser connections. With one worker, ten is the worker's total connection limit; it is not a promise that ten client requests will always succeed. See the nginx reference at https://nginx.org/en/docs/ngx_core_module.html.

## Send requests with ApacheBench
ApacheBench, or <code>ab</code>, sends a chosen total number of requests and runs up to a chosen number concurrently. For example:

~~~bash
ab -n 200 -c 10 http://localhost:8888/
~~~

Here <code>-n 200</code> means 200 requests in total and <code>-c 10</code> sets a concurrency target of ten. I tried several values against nginx's default static welcome page:

- At <code>-c 8</code>, all five runs completed with no failed requests.
- At <code>-c 10</code>, an early run had no failures, while later runs sometimes had one or two.
- At <code>-c 11</code>, one run reported one failed request.
- At <code>-c 20</code>, one run reported 40 failed requests.
- At <code>-c 30</code>, one run reported 72 failed requests.

The failure category matters. ApacheBench reported these as <code>Length</code> failures, with zero connect, receive, or exception failures. It expected an 896-byte response body, based on the first response, and some responses differed in length. That output alone does not identify their HTTP status or prove that nginx explicitly rejected them.

## Check nginx's own log
During the higher-concurrency run, nginx recorded this warning:

~~~text
10 worker_connections are not enough, reusing connections
~~~

This confirms that the worker ran out of available connection slots during the test and nginx tried to reclaim reusable connections. The access log entries I inspected showed <code>200</code> responses with 896-byte bodies. They do not tell us the status and body of every ApacheBench length failure, so the benchmark summary and access log are complementary evidence.

## What the test does and does not show
The observations show that this configuration reached its connection limit under the higher-concurrency bursts. They do not establish a precise maximum number of simultaneous users. The static page responds in a few milliseconds, so connections turn over quickly; <code>-c 30</code> is a request concurrency setting, not a guarantee that thirty fully established client connections remained open together for a measurable period.

Setting <code>keepalive_timeout 0</code> disables idle client keep-alive reuse, but it does not remove connections while nginx is still receiving or sending a response. Also, <code>worker_connections</code> counts the worker's connections as a whole, including upstream connections when nginx proxies traffic.

For a useful comparison, repeat the same command several times and record both ApacheBench's failure categories and the nginx warning at the time of the run:

~~~bash
ab -n 200 -c 8 http://localhost:8888/
docker compose logs --tail=100 nginx
~~~

For an actual connection-capacity experiment, hold requests open for longer, then increase concurrency in small increments. A fast static page is useful for a quick smoke test, but it is a poor way to measure a stable maximum number of open connections. The result of this experiment is more modest and still useful: all five runs at concurrency eight completed without failures. Higher-concurrency runs produced body-length failures, and nginx logged that its ten connection slots were exhausted.
`,
}
