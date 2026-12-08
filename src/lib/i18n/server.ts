import "server-only";
import { cookies } from "next/headers";
import { DEFAULT_LANG, getDict, isLang, type Lang } from "./dict";

export const LANG_COOKIE = "lang";

export async function getLang(): Promise<Lang> {
  const c = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(c) ? c : DEFAULT_LANG;
}

export async function getT() {
  const lang = await getLang();
  return { lang, t: getDict(lang) };
}
