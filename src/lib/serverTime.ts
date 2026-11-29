import { format, isValid, parseISO } from "date-fns";

/**
 * 后端时间字段是 LocalDateTime：北京时间，序列化成不带时区的 `2026-11-29T12:00:00`。
 * 全站一律按北京时间显示和输入，浏览器在别的时区也一样。
 *
 * 两种 Date 别混用：
 * - 真实时刻：parseServerTime 的返回值，用来和 Date.now() 比较、算倒计时。
 * - 北京墙钟：本地字段（getHours 等）等于北京时间的 Date，只喂给 date-fns 的 format 和日期选择器。
 */
const BEIJING_OFFSET_MS = 8 * 3600_000;

/** 解析成真实时刻；不带时区的按北京时间 */
export function parseServerTime(value?: string | null): Date | null {
  if (!value) return null;
  const zoned = value.includes("T") && !/(Z|[+-]\d{2}:?\d{2})$/i.test(value) ? `${value}+08:00` : value;
  const d = parseISO(zoned);
  return isValid(d) ? d : null;
}

/** 真实时刻 → 北京墙钟 */
export function toBeijingWall(instant: Date): Date {
  const b = new Date(instant.getTime() + BEIJING_OFFSET_MS);
  return new Date(
    b.getUTCFullYear(),
    b.getUTCMonth(),
    b.getUTCDate(),
    b.getUTCHours(),
    b.getUTCMinutes(),
    b.getUTCSeconds(),
    b.getUTCMilliseconds()
  );
}

/** 北京墙钟 → 真实时刻 */
export function fromBeijingWall(wall: Date): Date {
  return new Date(
    Date.UTC(
      wall.getFullYear(),
      wall.getMonth(),
      wall.getDate(),
      wall.getHours(),
      wall.getMinutes(),
      wall.getSeconds(),
      wall.getMilliseconds()
    ) - BEIJING_OFFSET_MS
  );
}

/** 现在的北京墙钟，给日期选择器当默认值 */
export const beijingNow = () => toBeijingWall(new Date());

/** 按北京时间格式化一个真实时刻 */
export const formatBeijing = (instant: Date, pattern: string) => format(toBeijingWall(instant), pattern);

/** 真实时刻 → 后端要的不带时区字符串 */
export const toServerString = (instant: Date) => formatBeijing(instant, "yyyy-MM-dd'T'HH:mm:ss");
