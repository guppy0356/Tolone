/**
 * Story: 見え方を確かめる。このデータなら、どう見えるか。
 *
 * やること
 * - 状態 1 つにつき、story を 1 つ書く。名前は、そのとき見えるものにする。
 * - Component に props を渡して、状態を作る。サーバーは要らない。
 * - 目で見て分かることを、`play` でも確かめる。崩れたらテストが落ちる。
 *
 * やらないこと
 * - 操作した結果を確かめない。それは test が確かめる。
 */
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";
import { TodoListComponent } from "./TodoList.component";

const meta = {
  title: "todo/TodoList",
  component: TodoListComponent,
  args: { todos: [], isPending: false, addTodo: fn(), completeTodo: fn() },
} satisfies Meta<typeof TodoListComponent>;

export default meta;

type Story = StoryObj<typeof meta>;

const longTitle = "引っ越しの見積もりを 3 社から取って、いちばん安い会社に日程を伝える。".repeat(5);

export const LongTitle: Story = {
  name: "長すぎるタイトルは ... で省略する",
  args: { todos: [{ id: "1", title: longTitle, description: "", completed: false }] },
  play: async ({ canvas }) => {
    const title = canvas.getByText(longTitle);
    await expect(title).toHaveStyle({ textOverflow: "ellipsis", whiteSpace: "nowrap" });
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth);
    await expect(canvas.getByRole("button", { name: /完了にする/ })).toBeVisible();
  },
};

export const Completed: Story = {
  name: "完了したタスクには取り消し線が付く",
  args: { todos: [{ id: "1", title: "牛乳を買う", description: "", completed: true }] },
  play: async ({ canvas }) => {
    const title = canvas.getByText("牛乳を買う");
    await expect(getComputedStyle(title).textDecorationLine).toBe("line-through");
  },
};

export const Loading: Story = {
  name: "読み込み中も、フォームは使える",
  args: { isPending: true },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("読み込み中")).toBeVisible();
    await userEvent.type(canvas.getByLabelText("タイトル"), "本を返す");
    await expect(canvas.getByLabelText("タイトル")).toHaveValue("本を返す");
  },
};
