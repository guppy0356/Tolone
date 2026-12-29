import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { render, cleanup } from "vitest-browser-react";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { router } from "./router";
import { worker } from "./mocks/browser";
import { createHandlers } from "./mocks/handlers";

beforeAll(async () => {
  await worker.start({ onUnhandledFrame: "bypass", quiet: true });
});
beforeEach(() => {
  worker.resetHandlers(...createHandlers());
});
afterEach(async () => {
  await cleanup();
  vi.restoreAllMocks();
});
afterAll(() => worker.stop());

async function openPage(path = "/tickets") {
  const app = createRouter({
    routeTree: router.routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  const client = new QueryClient();
  await render(
    <QueryClientProvider client={client}>
      <RouterProvider router={app} />
    </QueryClientProvider>,
  );
}
const train = "空飛ぶ鉱山列車",
  concert = "海辺の音楽会",
  cave = "水晶の洞窟探訪",
  dinner = "灯台レストランの晩餐",
  walk = "星空の散歩道";
const button = (name: string) => page.getByRole("button", { name, exact: true });
const row = (name: string) => page.getByRole("article", { name });
const visible = async (text: string) => {
  await expect.element(page.getByText(text, { exact: true })).toBeVisible();
};
const day = (offset: number) =>
  new Date(Date.now() + (9 + 24 * offset) * 3600000).toISOString().slice(0, 10);
const radio = (name: string) => page.getByRole("radio", { name, exact: false });
const search = () => button("検索").click();
const submit = () => button("予約する").click();
const party = async (adults: number, children: number) => {
  await page
    .getByRole("combobox", { name: "大人（12歳以上）", exact: false })
    .selectOptions(String(adults));
  await page
    .getByRole("combobox", { name: "子ども（4〜11歳）", exact: false })
    .selectOptions(String(children));
};
async function order(...names: string[]) {
  await expect
    .poll(() =>
      page
        .getByRole("article")
        .elements()
        .map((el) => names.find((n) => el.textContent?.includes(n))),
    )
    .toEqual(names);
}
async function openTrain() {
  await openPage();
  await button(train).click();
}
async function tomorrow() {
  await expect.element(page.getByLabelText("利用日")).toHaveValue(day(0));
  await page.getByLabelText("利用日").fill(day(1));
  await search();
  await expect.element(button(walk)).toBeVisible();
}
test("機能 1: チケットごとに、名前、種類、大人 1 人の料金、所要時間、使えるエリアが見える。", async () => {
  await openPage();
  for (const [name, type, price, duration, area] of [
    [train, "優先入場", "1,550", "30", "鉱山の谷"],
    [concert, "ショー指定席", "2,400", "60", "貝がら劇場"],
    [cave, "ガイドツアー", "2,400", "45", "鉱山の谷"],
    [dinner, "食事付き", "3,980", "90", "港町"],
  ]) {
    for (const value of [name, type, "大人1人 " + price + "円", duration + "分", area])
      await expect.poll(() => row(name).element().textContent).toContain(value);
  }
});
test("機能 1: 選んだ利用日に空きが 1 つもないチケットには「売り切れ」と出る。", async () => {
  await openPage();
  await expect.poll(() => row(dinner).element().textContent).toContain("売り切れ");
  await expect.poll(() => row(train).element().textContent).not.toContain("売り切れ");
  await tomorrow();
  await expect.poll(() => row(dinner).element().textContent).not.toContain("売り切れ");
});
test("機能 1: 一覧は料金の安い順、高い順、名前の順に並べ替えられる。", async () => {
  await openPage();
  const names = [train, concert, cave, dinner].sort(new Intl.Collator("ja").compare);
  const tied = names.filter((n) => n === concert || n === cave);
  await order(train, ...tied, dinner);
  for (const [sort, expected] of [
    ["priceDesc", [dinner, ...tied, train]],
    ["nameAsc", names],
    ["priceAsc", [train, ...tied, dinner]],
  ] as const) {
    await page.getByRole("combobox", { name: "並び順", exact: false }).selectOptions(sort);
    await search();
    await order(...expected);
  }
});
test("機能 2: チケットの名前か説明に含まれる言葉を入れると、当てはまるチケットだけが残る。", async () => {
  await openPage();
  await expect.element(row(train)).toBeVisible();
  await page.getByLabelText("キーワード").fill("  水晶の洞窟  ");
  await search();
  await order(train, cave);
  await page.getByLabelText("キーワード").fill("楽団");
  await search();
  await order(concert);
});
test("機能 2: 種類、利用日、大人 1 人の料金の上限を組み合わせて絞り込める。", async () => {
  await openPage();
  await tomorrow();
  await page.getByRole("combobox", { name: "種類", exact: false }).selectOptions("ガイドツアー");
  await page.getByRole("spinbutton", { name: "大人料金の上限", exact: false }).fill("1550");
  await search();
  await order(walk);
  await page.getByRole("spinbutton", { name: "大人料金の上限", exact: false }).fill("1200");
  await page.getByLabelText("利用日").fill(day(0));
  await search();
  await visible("条件に合うチケットがありません");
});
test("機能 2: 当てはまるチケットが 1 つもないときは「条件に合うチケットがありません」と出て、条件をまとめて外せる。", async () => {
  await openPage();
  await tomorrow();
  await page.getByLabelText("キーワード").fill("灯台");
  await page.getByRole("combobox", { name: "種類", exact: false }).selectOptions("食事付き");
  await page.getByRole("spinbutton", { name: "大人料金の上限", exact: false }).fill("0");
  await search();
  await visible("条件に合うチケットがありません");
  await button("条件を解除").click();
  await expect.element(page.getByLabelText("キーワード")).toHaveValue("");
  await expect.element(page.getByLabelText("利用日")).toHaveValue(day(0));
  await expect.element(page.getByRole("combobox", { name: "種類", exact: false })).toHaveValue("");
  await expect
    .element(page.getByRole("spinbutton", { name: "大人料金の上限", exact: false }))
    .toHaveValue(null);
  await expect.element(row(train)).toBeVisible();
  await expect.element(row(dinner)).toBeVisible();
});
test("機能 3: チケットを選ぶと、説明、大人と子どもの料金、所要時間、注意書きが見える。", async () => {
  await openTrain();
  await visible("専用入口から乗り込み、渓谷を駆け抜ける列車で水晶の洞窟を探検します。");
  await visible("大人 1,550円・子ども 770円・30分");
  await visible("身長110cm以上の方が対象です。");
  await visible("開始時刻までに専用入口にお越しください。");
});
test("機能 3: 選んだ利用日の時間帯がすべて並び、時間帯ごとに残りの人数が見える。", async () => {
  await openTrain();
  for (const [time, n] of [
    ["09", 0],
    ["10", 2],
    ["11", 5],
    ["13", 4],
    ["15", 1],
  ])
    await expect.element(radio(time + ":00〜" + time + ":30 残り" + n + "人")).toBeVisible();
  expect(page.getByRole("radio").elements()).toHaveLength(5);
});
test("機能 3: 残りが 5 人以下の時間帯には「残りわずか」、0 人の時間帯には「売り切れ」と出る。", async () => {
  await openTrain();
  await expect.element(radio("09:00〜09:30 残り0人 売り切れ")).toBeDisabled();
  await expect.element(radio("11:00〜11:30 残り5人 残りわずか")).toBeEnabled();
  await expect.element(radio("15:00〜15:30 残り1人 残りわずか")).toBeEnabled();
  await button(concert).click();
  await expect.element(radio("10:00〜11:00 残り8人")).toBeEnabled();
  await expect
    .poll(() => page.getByRole("complementary").element().textContent)
    .not.toContain("残りわずか");
});
test("機能 4: 大人と子どもの人数を選ぶと、予約する前に合計金額が見える。", async () => {
  await openTrain();
  await party(2, 3);
  await visible("合計 5,410円");
});
test("機能 4: 予約すると、その時間帯の残りの人数が、予約した人数の分だけ減る。", async () => {
  await openTrain();
  await radio("11:00〜11:30 残り5人").click();
  await party(2, 1);
  await submit();
  await visible("予約しました");
  await expect.element(radio("11:00〜11:30 残り2人")).toBeVisible();
  await expect
    .element(page.getByRole("combobox", { name: "子ども（4〜11歳）", exact: false }))
    .toHaveValue("0");
});
test("機能 4: 決まりごとに合わない予約はできず、できない理由が言葉で出る（例:「残りは 2 人です」「同じ時間に別の予約があります」）。", async () => {
  await openTrain();
  await submit();
  await visible("時間帯を選んでください");
  await radio("10:00〜10:30").click();
  await party(0, 1);
  await submit();
  await visible("大人が1人以上必要です");
  await party(6, 1);
  await submit();
  await visible("大人と子どもを合わせて1〜6人にしてください");
  await party(2, 1);
  await submit();
  await visible("残りは 2 人です");
  await radio("13:00〜13:30").click();
  await submit();
  await visible("このチケットの同じ日時はすでに予約しています");
  await tomorrow();
  await button(cave).click();
  await radio("10:59〜11:44").click();
  await submit();
  await visible("同じ時間に別の予約があります");
  await radio("11:00〜11:45").click();
  await submit();
  await visible("予約しました");
});
test("機能 5: 予約が、利用日と開始時刻の早い順に並ぶ。", async () => {
  await openPage();
  await button(cave).click();
  await radio("10:59〜11:44").click();
  await submit();
  await visible("予約しました");
  await page.getByRole("link", { name: "予約の確認" }).click();
  await order(cave, train, concert);
});
test("機能 5: 予約ごとに、チケットの名前、利用日、時間帯、大人と子どもの人数、金額が見える。", async () => {
  await openPage("/reservations");
  for (const [name, date, time, partyText, amount] of [
    [train, day(0), "13:00〜13:30", "大人 1人・子ども 1人", "2,320円"],
    [concert, day(1), "10:00〜11:00", "大人 2人・子ども 1人", "6,000円"],
  ]) {
    for (const text of [name, date, time, partyText, amount])
      await expect.poll(() => row(name).element().textContent).toContain(text);
  }
});
test("機能 5: すべての予約を足した合計金額が見える。", async () => {
  await openPage("/reservations");
  await visible("合計金額 8,320円");
});
test("機能 6: 取り消す前に「この予約を取り消しますか」と確かめられる。", async () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  await openPage("/reservations");
  await row(concert).getByRole("button", { name: "取り消す" }).click();
  expect(confirm).toHaveBeenCalledWith("この予約を取り消しますか");
  await visible("合計金額 8,320円");
  await expect.element(row(concert)).toBeVisible();
});
test("機能 6: 取り消すと、予約の一覧から消え、その時間帯の残りの人数が元に戻る。", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  await openPage();
  await tomorrow();
  await button(concert).click();
  await expect.element(radio("10:00〜11:00 残り5人")).toBeVisible();
  await page.getByRole("link", { name: "予約の確認" }).click();
  await row(concert).getByRole("button", { name: "取り消す" }).click();
  await visible("予約を取り消しました");
  await expect.element(row(concert)).not.toBeInTheDocument();
  await visible("合計金額 2,320円");
  await page.getByRole("link", { name: "チケット一覧" }).click();
  await tomorrow();
  await button(concert).click();
  await expect.element(radio("10:00〜11:00 残り8人")).toBeVisible();
});
test("機能 6: 利用日が今日の予約は取り消せず、「当日の予約は取り消せません」と出る。", async () => {
  await openPage("/reservations");
  await expect.poll(() => row(train).element().textContent).toContain("当日の予約は取り消せません");
  await expect.element(row(train).getByRole("button", { name: "取り消す" })).toBeDisabled();
});

