import { useCallback, useEffect, useState } from "react";
import { ArrowRight, BellRing, CalendarDays, Check, ChevronRight, CircleAlert, Clock3, Pill, Plus, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage, localDate } from "../services/api";
import { useToast } from "../components/Toast";
import DoseRow from "../components/DoseRow";

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [doses, setDoses] = useState([]);
  const [loading, setLoading] = useState(true);
  const notify = useToast();
  const load = useCallback(async () => {
    try {
      const date = localDate();
      const [summary, schedule] = await Promise.all([
        api.get("/dashboard", { params: { date } }),
        api.get("/doses/today", { params: { date } }),
      ]);
      setDashboard(summary.data);
      setDoses(schedule.data.doses);
    } catch (error) {
      notify(getErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);
  useEffect(() => { load(); }, [load]);
  const updateDose = (updated) => {
    setDoses((items) => items.map((item) => item._id === updated._id ? updated : item));
    load();
  };
  if (loading) return <div className="loading-card">Getting your day ready…</div>;
  const summary = dashboard?.summary || { totalMedicines: 0, totalDoses: 0, taken: 0, missed: 0, pending: 0 };
  const progress = summary.totalDoses ? Math.round((summary.taken / summary.totalDoses) * 100) : 0;
  const timeOfDay = new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening";
  return (
    <div className="dashboard-page">
      <section className="welcome-banner"><div className="welcome-copy"><span className="welcome-kicker"><span className="sparkle">✦</span> YOUR DAILY WELLNESS CHECK-IN</span><h2>A good {timeOfDay} starts with <span>taking care.</span></h2><p>Here’s your plan for today. One dose at a time, you’ve got this.</p><Link className="button button-white" to="/medicines/new"><Plus size={17} /> Add a medicine</Link></div><div className="welcome-illustration"><div className="welcome-sun" /><div className="welcome-pill"><Pill size={54} strokeWidth={1.2} /></div><div className="welcome-sparkle sparkle-one">✦</div><div className="welcome-sparkle sparkle-two">✧</div></div></section>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-top"><span className="stat-icon stat-blue"><Pill size={19} /></span><span className="stat-label">ACTIVE MEDICINES</span></div><div className="stat-value">{summary.totalMedicines}<small> medicines</small></div><Link to="/medicines">View your list <ArrowRight size={14} /></Link></div>
        <div className="stat-card"><div className="stat-top"><span className="stat-icon stat-purple"><CalendarDays size={19} /></span><span className="stat-label">TODAY'S DOSES</span></div><div className="stat-value">{summary.totalDoses}<small> scheduled</small></div><Link to="/schedule">See today's schedule <ArrowRight size={14} /></Link></div>
        <div className="stat-card"><div className="stat-top"><span className="stat-icon stat-green"><Check size={19} /></span><span className="stat-label">TAKEN TODAY</span></div><div className="stat-value">{summary.taken}<small> of {summary.totalDoses}</small></div><div className="mini-progress"><i style={{ width: `${progress}%` }} /></div></div>
        <div className="stat-card"><div className="stat-top"><span className="stat-icon stat-orange"><CircleAlert size={19} /></span><span className="stat-label">MISSED DOSES</span></div><div className="stat-value">{summary.missed}<small> today</small></div><Link to="/history">Review dose history <ArrowRight size={14} /></Link></div>
      </div>
      <div className="dashboard-columns">
        <section className="content-card schedule-card"><div className="section-heading"><div><span className="section-eyebrow">YOUR ROUTINE</span><h3>Today's schedule <span className="today-count">{doses.length}</span></h3></div><Link className="text-link" to="/schedule">Full schedule <ChevronRight size={16} /></Link></div>{doses.length ? <div className="dose-list">{doses.slice(0, 5).map((dose) => <DoseRow key={dose._id} dose={dose} onUpdated={updateDose} compact />)}</div> : <div className="empty-state"><span className="empty-icon"><CalendarDays size={22} /></span><strong>Your day is wide open</strong><p>Add a medicine to see your reminders here.</p><Link className="text-link" to="/medicines/new">Add your first medicine <ArrowRight size={15} /></Link></div>}</section>
        <aside className="dashboard-aside"><section className="content-card progress-card"><div className="section-heading"><div><span className="section-eyebrow">A LITTLE PROGRESS</span><h3>Daily progress</h3></div><span className="progress-trend"><TrendingUp size={16} /></span></div><div className="progress-ring-wrap"><div className="progress-ring" style={{ "--progress": `${progress}%` }}><div><strong>{progress}%</strong><span>complete</span></div></div></div><p className="progress-caption">{summary.taken ? "Nicely done — keep it up!" : "Every dose is a step forward."}</p><div className="progress-legend"><span><i className="legend-done" /> Taken <b>{summary.taken}</b></span><span><i className="legend-upcoming" /> To go <b>{summary.pending}</b></span></div></section><section className="reminder-tip"><span className="tip-icon tip-icon-large"><BellRing size={20} /></span><div><strong>A gentle nudge</strong><p>Allow notifications so you can get a reminder when it’s time for a dose.</p><Link to="/schedule">Set up reminders <ArrowRight size={14} /></Link></div></section></aside>
      </div>
      <section className="content-card medicines-preview"><div className="section-heading"><div><span className="section-eyebrow">ON YOUR LIST</span><h3>Your medicines</h3></div><Link className="text-link" to="/medicines">View all <ChevronRight size={16} /></Link></div>{dashboard?.medicines?.length ? <div className="medicine-preview-grid">{dashboard.medicines.map((medicine) => <Link className="medicine-preview" to={`/medicines/edit/${medicine._id}`} key={medicine._id}><span className="medicine-preview-icon"><Pill size={18} /></span><span><strong>{medicine.name}</strong><small>{medicine.dosage} · {medicine.frequency}</small></span><ChevronRight size={17} /></Link>)}</div> : <div className="empty-inline"><span>No medicines added yet.</span><Link to="/medicines/new">Add medicine <ArrowRight size={14} /></Link></div>}</section>
    </div>
  );
}
