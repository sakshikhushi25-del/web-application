import { Check, Circle, Clock3, X } from "lucide-react";
import { useState } from "react";
import api, { getErrorMessage } from "../services/api";
import { useToast } from "./Toast";

export default function DoseRow({ dose, onUpdated, compact = false }) {
  const [busy, setBusy] = useState(false);
  const notify = useToast();
  const mark = async (status) => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/doses/${dose._id}`, { status });
      onUpdated?.(data.dose);
      notify(status === "taken" ? `${dose.medicineName} marked as taken.` : `${dose.medicineName} marked as missed.`);
    } catch (error) {
      notify(getErrorMessage(error), "error");
    } finally {
      setBusy(false);
    }
  };
  const time = new Date(`2000-01-01T${dose.scheduledTime}`).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return (
    <article className={`dose-row ${compact ? "dose-row-compact" : ""}`}>
      <div className="dose-time"><Clock3 size={15} />{time}</div>
      <div className="dose-row-icon"><span className="pill-symbol"><Circle size={16} /></span></div>
      <div className="dose-description"><strong>{dose.medicineName}</strong><span>{dose.dosage}{dose.instructions ? ` · ${dose.instructions}` : ""}</span></div>
      <div className="dose-row-actions">
        {dose.status === "taken" ? <span className="status-pill status-taken"><Check size={14} /> Taken</span>
          : dose.status === "missed" ? <span className="status-pill status-missed"><X size={14} /> Missed</span>
            : <><button className="dose-action dose-action-taken" disabled={busy} onClick={() => mark("taken")}><Check size={15} /><span>Take</span></button><button className="dose-action dose-action-missed" disabled={busy} onClick={() => mark("missed")} title="Mark missed"><X size={15} /><span className="sr-only">Missed</span></button></>}
      </div>
    </article>
  );
}
