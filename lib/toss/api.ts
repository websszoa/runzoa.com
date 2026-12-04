import "server-only";

import { request } from "node:https";

// 앱인토스 서버 API (mTLS 인증서로 런조아 미니앱인지 확인해요)
// 인증서는 2027-12-29에 만료돼요. 그 전에 콘솔에서 다시 발급해 환경 변수를 바꿔야 해요.
const HOST = "apps-in-toss-api.toss.im";
const BASE_PATH = "/api-partner/v1/apps-in-toss";
const TIMEOUT_MS = 10_000;

/** 토스가 요청을 거절했을 때 (errorCode 예: 4011 잘못된 인증 코드, 4095 호출 한도 초과, 5004 승인 안 된 문구) */
export class TossApiError extends Error {
  constructor(
    readonly code: string,
    reason: string,
  ) {
    super(`토스 API 오류 ${code}: ${reason}`);
  }
}

/** 환경 변수에는 인증서 파일을 base64 한 줄로 바꿔서 넣어요. */
function readPem(name: "TOSS_MTLS_CERT" | "TOSS_MTLS_KEY"): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} 환경 변수가 필요합니다.`);
  return Buffer.from(value, "base64").toString("utf8");
}

async function callToss<T>(
  path: string,
  body: object,
  headers: Record<string, string> = {},
): Promise<T> {
  const payload = JSON.stringify(body);
  const cert = readPem("TOSS_MTLS_CERT");
  const key = readPem("TOSS_MTLS_KEY");

  const { status, text } = await new Promise<{ status: number; text: string }>(
    (resolve, reject) => {
      const req = request(
        {
          host: HOST,
          path: `${BASE_PATH}${path}`,
          method: "POST",
          cert,
          key,
          signal: AbortSignal.timeout(TIMEOUT_MS),
          headers: {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(payload),
            ...headers,
          },
        },
        (res) => {
          const chunks: Buffer[] = [];
          res.on("data", (chunk: Buffer) => chunks.push(chunk));
          res.on("error", reject);
          res.on("end", () =>
            resolve({ status: res.statusCode ?? 0, text: Buffer.concat(chunks).toString("utf8") }),
          );
        },
      );
      req.on("error", reject);
      req.end(payload);
    },
  );

  let json: {
    resultType?: string;
    success?: T;
    error?: { errorCode?: string; reason?: string };
  };
  try {
    json = JSON.parse(text);
  } catch {
    throw new TossApiError(`HTTP_${status}`, "JSON이 아닌 응답");
  }
  // 업무 오류도 HTTP 200으로 오기 때문에 resultType을 꼭 확인해요.
  if (json.resultType !== "SUCCESS" || json.success === undefined) {
    throw new TossApiError(json.error?.errorCode ?? `HTTP_${status}`, json.error?.reason ?? "");
  }
  return json.success;
}

/** 미니앱이 보낸 일회용 코드 → 토스 익명 키 (코드를 바꿔야만 알 수 있어서 본인 확인이 돼요) */
export async function exchangeAnonKey(code: string): Promise<string> {
  const { anonKey } = await callToss<{ anonKey: string }>("/users/anon-key/exchange", { code });
  if (!anonKey) throw new Error("토스 익명 키가 비어 있습니다.");
  return anonKey;
}

/** 승인된 문구로 한 명에게 푸시 보내기 */
export async function sendTossMessage(
  anonKey: string,
  templateSetCode: string,
  context: Record<string, string>,
): Promise<void> {
  await callToss(
    "/messenger/send-message",
    { templateSetCode, context },
    { "x-anon-key": anonKey },
  );
}