test("機能 4: 決まりごとに合わない予約はできず、できない理由が言葉で出る（例:「残りは 2 人です」「同じ時間に別の予約があります」）。利用日の両端", async () => {
  await openPage("/tickets?date=" + day(31));
  const rangeError = "利用日は今日から30日先までの日付を選んでください";
  await expect.element(page.getByRole("alert")).toBeVisible();
  await expect.poll(() => page.getByRole("alert").element().textContent).toContain(rangeError);
  await button("条件を解除").click();
  await expect.element(button(train)).toBeVisible();
  await page.getByLabelText("利用日").fill(day(-1));
  await search();
  await visible(rangeError);
  await page.getByLabelText("利用日").fill(day(30));
  await search();
  await visible(day(30) + " のチケット（4件）");
  await button(dinner).click();
  await radio("17:30〜19:00 残り2人").click();
  await party(1, 1);
  await submit();
  await visible("予約しました");
  await expect.element(radio("17:30〜19:00 残り0人 売り切れ")).toBeDisabled();
  await expect.poll(() => row(dinner).element().textContent).toContain("売り切れ");
});

test("機能 4: 決まりごとに合わない予約はできず、できない理由が言葉で出る（例:「残りは 2 人です」「同じ時間に別の予約があります」）。未取消10件の上限", async () => {
  await openPage();
  await expect.element(button(train)).toBeVisible();
  for (let i = 2; i <= 10; i++) {
    await page.getByLabelText("利用日").fill(day(i));
    await search();
    await visible(day(i) + " のチケット（5件）");
    await button(train).click();
    await radio("13:00〜13:30 残り6人").click();
    await submit();
    await visible(i === 10 ? "予約は10件までです" : "予約しました");
  }
  await page.getByRole("link", { name: "予約の確認" }).click();
  await expect.poll(() => page.getByRole("article").elements()).toHaveLength(10);
});
