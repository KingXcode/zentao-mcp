import path from "node:path";

import { config as loadEnv } from "dotenv";

import { parseEnvCredential } from "./credential-env-codec.mjs";
import { parseEnvToken } from "./token-env-codec.mjs";

const VALID_WEB_URL_STYLES = new Set(["path_info", "get"]);

export function loadRuntimeConfig(envPath) {
  const envResult = loadEnv({ path: envPath, quiet: true, processEnv: {} });
  if (envResult.error) throw new Error(`无法加载 ${envPath}：${envResult.error.message}`);
  const values = envResult.parsed || {};
  const baseUrl = values.ZENTAO_BASE_URL?.trim();
  if (!baseUrl) throw new Error("缺少环境变量 ZENTAO_BASE_URL");
  const webUrlStyle = values.ZENTAO_WEB_URL_STYLE?.trim().toLowerCase() || "path_info";
  if (!VALID_WEB_URL_STYLES.has(webUrlStyle)) {
    throw new Error("ZENTAO_WEB_URL_STYLE 必须是 path_info 或 get");
  }
  const timeoutMs = Number(values.ZENTAO_TIMEOUT_MS || 15000);
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error("ZENTAO_TIMEOUT_MS 必须是有限的正数");
  }
  const accountEncoding = values.ZENTAO_ACCOUNT_ENCODING?.trim();
  const passwordEncoding = values.ZENTAO_PASSWORD_ENCODING?.trim();
  return {
    envPath: path.resolve(envPath),
    baseUrl,
    webUrlStyle,
    apiPrefix: values.ZENTAO_API_PREFIX?.trim() || "/api.php/v1",
    initialToken: parseEnvToken(
      values.ZENTAO_TOKEN?.trim() || "",
      values.ZENTAO_TOKEN_ENCODING?.trim(),
    ),
    account: parseEnvCredential(
      accountEncoding ? values.ZENTAO_ACCOUNT || "" : values.ZENTAO_ACCOUNT?.trim() || "",
      accountEncoding,
    ),
    password: parseEnvCredential(
      values.ZENTAO_PASSWORD || "",
      passwordEncoding,
    ),
    timeoutMs,
  };
}
