# 포새이큰 라이크 (로블록스 버전)

먼저 들어온 사람이 **킬러**, 나머지는 **생존자**예요. 혼자 있을 때는 도망 다니는 봇 3명을 때리며 연습하고, 친구가 들어오면 중간에도 같이 할 수 있어요.

> ⚠️ 이 코드는 아직 로블록스 스튜디오에서 실행해 보지 못했어요. 첫 실행에서 오류가 나면 Output 창의 빨간 글씨를 알려 주세요.

## 만드는 방법 (처음 한 번만)

1. **Roblox Studio**를 설치하고 로그인해요. https://create.roblox.com
2. 새 프로젝트를 만들 때 **Baseplate** 템플릿을 골라요.
3. 왼쪽 **Explorer** 창이 안 보이면 `View` 탭 > `Explorer`, `Output`을 켜요.
4. **서버 스크립트**
   - `ServerScriptService`에 마우스를 올리고 `+` 버튼 > **Script**를 추가해요.
   - 이름을 `GameServer`로 바꿔요.
   - `ServerScriptService/GameServer.server.lua` 파일의 내용을 전부 복사해서 붙여 넣어요.
5. **클라이언트 스크립트**
   - `StarterPlayer` > `StarterPlayerScripts`에 `+` 버튼 > **LocalScript**를 추가해요.
   - 이름을 `ClientHud`로 바꿔요.
   - `StarterPlayer/StarterPlayerScripts/ClientHud.client.lua` 파일의 내용을 전부 복사해서 붙여 넣어요.
6. 위쪽 **Play** 버튼(▶)을 눌러 실행해요.

## 조작

| 역할 | 조작 |
|---|---|
| 킬러 | 마우스 클릭 = 공격, Shift = 돌진 (5초에 한 번) |
| 생존자 | Shift = 달리기 (스태미나가 줄어요) |

## 친구와 같이 하기

1. 맨 위 `File` > **Publish to Roblox**로 올려요.
2. 로블록스 사이트에서 그 게임의 **공개 설정**을 바꿔요 (친구만 들어오게 하려면 비공개 서버).
3. **본인이 먼저 들어가야 킬러**가 돼요. 그다음 친구가 들어오면 생존자예요.
4. 킬러가 나가면 다음에 들어온 사람이 킬러가 돼요.

## 바꾸고 싶을 때

`GameServer.server.lua` 맨 위의 `CONFIG`에서 속도, 공격 범위, 피해량, 봇 수를 바꿀 수 있어요.
- `BotCount = 0`이면 봇이 없어요.
- `GenerateMap = false`면 벽을 만들지 않아요 (직접 만든 맵을 쓸 때).

## 아직 없는 것 (다음 단계)

- 발전기를 고치고 탈출하는 목표
- 칼 휘두르는 애니메이션, 심장 소리와 추격 음악 (소리 파일이 필요해요)
- 직접 만든 맵, 킬러 종류 늘리기
