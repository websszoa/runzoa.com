// 비회원 얼굴 그림 (public/face의 face01 ~ face10 · 오른쪽 메뉴와 로그인 창에서 사용)
// 그림을 추가하면 숫자만 바꾸면 돼요.
const FACE_COUNT = 10;

/** 얼굴 그림 주소 하나를 랜덤으로. 서버 화면과 달라지지 않게, 열 때만 그려지는 곳에서 쓰세요. */
export function getRandomFace(): string {
  const number = Math.floor(Math.random() * FACE_COUNT) + 1;
  return `/face/face${String(number).padStart(2, "0")}.webp`;
}
