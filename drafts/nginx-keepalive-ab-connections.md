# Nginx에서 Keep-Alive를 켰더니 `ab` 실패가 늘어난 이유

Nginx의 `keepalive_timeout`을 `0`에서 `10`으로 바꾸고 ApacheBench(`ab`)를 실행했더니, 오히려 실패 요청이 늘었다. Keep-Alive는 연결을 재사용해서 더 빠르게 만든다고 알고 있었는데 왜 이런 결과가 나왔을까?

이번 테스트에서는 Keep-Alive 자체의 장점보다 `worker_connections` 한도가 먼저 발목을 잡았다.

## 테스트 설정

Nginx는 Docker 컨테이너 안에서 워커 하나로 실행했다. 관련 설정은 다음과 같다.

~~~nginx
worker_processes 1;

events {
    worker_connections 10;
}

http {
    keepalive_timeout 10;
}
~~~

요청은 다음 명령으로 보냈다.

~~~bash
ab -k -n 200 -c 8 http://localhost:8888/
~~~

`-n 200`은 총 200개 요청, `-c 8`은 동시에 처리할 요청 수를 최대 8개로 설정한다. `-k`는 HTTP Keep-Alive를 요청해 연결을 재사용한다. `ab`가 하나의 프로세스로 실행되더라도 동시 요청을 위해 보통 별도의 TCP 연결을 최대 8개 사용한다. 각 연결은 클라이언트 쪽 출발지 포트가 달라 서로 다른 연결이다. 총 200개 요청은 이 연결들에 나눠 보내고, Keep-Alive가 유지되는 동안 같은 연결에서 다음 요청을 보낸다.

`-c 8`이 테스트 내내 포트를 정확히 8개만 쓴다는 뜻은 아니다. 서버가 연결을 닫거나 연결이 끊겨 새 TCP 연결을 열면 새 출발지 포트를 사용할 수 있다. 서버 쪽 포트는 계속 8888이다.

## `Length` 실패는 상태 코드 실패와 다르다

문제가 된 실행에서는 이런 결과가 나왔다.

~~~text
Complete requests:      200
Failed requests:        43
  (Connect: 0, Receive: 0, Length: 43, Exceptions: 0)
Keep-Alive requests:    157
Document Length:        896 bytes
HTML transferred:       140672 bytes
~~~

ApacheBench의 `Length` 실패는 첫 응답의 본문 길이와 다른 응답을 받았다는 뜻이다. 이 결과만으로 그 응답의 HTTP 상태 코드가 200이 아니었다고 단정할 수는 없다. [ApacheBench 문서](https://httpd.apache.org/docs/2.4/programs/ab.html.en)

`ab -v 4`로 저장한 `/tmp/ab-debug.log`에는 응답 157건이 출력됐다. 모두 `200 OK`였고 본문 길이는 896바이트였다. 나머지 43건은 그 파일에 응답 헤더나 본문이 남아 있지 않았다. 따라서 빠진 요청 각각이 어떤 HTTP 상태로 끝났는지, 실제 본문이 무엇이었는지는 그 파일만으로 확인할 수 없다.

## Nginx 로그에서 찾은 원인

같은 시간대에 Nginx는 다음 경고를 남겼다.

~~~text
10 worker_connections are not enough, reusing connections
~~~

`worker_connections`는 워커가 관리하는 동시 연결 수의 상한이다. 클라이언트 연결만 세는 값이 아니며, 설정한 값만큼의 클라이언트 연결을 항상 보장하지도 않는다. [Nginx 공식 문서](https://nginx.org/en/docs/ngx_core_module.html#worker_connections)

이번 구성은 워커 하나에 연결 한도 10이고, 부하 테스트는 동시 요청 8개였다. Nginx 로그에 연결 부족 경고가 함께 찍혔으므로, 이 실행은 연결 한도에 부딪힌 상태에서 진행된 것으로 볼 수 있다.

## 왜 `keepalive_timeout 0`에서 실패가 줄 수 있나

`keepalive_timeout 10`은 응답을 마친 연결이 유휴 상태가 되면 최대 10초 동안 열어 두는 설정이다. 그 연결은 같은 TCP 연결을 다시 쓰려는 클라이언트가 재사용한다. Nginx는 로그인 계정이나 사람을 기준으로 연결을 구분하지 않는다. TCP 연결은 클라이언트의 IP 주소와 포트, 서버의 IP 주소와 포트 조합으로 식별된다. 따라서 다른 클라이언트가 기존 소켓을 가져다 쓸 수 없고, 같은 사용자라도 새 TCP 연결을 열면 별도 연결로 취급된다.

연결 한도가 빠듯한 상황에서 유휴 Keep-Alive 연결이 남아 있으면 새 연결이 쓸 자리가 줄어든다. 반대로 `keepalive_timeout 0`이면 응답 후 연결을 닫아 자리를 더 빨리 비운다. 그래서 낮은 연결 한도와 높은 동시성이 겹치면 `0`에서 실패가 더 적게 관찰될 수 있다.

이것은 Keep-Alive가 본래 느리다는 뜻은 아니다. 연결 한도를 충분히 확보하지 않은 상태에서 Keep-Alive의 연결 재사용과 동시 부하를 함께 시험한 결과다. Keep-Alive는 연결 생성 비용을 줄일 수 있지만, 열려 있는 연결은 워커의 연결 한도에 포함된다.

## 정리

- `keepalive_timeout`은 응답을 늦추는 값이 아니라, 응답 뒤 유휴 연결을 유지하는 시간이다.
- Keep-Alive 연결은 그 연결을 연 클라이언트가 재사용한다. 다른 클라이언트가 같은 TCP 소켓을 공유하지 않는다.
- `worker_connections 10`에 `ab -c 8 -k`를 걸었을 때 Nginx가 연결 부족 경고를 남겼고, ApacheBench는 43건을 `Length` 실패로 집계했다.
- 실패한 43건의 상태 코드와 본문은 저장된 `ab` 로그에 없어 확인할 수 없다. 관찰한 사실과 원인 추정은 구분해야 한다.
- 연결 한도를 1024로 높인 같은 테스트에서는 실패가 0건이었다.

Keep-Alive 효과를 비교하려면 `worker_connections`를 충분히 높이고, 요청 수와 동시성을 동일하게 맞춘 뒤 여러 번 실행해야 한다. 실패가 남아 있는 실행의 처리량만으로 타임아웃 값을 평가하면 연결 한도 문제와 성능 차이를 구분하기 어렵다.
