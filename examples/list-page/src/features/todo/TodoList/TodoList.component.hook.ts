/**
 * Component hook: この画面だけの状態を持つ。
 *
 * やること
 * - 入力中の値を、react-hook-form の `useForm` で持つ。
 * - 表示する行を view model で作り、`useMemo` で使い回す。
 * - 入力中の値が要る操作（登録）だけを、`handleSubmit` で包む。
 * - 受け取るものと返すものの型に、名前を付ける。中を読まなくても、出入りが分かる。
 *
 * やらないこと
 * - container hook を呼ばない。データと操作は引数で受け取る。
 * - 並べ替えも検証も書かない。view model と form schema に任せる。
 * - 入力中の値を使わない操作（完了）は受け取らない。Component が直接呼ぶ。
 */
import { useMemo, type BaseSyntheticEvent } from "react";
import { useForm, type UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { CreateTodoInput, Todo } from "../../../api/Todo.api";
import { todoListFormSchema, type TodoListFormValues } from "./TodoList.schema";
import { toTodoRows, type TodoRow } from "./TodoList.view-model";

export interface TodoListComponentParams {
  todos: Todo[];
  addTodo: (input: CreateTodoInput) => Promise<void>;
}

export interface TodoListComponentState {
  rows: TodoRow[];
  register: UseFormRegister<TodoListFormValues>;
  handleSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
  titleError?: string;
}

export function useTodoListComponent({
  todos,
  addTodo,
}: TodoListComponentParams): TodoListComponentState {
  const rows = useMemo(() => toTodoRows(todos), [todos]);

  const {
    register,
    handleSubmit: validate,
    reset,
    formState: { errors },
  } = useForm<TodoListFormValues>({
    resolver: zodResolver(todoListFormSchema),
    defaultValues: { title: "", description: "" },
  });

  /** 登録が終わってから入力欄を空にする。失敗したときは次の行に進まないので、入力が残る。 */
  const handleSubmit = validate(async (values) => {
    await addTodo(values);
    reset();
  });

  return { rows, register, handleSubmit, titleError: errors.title?.message };
}
