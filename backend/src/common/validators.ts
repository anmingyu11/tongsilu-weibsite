import {
  registerDecorator,
  type ValidationArguments,
  type ValidationOptions,
} from 'class-validator';

export const PHONE_MESSAGE =
  'Phone must be 5-40 characters and may only contain digits, spaces, + - ( ) .';

/**
 * phone：5–40 字符，仅允许数字、空格、+ - ( ) .（契约）。
 * 用单个自定义校验器，保证任意失败原因都返回同一条明确信息。
 */
export function IsPhone(validationOptions?: ValidationOptions): PropertyDecorator {
  return function (object: object, propertyName: string | symbol): void {
    if (typeof propertyName !== 'string') {
      return;
    }
    registerDecorator({
      name: 'isPhone',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown): boolean {
          return (
            typeof value === 'string' &&
            value.length >= 5 &&
            value.length <= 40 &&
            /^[0-9+\-(). ]+$/.test(value)
          );
        },
        defaultMessage(args: ValidationArguments): string {
          return `${args.property} must be 5-40 characters and may only contain digits, spaces, + - ( ) .`;
        },
      },
    });
  };
}
