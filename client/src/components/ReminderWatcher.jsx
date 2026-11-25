import { useEffect } from "react";
import { useToast } from "./Toast";
import { getErrorMessage, localDate } from "../services/api";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function ReminderWatcher() {
  const notify = useToast();
  const { user } = useAuth();
  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    let errorShown = false;
    const checkReminders = async () => {
      const now = new Date();
      const minute = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      try {
        const { data } = await api.get("/doses/today", { params: { date: localDate(now) } });
        if (!active) return;
        errorShown = false;
        const due = data.doses.filter((dose) => dose.status === "pending" && dose.scheduledTime === minute);
        for (const dose of due) {
          const key = `medicare_reminded_${dose._id}`;
          if (localStorage.getItem(key)) continue;
          localStorage.setItem(key, "1");
          const message = `Time to take ${dose.medicineName} (${dose.dosage}).`;
          notify(message);
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("MediCare reminder", { body: message, tag: key });
          }
        }
      } catch (error) {
        if (active && !errorShown) {
          errorShown = true;
          notify(`Reminder check failed: ${getErrorMessage(error)}`, "error");
        }
      }
    };
    checkReminders();
    const timer = window.setInterval(checkReminders, 20000);
    return () => { active = false; window.clearInterval(timer); };
  }, [notify, user]);
  return null;
}
