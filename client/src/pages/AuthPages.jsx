import { useState } from "react";
import { ArrowLeft, ArrowRight, HeartPulse, LockKeyhole, Mail, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { getErrorMessage } from "../services/api";

function AuthLayout({ title, subtitle, children }) {
  return <main className="auth-page"><Link to="/" className="auth-back"><ArrowLeft size={17} /> Back to home</Link><div className="auth-panel"><Link to="/" className="brand auth-brand"><span className="brand-mark"><HeartPulse size={21} /></span><span>Medi<span>Care</span></span></Link><div className="auth-heading"><h1>{title}</h1><p>{subtitle}</p></div>{children}</div><p className="auth-footnote">Your health information is private and secure.</p></main>;
}

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try { await login(form); navigate("/dashboard"); }
    catch (error) { notify(getErrorMessage(error), "error"); }
    finally { setBusy(false); }
  };
  return <AuthLayout title="Welcome back" subtitle="Log in to continue taking care of yourself."><form className="auth-form" onSubmit={submit}><label>Email address<span className="input-wrap"><Mail size={17} /><input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></span></label><label>Password<span className="input-wrap"><LockKeyhole size={17} /><input type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" /></span></label><button className="button button-primary auth-submit" disabled={busy}>{busy ? "Logging in…" : "Log in"} <ArrowRight size={17} /></button></form><p className="auth-switch">New to MediCare? <Link to="/register">Create an account</Link></p></AuthLayout>;
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try { await register(form); navigate("/dashboard"); }
    catch (error) { notify(getErrorMessage(error), "error"); }
    finally { setBusy(false); }
  };
  return <AuthLayout title="Create your account" subtitle="A healthier routine starts with one small step."><form className="auth-form" onSubmit={submit}><label>Your name<span className="input-wrap"><UserRound size={17} /><input type="text" autoComplete="name" minLength="2" maxLength="80" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="How should we call you?" /></span></label><label>Email address<span className="input-wrap"><Mail size={17} /><input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></span></label><label>Password<span className="input-wrap"><LockKeyhole size={17} /><input type="password" autoComplete="new-password" minLength="8" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /></span><small className="field-note">Use at least 8 characters for a secure password.</small></label><button className="button button-primary auth-submit" disabled={busy}>{busy ? "Creating account…" : "Create account"} <ArrowRight size={17} /></button></form><p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p></AuthLayout>;
}
