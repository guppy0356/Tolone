import { Link } from "@tanstack/react-router";
import type { ReservationListContainerState } from "./ReservationList.container.hook";
import { useReservationListComponent } from "./ReservationList.component.hook";
export function ReservationListComponent(p: ReservationListContainerState) {
  const rows = useReservationListComponent(p.reservations, p.today);
  return (
    <>
      <header>
        <div>
          <small>PARK PASS</small>
          <h1>予約の確認</h1>
        </div>
        <Link to="/tickets">チケット一覧</Link>
      </header>
      {p.calendarPending && <p>基準日を読み込み中</p>}
      {p.calendarError && (
        <p role="alert">
          基準日：{p.calendarError}{" "}
          <button onClick={() => p.retryCalendar()}>基準日を再取得</button>
        </p>
      )}
      {p.cancelError && <p role="alert">{p.cancelError}</p>}
      {p.cancelled && <p role="status">予約を取り消しました</p>}
      {p.listPending ? (
        <p>予約を読み込み中</p>
      ) : p.listError ? (
        <p role="alert">
          予約一覧：{p.listError}
          <button onClick={() => p.retryList()}>再取得</button>
        </p>
      ) : (
        <>
          <div className="total">
            合計金額 <strong>{p.totalAmount.toLocaleString("ja-JP")}円</strong>
          </div>
          {!rows.length && <p>予約はありません</p>}
          {rows.map((row) => (
            <article key={row.id} aria-label={row.ticketName}>
              <div className="line">
                <h2>{row.ticketName}</h2>
                <strong>{row.amount.toLocaleString("ja-JP")}円</strong>
              </div>
              <p>
                {row.date}　{row.startTime}〜{row.endTime}
              </p>
              <p>
                大人 {row.adults}人・子ども {row.children}人
              </p>
              <div className="line">
                <span>{row.cancellable ? "前日まで無料で取り消せます" : row.reason}</span>
                <button
                  disabled={!row.cancellable || p.cancellingId !== null}
                  onClick={() => {
                    p.clearResult();
                    if (window.confirm("この予約を取り消しますか")) p.cancelReservation(row.id);
                  }}
                >
                  {p.cancellingId === row.id ? "取消中" : "取り消す"}
                </button>
              </div>
            </article>
          ))}
        </>
      )}
    </>
  );
}
