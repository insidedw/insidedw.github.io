import type { Language } from './i18n'

export const nginxArticle: Record<Language, string> = {
  ko: String.raw`
Nginx의 <code>keepalive_timeout</code>을 <code>0</code>에서 <code>10</code>으로 바꾸고 ApacheBench(<code>ab</code>)를 실행했더니, 오히려 실패 요청이 늘었습니다. Keep-Alive는 연결을 재사용해 더 효율적이라고 알고 있었는데, 로컬 테스트에서는 왜 반대처럼 보였을까요?

이번 실험에서는 Keep-Alive 자체의 장점보다 <code>worker_connections</code> 한도가 먼저 문제가 됐습니다.

## 테스트 설정

테스트는 Docker의 Nginx 기본 페이지에 HTTP로 보냈습니다. 핵심 설정은 워커 하나, 연결 한도 10, Keep-Alive 타임아웃 10초였습니다.

~~~nginx
worker_processes 1;

events {
    worker_connections 10;
}

http {
    keepalive_timeout 10;
}
~~~

사용한 명령은 다음과 같습니다.

~~~bash
ab -k -n 200 -c 8 http://localhost:8888/
~~~

<code>-n 200</code>은 총 200개 요청, <code>-c 8</code>은 동시에 보낼 요청 수를 최대 8개로 설정합니다. <code>-k</code>는 HTTP Keep-Alive를 요청해 연결을 재사용합니다. <code>ab</code> 하나를 실행해도 동시 요청을 위해 보통 별도의 TCP 연결을 최대 8개 사용합니다. 연결마다 클라이언트 쪽 출발지 포트가 달라 서로 다른 TCP 연결입니다. 200개 요청을 이 연결들에 나눠 보내고, Keep-Alive가 유지되는 동안 같은 연결로 다음 요청을 보냅니다.

<code>-c 8</code>이 테스트 내내 포트를 정확히 8개만 쓴다는 뜻은 아닙니다. 서버가 연결을 닫거나 연결이 끊겨 새 TCP 연결을 만들면 새 출발지 포트를 사용할 수 있습니다. 서버 쪽 포트는 계속 8888입니다.

## <code>Length</code> 실패는 상태 코드 실패와 다르다

한 실행에서는 다음 결과가 나왔습니다.

~~~text
Complete requests:      200
Failed requests:        43
  (Connect: 0, Receive: 0, Length: 43, Exceptions: 0)
Keep-Alive requests:    157
Document Length:        896 bytes
HTML transferred:       140672 bytes
~~~

ApacheBench의 <code>Length</code> 실패는 응답 본문 길이가 첫 응답에서 확인한 길이와 달랐다는 의미입니다. 이 항목만으로 해당 응답의 HTTP 상태 코드가 <code>200 OK</code>가 아니었다고 단정할 수는 없습니다. 자세한 내용은 [ApacheBench 문서](https://httpd.apache.org/docs/2.4/programs/ab.html.en)를 참고하세요.

<code>ab -v 4</code> 출력을 파일에 저장해 확인했습니다.

~~~bash
ab -v 4 -k -n 200 -c 8 http://localhost:8888/ 2>&1 | tee /tmp/ab-debug.log
~~~

로그에는 응답 157건이 출력됐습니다. 모두 <code>200 OK</code>였고 <code>Content-Length</code>는 896바이트였습니다. 나머지 43건은 파일에 응답 헤더나 본문이 남아 있지 않았습니다. 따라서 빠진 요청 각각의 상태 코드와 응답 내용은 이 파일만으로 확인할 수 없습니다.

## Nginx 로그에서 찾은 연결 한도 경고

같은 테스트 시간대에 Nginx는 다음 경고를 남겼습니다.

~~~text
10 worker_connections are not enough, reusing connections
~~~

컨테이너 로그는 다음 명령으로 확인할 수 있습니다.

~~~bash
docker compose logs --since 1m nginx
~~~

<code>worker_connections</code>는 워커가 동시에 관리할 수 있는 연결 수의 상한입니다. 클라이언트 연결만 세는 값이 아니며, 워커의 연결 한도가 클라이언트 동시 연결 수와 같다는 보장도 없습니다. Nginx 공식 문서도 프록시 서버 연결 등 워커가 관리하는 다른 연결을 포함한다고 설명합니다: https://nginx.org/en/docs/ngx_core_module.html#worker_connections

이 테스트에서는 워커 하나에 연결 한도 10을 두고, 동시 요청 8개를 보냈습니다. Nginx가 실제로 연결 부족 경고를 남겼으므로, 실행 중 워커의 연결 한도에 부딪혔다고 볼 근거가 있습니다. 다만 이 경고만으로 실패한 요청 43개 각각에 어떤 응답이 갔는지까지 알 수는 없습니다.

## 왜 <code>keepalive_timeout 0</code>에서 실패가 줄 수 있나

<code>keepalive_timeout 10</code>은 응답을 마친 연결이 유휴 상태가 되면 최대 10초 동안 열어 두는 설정입니다. 그 연결은 같은 TCP 연결을 다시 쓰려는 클라이언트가 재사용합니다. Nginx는 로그인 계정이나 사람을 기준으로 연결을 구분하지 않습니다. TCP 연결은 클라이언트의 IP 주소와 포트, 서버의 IP 주소와 포트 조합으로 식별됩니다. 따라서 다른 클라이언트가 기존 소켓을 가져다 쓸 수 없고, 같은 사용자라도 새 TCP 연결을 열면 별도 연결로 취급됩니다.

연결 한도가 빠듯한 상황에서 유휴 Keep-Alive 연결이 남아 있으면 새 TCP 연결이 쓸 자리가 줄어들 수 있습니다. 반대로 <code>keepalive_timeout 0</code>이면 응답 후 연결을 닫아 자리를 더 빨리 비웁니다. 그래서 낮은 연결 한도와 동시 부하가 겹친 테스트에서는 <code>0</code>일 때 실패가 더 적게 관찰될 수 있습니다.

이 결과는 Keep-Alive가 본래 느리다는 뜻이 아닙니다. 연결 한도가 충분한 환경에서는 Keep-Alive가 연결을 다시 만드는 비용을 줄일 수 있습니다. 이번 결과는 연결 한도 10인 워커에 동시 요청 8개를 보내면서, 연결 재사용과 낮은 연결 한도의 영향을 함께 받은 사례입니다.

## 이 테스트로 알 수 있는 것

확인한 것은 동시 부하 중 Nginx가 연결 부족 경고를 남겼고, ApacheBench가 일부 응답 길이를 실패로 집계했다는 점입니다. 실패한 43건의 HTTP 상태 코드와 본문은 verbose 출력에 남지 않아 확인할 수 없었습니다. 따라서 이를 모두 특정 상태 코드 응답이라고 부르거나, Keep-Alive 하나만 실패 원인이라고 단정할 수는 없습니다.

또한 이 명령은 <code>http://</code> 주소를 사용했으므로 TLS 핸드셰이크 비용을 측정한 테스트가 아닙니다. TLS 비용을 비교하려면 HTTPS 주소로 별도 테스트하되, 연결 한도와 동시성 같은 조건을 통제해야 합니다.

Keep-Alive 효과를 비교할 때는 충분한 <code>worker_connections</code>를 설정하고, 같은 요청 수와 동시성으로 여러 번 실행하는 편이 좋습니다. Nginx 경고와 ApacheBench 실패가 남아 있다면 먼저 연결 한도 문제를 분리해야 합니다.
`,
  en: String.raw`
I changed Nginx's <code>keepalive_timeout</code> from <code>0</code> to <code>10</code> and ran ApacheBench (<code>ab</code>). The number of failed requests went up. Keep-Alive is supposed to reuse connections and improve efficiency, so why did the local test seem to show the opposite?

In this experiment, the <code>worker_connections</code> limit became a problem before the benefit of Keep-Alive could be measured.

## Test setup

The test sent HTTP requests to the default Nginx page in Docker. The relevant settings were one worker, a connection limit of ten, and a ten-second Keep-Alive timeout.

~~~nginx
worker_processes 1;

events {
    worker_connections 10;
}

http {
    keepalive_timeout 10;
}
~~~

I used this command:

~~~bash
ab -k -n 200 -c 8 http://localhost:8888/
~~~

<code>-n 200</code> sets 200 requests in total, and <code>-c 8</code> sets a maximum concurrency of eight requests. <code>-k</code> asks for HTTP Keep-Alive so connections can be reused. Even though <code>ab</code> runs as one process, it normally uses up to eight separate TCP connections for concurrent requests. Each connection has a different client-side source port, so each is a distinct TCP connection. The 200 requests are distributed across these connections, and while Keep-Alive remains active, the next request uses the same connection.

<code>-c 8</code> does not mean the test uses exactly eight ports for its entire duration. If the server closes a connection or it is interrupted, <code>ab</code> can open a new TCP connection with a new source port. The server-side port remains 8888.

## A <code>Length</code> failure is not the same as a status-code failure

One run produced this output:

~~~text
Complete requests:      200
Failed requests:        43
  (Connect: 0, Receive: 0, Length: 43, Exceptions: 0)
Keep-Alive requests:    157
Document Length:        896 bytes
HTML transferred:       140672 bytes
~~~

An ApacheBench <code>Length</code> failure means the response body length differed from the length observed in the first response. This field alone does not prove that the HTTP status was anything other than <code>200 OK</code>. See the [ApacheBench documentation](https://httpd.apache.org/docs/2.4/programs/ab.html.en) for details.

I saved verbose output from <code>ab -v 4</code> to a file:

~~~bash
ab -v 4 -k -n 200 -c 8 http://localhost:8888/ 2>&1 | tee /tmp/ab-debug.log
~~~

The log showed 157 responses. Every one was <code>200 OK</code> with a <code>Content-Length</code> of 896 bytes. The other 43 requests had no response headers or body recorded in the file. Their individual status codes and response contents cannot be determined from this file.

## The connection-limit warning in Nginx's log

Around the same test, Nginx logged this warning:

~~~text
10 worker_connections are not enough, reusing connections
~~~

The container log can be inspected with:

~~~bash
docker compose logs --since 1m nginx
~~~

<code>worker_connections</code> sets the maximum number of connections a worker can manage simultaneously. It does not count only client connections, and the worker limit is not a guarantee of the same number of simultaneous client connections. The Nginx documentation notes that other connections managed by the worker, such as connections to proxied servers, are included: https://nginx.org/en/docs/ngx_core_module.html#worker_connections

This test used a worker limit of ten and sent eight concurrent requests. Since Nginx logged a connection-shortage warning, there is evidence that the worker hit its connection limit during the run. The warning does not tell us the individual response received by each of the 43 failed requests.

## Why <code>keepalive_timeout 0</code> can show fewer failures

<code>keepalive_timeout 10</code> keeps a connection open for up to ten seconds when it becomes idle after a response. The same client can reuse that TCP connection for its next request. Nginx does not identify connections by login account or person. A TCP connection is identified by the combination of the client's IP address and port and the server's IP address and port. Another client cannot take over an existing socket; even the same person gets a separate connection when opening a new TCP connection.

When the connection limit is tight, idle Keep-Alive connections can leave fewer slots for new TCP connections. With <code>keepalive_timeout 0</code>, Nginx closes the connection after the response and frees its slot sooner. That can result in fewer failures in a test where concurrency is high relative to the connection limit.

This does not mean Keep-Alive is inherently slower. With enough connection capacity, Keep-Alive can reduce the cost of creating new connections. This run combined connection reuse with a low worker limit of ten and eight concurrent requests.

## What this test tells us

We observed an Nginx connection-shortage warning during concurrent load, and ApacheBench classified some responses as length failures. The verbose output did not record the HTTP status codes or bodies for the 43 failed requests. So we cannot label every one as a particular HTTP status or conclude that Keep-Alive alone caused the failures.

This command also used an <code>http://</code> URL, so it did not measure TLS handshake cost. To compare TLS costs, run a separate test against an HTTPS URL while controlling conditions such as the connection limit and concurrency.

For a Keep-Alive comparison, set <code>worker_connections</code> high enough and repeat runs with the same request count and concurrency. If Nginx warnings or ApacheBench failures remain, isolate the connection-limit issue first.
`,
}
