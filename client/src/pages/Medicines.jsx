import { useCallback, useEffect, useState } from "react";
import { CalendarDays, ChevronRight, Clock3, Edit3, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useToast } from "../components/Toast";

export default function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState("");
  const notify = useToast();
  const load = useCallback(async () => {
    try { const { data } = await api.get("/medicines"); setMedicines(data.medicines); }
    catch (error) { notify(getErrorMessage(error), "error"); }
    finally { setLoading(false); }
  }, [notify]);
  useEffect(() => { load(); }, [load]);
  const remove = async (medicine) => {
    if (!window.confirm(`Delete ${medicine.name} and its pending scheduled doses?`)) return;
    setDeleting(medicine._id);
    try { await api.delete(`/medicines/${medicine._id}`); setMedicines((items) => items.filter((item) => item._id !== medicine._id)); notify("Medicine deleted."); }
    catch (error) { notify(getErrorMessage(error), "error"); }
    finally { setDeleting(""); }
  };
  if (loading) return <div className="loading-card">Loading your medicines…</div>;
  return <div className="medicines-page"><div className="page-toolbar"><div><p>All the details you need, in one easy place.</p><span className="result-count">{medicines.length} {medicines.length === 1 ? "medicine" : "medicines"}</span></div><Link to="/medicines/new" className="button button-primary"><Plus size={17} /> Add medicine</Link></div>{medicines.length ? <div className="medicine-grid">{medicines.map((medicine, index) => <article className="medicine-card" key={medicine._id}><div className="medicine-card-top"><span className={`medicine-large-icon medicine-tone-${index % 4}`}><span>✦</span></span><div className="medicine-card-buttons"><Link className="icon-button" title="Edit medicine" to={`/medicines/edit/${medicine._id}`}><Edit3 size={17} /></Link><button className="icon-button danger-icon" disabled={deleting === medicine._id} title="Delete medicine" onClick={() => remove(medicine)}><Trash2 size={17} /></button></div></div><h2>{medicine.name}</h2><div className="medicine-dosage">{medicine.dosage}</div><div className="medicine-card-divider" /><div className="medicine-meta"><span><Clock3 size={16} /> {medicine.frequency}</span><span><CalendarDays size={16} /> {medicine.reminderTimes.map((time) => new Date(`2000-01-01T${time}`).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })).join(" · ")}</span></div>{medicine.instructions && <div className="instructions-note"><strong>Note</strong><span>{medicine.instructions}</span></div>}<div className="medicine-card-bottom"><span>Since {new Date(`${medicine.startDate}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span><Link to={`/medicines/edit/${medicine._id}`} aria-label={`Edit ${medicine.name}`}><ChevronRight size={18} /></Link></div></article>)}</div> : <section className="content-card empty-medicines"><span className="empty-icon"><span>✦</span></span><h2>Your medicine list is ready</h2><p>Add the medicines you take and we’ll help you keep track of their schedules.</p><Link to="/medicines/new" className="button button-primary"><Plus size={17} /> Add your first medicine</Link></section>}</div>;
}
