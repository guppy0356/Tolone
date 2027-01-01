/**
 * Test: ユーザーストーリーを確かめる。操作したら、どうなるか。
 *
 * やること
 * - README.md の条件 1 つにつき、テストを 1 つ書く。名前は、その条件の文にする。
 * - Container から描き、偽のサーバーにつなぐ。画面からサーバーまでを、通しで確かめる。
 * - 人が見るもの（ラベル、ボタンの名前、文言）で探して操作する。
 *
 * やらないこと
 * - `describe` でも `beforeEach` でも囲まない。準備から確認までが、テスト 1 つの中で読める。
 * - 見た目の状態を確かめない。それは story が確かめる。
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import type { Todo } from "../../../api/Todo.api";
import { worker } from "../../../mocks/browser";
import { todoHandlers } from "../../../mocks/handlers";
import { TodoListContainer } from "./TodoList.container";

await worker.start({ quiet: true, onUnhandledFrame: "bypass" });

/** 渡したタスクだけがあるサーバーにつないで、画面を開く。 */
function openTodoList(todos: Todo[]) {
  worker.use(...todoHandlers(todos));
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <TodoListContainer />
    </QueryClientProvider>,
  );
}

const milk: Todo = { id: "1", title: "牛乳を買う", description: "", completed: false };
const dentist: Todo = { id: "2", title: "歯医者を予約する", description: "", completed: false };

test("登録したタスクは一覧に加わる", async () => {
  const screen = await openTodoList([]);

  await screen.getByLabelText("タイトル").fill("本を返す");
  await screen.getByLabelText("内容").fill("図書館は 19 時まで");
  await screen.getByRole("button", { name: "登録" }).click();

  const task = screen.getByRole("listitem");
  await expect.element(task).toMatchTextContent("本を返す");
  await expect.element(task).toMatchTextContent("図書館は 19 時まで");
  await expect.element(screen.getByLabelText("タイトル")).toHaveValue("");
  await expect.element(screen.getByLabelText("内容")).toHaveValue("");
});

test("内容が空でも、タスクを登録できる", async () => {
  const screen = await openTodoList([]);

  await screen.getByLabelText("タイトル").fill("本を返す");
  await screen.getByRole("button", { name: "登録" }).click();

  await expect.element(screen.getByRole("listitem")).toMatchTextContent("本を返す");
});

test("タイトルが無いタスクは登録できない", async () => {
  const screen = await openTodoList([]);
  const title = screen.getByLabelText("タイトル");
  const submit = screen.getByRole("button", { name: "登録" });

  await title.fill("   ");
  await submit.click();
  await expect.element(screen.getByRole("alert")).toHaveTextContent("タイトルを入力してください");

  // 続けて正しく登録し、1 件だけになるのを見る。先の操作が届いていれば、2 件になる。
  await title.fill("本を返す");
  await submit.click();
  await expect.element(screen.getByText("本を返す")).toBeVisible();
  expect(screen.getByRole("listitem").elements()).toHaveLength(1);
});

test("完了したタスクは、ページの下部に移る", async () => {
  const screen = await openTodoList([milk, dentist]);
  const tasks = screen.getByRole("listitem");
  await expect.element(tasks.first()).toMatchTextContent("牛乳を買う");

  await screen.getByRole("button", { name: "「牛乳を買う」を完了にする" }).click();

  await expect.element(tasks.first()).toMatchTextContent("歯医者を予約する");
  await expect.element(tasks.last()).toMatchTextContent("牛乳を買う");
});
