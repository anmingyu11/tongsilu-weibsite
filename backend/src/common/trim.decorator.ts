import { Transform } from 'class-transformer';
import type { TransformFnParams } from 'class-transformer';

const trimString = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

const trimArray = ({ value }: TransformFnParams): unknown =>
  Array.isArray(value)
    ? value.map((item) => (typeof item === 'string' ? item.trim() : item))
    : value;

/** 契约：所有字符串入库前 trim。校验（长度/枚举/格式）发生在 trim 之后。 */
export function Trim(): PropertyDecorator {
  return Transform(trimString);
}

/** 字符串数组逐项 trim（categories）。 */
export function TrimEach(): PropertyDecorator {
  return Transform(trimArray);
}
