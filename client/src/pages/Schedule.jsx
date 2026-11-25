import { useCallback, useEffect, useState } from "react";
import { Bell, BellRing, CalendarDays, Check, Clock3, Pill } from "lucide-react";
import api, { getErrorMessage, localDate } from "../services/api";
import { useToast } from "../components/Toast";
import DoseRow from "../components/DoseRow";

export default function Schedule() {
  const [doses, setDoses] = useState([]);
  const [loading, setLoading] = useState(true);
  const notify = useToast();
  const load = useCallback(async () => {
    try { const { data } = await api.get("/doses/today", { params: { date: localDate() } }); setDoses(data.doses); }
    catch (error) { notify(getErrorMessage(error), "error"); }
    finally { setLoading(false); }
  }, [notify]);
  useEffect(() => { load(); }, [load]);
  const updateDose = (updated) => setDoses((items) => items.map((item) => item._id === updated._id ? updated : item));
  const enableNotifications = async () => {
    if (!("Notification" in window)) return notify("This browser does not support desktop notifications.", "error");
    const permission = await Notification.requestPermission();
    notify(permission === "granted" ? "Notifications are enabled for your reminders." : "Notifications were not enabled. You can change this in your browser settings.", permission === "granted" ? "success" : "error");
  };
  const taken = doses.filter((dose) => dose.status === "taken").length;
  const missed = doses.filter((dose) => dose.status === "missed").length;
  const pending = doses.filter((dose) => dose.status === "pending").length;
  if (loading) return <div className="loading-card">Loading today's schedule…</div>;
  return <div className="schedule-page"><section className="schedule-banner"><div className="schedule-banner-icon"><CalendarDays size={22} /></div><div><span className="section-eyebrow">YOUR DAILY PLAN</span><h2>One dose at a time.</h2><p>Today, {new Date().toLocaleDateString(undefined, { month: "long", day: "numeric" })} · All times are local to you</p></div><button className="button button-white schedule-notify" onClick={enableNotifications}><BellRing size={16} /> Enable notifications</button></section><div className="schedule-summary"><div><span className="summary-icon summary-taken"><Check size={17} /></span><span><strong>{taken} taken</strong><small>Nice work!</small></span></div><div><span className="summary-icon summary-pending"><Clock3 size={17} /></span><span><strong>{pending} to go</strong><small>You've got this</small></span></div><div><span className="summary-icon summary-missed"><Bell size={17} /></span><span><strong>{missed} missed</strong><small>Keep moving forward</small></span></div></div><section className="content-card schedule-main"><div className="section-heading"><div><span className="section-eyebrow">TODAY'S REMINDERS</span><h3>Your schedule <span className="today-count">{doses.length}</span></h3></div><span className="local-time-label"><span /> Updates automatically</span></div>{doses.length ? <div className="dose-list">{doses.map((dose) => <DoseRow key={dose._id} dose={dose} onUpdated={updateDose} />)}</div> : <div className="empty-state"><span className="empty-icon"><Pill size={23} /></span><strong>No doses scheduled today</strong><p>Add a medicine or check back on its scheduled day.</p></div>}</section><div className="schedule-help"><BellRing size={17} /><span>Your in-app reminders are active while MediCare is open. Enable browser notifications to get alerts even when you’re on another tab.</span></div></div>;
}
