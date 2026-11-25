import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Save, Trash2, X } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage, localDate } from "../services/api";
import { useToast } from "../components/Toast";

const emptyForm = () => ({ name: "", dosage: "", frequency: "Daily", reminderTimes: ["08:00"], startDate: localDate(), endDate: "", instructions: "" });

export default function MedicineForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(Boolean(id));
  useEffect(() => {
    if (!id) return;
    api.get(`/medicines/${id}`).then(({ data }) => setForm({ ...emptyForm(), ...data.medicine })).catch((error) => notify(getErrorMessage(error), "error")).finally(() => setLoading(false));
  }, [id, notify]);
  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const setTime = (index, value) => setForm((current) => ({ ...current, reminderTimes: current.reminderTimes.map((time, i) => i === index ? value : time) }));
  const submit = async (event) => {
    event.preventDefault();
    if (new Set(form.reminderTimes).size !== form.reminderTimes.length) return notify("Choose a different time for each reminder.", "error");
    setBusy(true);
    try {
      if (id) await api.put(`/medicines/${id}`, form);
      else await api.post("/medicines", form);
      notify(id ? "Medicine updated." : "Medicine added to your list.");
      navigate("/medicines");
    } catch (error) { notify(getErrorMessage(error), "error"); }
    finally { setBusy(false); }
  };
  if (loading) return <div className="loading-card">Loading medicine…</div>;
  return <div className="form-page"><div className="page-intro"><Link to="/medicines" className="back-link"><ArrowLeft size={16} /> Back to medicines</Link><p>Keep your medicine details and timing up to date.</p></div><form className="content-card medicine-form" onSubmit={submit}><div className="form-section-title"><span className="form-section-icon"><span>✦</span></span><div><h2>Medicine details</h2><p>Tell us what you’re taking.</p></div></div><div className="form-grid"><label className="form-field form-span">Medicine name<input required maxLength="100" placeholder="e.g. Vitamin D3" value={form.name} onChange={(e) => setField("name", e.target.value)} /></label><label className="form-field">Dosage<input required maxLength="60" placeholder="e.g. 1 tablet, 500 mg" value={form.dosage} onChange={(e) => setField("dosage", e.target.value)} /></label><label className="form-field">How often?<select value={form.frequency} onChange={(e) => setField("frequency", e.target.value)}><option>Daily</option><option>Every other day</option><option>Weekly</option></select></label><div className="form-field form-span"><div className="field-label-row"><span>Reminder times</span><button type="button" className="add-time-button" disabled={form.reminderTimes.length >= 8} onClick={() => setField("reminderTimes", [...form.reminderTimes, "12:00"])}><Plus size={15} /> Add a time</button></div><p className="field-description">Choose when you’d like to be reminded each day.</p><div className="time-inputs">{form.reminderTimes.map((time, index) => <div className="time-input" key={index}><input aria-label={`Reminder time ${index + 1}`} type="time" required value={time} onChange={(e) => setTime(index, e.target.value)} />{form.reminderTimes.length > 1 && <button type="button" aria-label="Remove reminder time" onClick={() => setField("reminderTimes", form.reminderTimes.filter((_, i) => i !== index))}><X size={16} /></button>}</div>)}</div></div><label className="form-field">Start date<input type="date" required value={form.startDate} onChange={(e) => setField("startDate", e.target.value)} /></label><label className="form-field">End date <span className="optional">(optional)</span><input type="date" min={form.startDate} value={form.endDate || ""} onChange={(e) => setField("endDate", e.target.value)} /></label><label className="form-field form-span">Instructions <span className="optional">(optional)</span><textarea rows="3" maxLength="500" placeholder="e.g. Take with food" value={form.instructions || ""} onChange={(e) => setField("instructions", e.target.value)} /></label></div><div className="form-footer"><span>Your information is private to your account.</span><div><Link className="button button-quiet" to="/medicines">Cancel</Link><button className="button button-primary" disabled={busy}><Save size={16} /> {busy ? "Saving…" : id ? "Save changes" : "Add medicine"}</button></div></div></form></div>;
}
