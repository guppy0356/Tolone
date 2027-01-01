/**
 * Form schema: フォームの検証と、フォームの値の型を持つ。
 *
 * やること
 * - 検証の決まりと、通らなかったときの文言を zod で書く。文言を表示するのは Component。
 * - フォームの値の型を、スキーマから作る（`z.infer`）。スキーマと型がずれない。
 *
 * やらないこと
 * - 生成された契約のスキーマを使い回さない。「空白だけは不可」のような決まりは、契約には無い。
 * - React も react-hook-form も使わない。`useForm` に渡すのは component hook。
 */
import { z } from "zod";

/** 先に前後の空白を取るので、空白だけのタイトルも空として弾かれる。内容は空でもよい。 */
export const todoListFormSchema = z.object({
  title: z.string().trim().min(1, "タイトルを入力してください"),
  description: z.string().trim(),
});

export type TodoListFormValues = z.infer<typeof todoListFormSchema>;
