import { getPastMarathonList } from "@/lib/pages";

// 지난 대회 목록 (대회일정 페이지의 "지난 대회 보기" 버튼이 불러가요)
export async function GET() {
  return Response.json(await getPastMarathonList());
}
