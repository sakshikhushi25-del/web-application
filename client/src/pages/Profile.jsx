import { useEffect, useState } from "react";
import { CalendarDays, Check, Mail, Phone, Save, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import api, { getErrorMessage } from "../services/api";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const notify = useToast();
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "", dateOfBirth: user?.dateOfBirth ? new Date(user.dateOfBirth).toISOString().slice(0, 10) : "" });
  const [busy, setBusy] = useState(false);
  useEffect(() => setForm({ name: user?.name || "", phone: user?.phone || "", dateOfBirth: user?.dateOfBirth ? new Date(user.dateOfBirth).toISOString().slice(0, 10) : "" }), [user]);
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    try { await api.put("/users/profile", form); await refreshUser(); notify("Your profile has been updated."); }
    catch (error) { notify(getErrorMessage(error), "error"); }
    finally { setBusy(false); }
  };
  return <div className="profile-page"><section className="profile-banner"><span className="profile-avatar">{user?.name?.slice(0, 1).toUpperCase()}</span><div><span className="section-eyebrow">YOUR PERSONAL SPACE</span><h2>{user?.name}</h2><p>Manage your personal information and preferences.</p></div><span className="profile-secure"><Check size={15} /> Private account</span></section><form className="content-card profile-form" onSubmit={save}><div className="section-heading"><div><span className="section-eyebrow">ACCOUNT DETAILS</span><h3>Personal information</h3></div></div><div className="form-grid"><label className="form-field">Full name<span className="profile-input"><UserRound size={17} /><input required minLength="2" maxLength="80" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></span></label><label className="form-field">Email address<span className="profile-input profile-readonly"><Mail size={17} /><input readOnly value={user?.email || ""} /><small>Cannot be changed</small></span></label><label className="form-field">Phone number <span className="optional">(optional)</span><span className="profile-input"><Phone size={17} /><input type="tel" maxLength="30" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Add a phone number" /></span></label><label className="form-field">Date of birth <span className="optional">(optional)</span><span className="profile-input"><CalendarDays size={17} /><input type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} /></span></label></div><div className="form-footer"><span>Your information is private to your account.</span><button className="button button-primary" disabled={busy}><Save size={16} /> {busy ? "Saving…" : "Save changes"}</button></div></form><section className="profile-security"><span><Check size={17} /></span><div><strong>Your information stays yours</strong><p>Your account is protected and only you can access your medicine and dose records.</p></div></section></div>;
}
