# 테이머 그림 파일 넣는 곳

이 폴더에 `manifest.json`과 파츠 PNG를 넣으면 게임이 코드 그림 대신 이 그림으로 테이머를 그려요.
`manifest.json`이 없으면 지금처럼 코드 그림을 씁니다.

**쓸 권리가 있는 그림만** 넣어 주세요(직접 그림, 의뢰, 게임 사용 허락된 구매 에셋). 다른 게임에서 뽑은 그림은 안 돼요.

## 규칙
- 배경 투명 PNG, 모든 파츠는 같은 캔버스 크기(예: 512×640)에 같은 위치 기준으로 그림.
- `foot`: 캔버스에서 발바닥 가운데 좌표. `height`: 캔버스에서 캐릭터 키(px).
- `tint`에 넣은 머리 파츠는 흰색·회색으로 그리면 게임에서 머리 색을 입혀요.

## 예시 manifest.json
```json
{
  "size": [512, 640], "foot": [256, 620], "height": 580,
  "order": ["back","hair_back","body","face","bot","shoe","top","hair_front","hat","hand"],
  "tint": ["hair_back","hair_front"],
  "parts": {
    "body":       {"0": "body_light.png", "1": "body_tan.png"},
    "face":       {"0": "face_basic.png", "1": "face_smile.png"},
    "hair_back":  {"2": "hair_long_back.png"},
    "hair_front": {"0": "hair_short.png", "2": "hair_long_front.png"},
    "top":        {"default": "top_tee.png", "hoodie": "top_hoodie.png"},
    "bot":        {"default": "bot_shorts.png"},
    "shoe":       {"default": "shoe_sneaker.png"},
    "hat":        {"wizhat": "hat_wizard.png"}
  }
}
```
- body는 피부색 번호, face는 표정 번호, hair_*는 머리 모양 번호로 고름(없으면 "0").
- top/bot/shoe/hat/hand/back은 상점 의상 id로 고름(없으면 "default", 그것도 없으면 그 부위는 안 그림).
