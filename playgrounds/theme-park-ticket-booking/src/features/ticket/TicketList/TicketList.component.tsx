import { Link, useNavigate } from "@tanstack/react-router";
import { useTicketListComponent } from "./TicketList.component.hook";
import type { TicketListContainerState } from "./TicketList.container.hook";
import { ticketTypes, type TicketSearch } from "./TicketList.search";
const yen = (n: number) => n.toLocaleString("ja-JP") + "円";
export function TicketListComponent(p: TicketListContainerState & { search: TicketSearch }) {
  const navigate = useNavigate({ from: "/tickets" });
  const apply = (search: TicketSearch) => {
    void navigate({ search });
  };
  const {
    filter,
    searchErrors,
    searchTickets,
    clear,
    book,
    bookingErrors,
    reserve,
    slots,
    amount,
  } = useTicketListComponent({
    search: p.search,
    today: p.today,
    lastVisitDate: p.lastVisitDate,
    detail: p.detail,
    createReservation: p.createReservation,
    clearResult: p.clearResult,
    apply,
  });
  const d = p.detail;
  return (
    <>
      <header>
        <div>
          <small>PARK PASS</small>
          <h1>チケット一覧</h1>
          <p>入園券とは別に購入する有料チケットです。</p>
        </div>
        <Link to="/reservations" disabled={p.booking}>
          予約の確認
        </Link>
      </header>
      <form noValidate onSubmit={searchTickets}>
        <fieldset className="filters" disabled={p.booking}>
          <label>
            キーワード
            <input placeholder="名前・説明で検索" {...filter("q")} />
          </label>
          <label>
            種類
            <select {...filter("type")}>
              <option value="">すべて</option>
              {ticketTypes.options.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            利用日
            <input
              type="date"
              min={p.today ?? undefined}
              max={p.lastVisitDate ?? undefined}
              {...filter("date")}
            />
          </label>
          <label>
            大人料金の上限（円）
            <input type="number" min="0" placeholder="指定なし" {...filter("maxAdultPrice")} />
          </label>
          <label>
            並び順
            <select {...filter("sort")}>
              <option value="priceAsc">料金の安い順</option>
              <option value="priceDesc">料金の高い順</option>
              <option value="nameAsc">名前の順</option>
            </select>
          </label>
          <button className="primary" disabled={!p.today}>
            検索
          </button>
          <button type="button" onClick={clear}>
            条件を解除
          </button>
        </fieldset>
        {Object.entries(searchErrors).map(([key, e]) => (
          <p role="alert" key={key}>
            {e.message}
          </p>
        ))}
      </form>
      {p.calendarPending && <p>利用可能日を読み込み中</p>}
      {p.calendarError && (
        <p role="alert">
          利用可能日：{p.calendarError}
          <button onClick={() => p.retryCalendar()}>日付を再取得</button>
        </p>
      )}
      <div className={p.search.ticketId ? "split" : ""}>
        <section aria-label="検索結果">
          {p.listPending ? (
            <p>一覧を読み込み中</p>
          ) : p.listError ? (
            <p role="alert">
              一覧：{p.listError}
              <button onClick={() => p.retryList()}>一覧を再取得</button>
            </p>
          ) : (
            <>
              <h2>
                {p.date} のチケット（{p.tickets.length}件）
              </h2>
              {!p.tickets.length && <p>条件に合うチケットがありません</p>}
              {p.tickets.map((t) => (
                <article
                  key={t.id}
                  aria-label={t.name}
                  className={p.search.ticketId === t.id ? "selected" : ""}
                >
                  <div className="line">
                    <span className="tag">{t.type}</span>
                    {t.soldOut && <span className="warn">売り切れ</span>}
                  </div>
                  <div className="line">
                    <button
                      className="name"
                      disabled={p.booking}
                      onClick={() => apply({ ...p.search, ticketId: t.id })}
                    >
                      {t.name}
                    </button>
                    <strong>大人1人 {yen(t.adultPrice)}</strong>
                  </div>
                  <p>
                    {t.durationMinutes}分　{t.area}
                  </p>
                </article>
              ))}
            </>
          )}
        </section>
        {p.search.ticketId && (
          <aside aria-label="チケット詳細">
            <div className="line">
              <h2>{d?.name ?? "チケット詳細"}</h2>
              <button
                disabled={p.booking}
                onClick={() => apply({ ...p.search, ticketId: undefined })}
              >
                閉じる
              </button>
            </div>
            {p.detailPending && <p>詳細を読み込み中</p>}
            {p.detailError && (
              <p role="alert">
                詳細：{p.detailError}
                <button onClick={() => p.retryDetail()}>詳細を再取得</button>
              </p>
            )}
            {d && (
              <>
                <p>{d.description}</p>
                <p>
                  大人 {yen(d.adultPrice)}・子ども {yen(d.childPrice)}・{d.durationMinutes}分
                </p>
                <ul>
                  {d.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
                <h3>{d.date} の時間帯</h3>
                {!slots.length ? (
                  <p>この日は開催がありません</p>
                ) : (
                  <form onSubmit={reserve} onChange={p.clearResult}>
                    <fieldset disabled={p.booking || !!p.detailError || !!p.listError}>
                      {slots.map((slot) => (
                        <label className="slot" key={slot.startTime}>
                          <input
                            type="radio"
                            value={slot.startTime}
                            disabled={slot.disabled}
                            {...book("startTime")}
                          />
                          {slot.startTime}〜{slot.endTime}　残り{slot.remaining}人{" "}
                          <span className="warn">{slot.label}</span>
                        </label>
                      ))}
                      <div className="party">
                        {(["adults", "children"] as const).map((key) => (
                          <label key={key}>
                            {key === "adults" ? "大人（12歳以上）" : "子ども（4〜11歳）"}
                            <select {...book(key, { valueAsNumber: true })}>
                              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                                <option key={n} value={n}>
                                  {n}人
                                </option>
                              ))}
                            </select>
                          </label>
                        ))}
                      </div>
                      <p>3歳以下は無料です。人数に含めないでください。</p>
                      {Object.entries(bookingErrors).map(([key, e]) => (
                        <p role="alert" key={key}>
                          {e.message}
                        </p>
                      ))}
                      <div className="line">
                        <strong>合計 {yen(amount)}</strong>
                        <button className="primary">{p.booking ? "予約中" : "予約する"}</button>
                      </div>
                    </fieldset>
                  </form>
                )}
              </>
            )}
            {p.bookingError && <p role="alert">{p.bookingError}</p>}
            {p.booked && <p role="status">予約しました</p>}
          </aside>
        )}
      </div>
    </>
  );
}
