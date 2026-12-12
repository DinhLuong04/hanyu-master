import { truncates } from "bcryptjs";

export function isSafeNewPassword(value: string) {
  return value.length >= 12 && value.length <= 128 && !truncates(value);
}
