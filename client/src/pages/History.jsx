import { useCallback, useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, X } from "lucide-react";
import api, { getErrorMessage, localDate } from "../services/api";
import { useToast } from "../components/Toast";
import DoseRow from "../components/DoseRow";

export default function History() {
  const [history, setHistory] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(true);
  const notify = useToast();
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/doses/history", { params: { page, limit: 20, ...(date ? { date } : {}) } });
      setHistory(data.doses);
      setPages(Math.max(1, data.pages));
    } catch (error) { notify(getErrorMessage(error), "error"); }
    finally { setLoading(false); }
  }, [date, page, notify]);
  useEffect(() => { load(); }, [load]);
  const grouped = history.reduce((groups, dose) => {
    (groups[dose.scheduledDate] ||= []).push(dose);
    return groups;
  }, {});
  return <div className="history-page"><div className="page-toolbar"><div><p>A clear view of your daily progress over time.</p><span className="result-count">Your dose records</span></div><label className="history-filter"><CalendarDays size={17} /><input type="date" max={localDate()} aria-label="Filter by date" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }} />{date && <button onClick={() => { setDate(""); setPage(1); }} aria-label="Clear date filter"><X size={15} /></button>}</label></div>{loading ? <div className="loading-card">Loading your records…</div> : history.length ? <div className="history-groups">{Object.entries(grouped).map(([day, doses]) => <section className="content-card history-day" key={day}><div className="history-day-heading"><span className="history-day-icon"><CalendarDays size={17} /></span><h2>{new Date(`${day}T00:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</h2><span>{doses.length} {doses.length === 1 ? "dose" : "doses"}</span></div>{doses.map((dose) => <DoseRow key={dose._id} dose={dose} compact onUpdated={(updated) => setHistory((items) => items.map((item) => item._id === updated._id ? updated : item))} />)}</section>)}</div> : <section className="content-card empty-medicines"><span className="empty-icon"><Clock3 size={22} /></span><h2>No dose records yet</h2><p>Your scheduled and completed doses will appear here.</p></section>}{history.length > 0 && <div className="pagination"><span>Page {page} of {pages}</span><button className="icon-button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} aria-label="Previous page"><ChevronLeft size={18} /></button><button className="icon-button" disabled={page >= pages} onClick={() => setPage((value) => value + 1)} aria-label="Next page"><ChevronRight size={18} /></button></div>}</div>;
}
