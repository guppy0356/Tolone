/**
 * Queries: クエリごとに、キーと取得関数を 1 か所にまとめる。
 *
 * やること
 * - 1 つのクエリを、1 つの `queryOptions()` で書く。キーにデータの型が結び付く。
 * - キーはリソースの名前から始める。`all()` を指定すれば、そのリソースのキャッシュ全部を無効にできる。
 *
 * やらないこと
 * - `useQuery` を呼ばない。呼ぶのは各ページの container hook。
 */
import { queryOptions } from "@tanstack/react-query";
import { todoApi } from "./Todo.api";

export const todoQueries = {
  all: () => ["todos"] as const,
  list: () =>
    queryOptions({
      queryKey: [...todoQueries.all(), "list"],
      queryFn: todoApi.getAll,
    }),
};
