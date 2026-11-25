import DoseHistory from "../models/DoseHistory.js";

export function isScheduledOn(medicine, date) {
  if (date < medicine.startDate || (medicine.endDate && date > medicine.endDate)) return false;
  const daysSinceStart = Math.floor((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${medicine.startDate}T00:00:00Z`)) / 86400000);
  if (medicine.frequency === "Weekly") return daysSinceStart % 7 === 0;
  if (medicine.frequency === "Every other day") return daysSinceStart % 2 === 0;
  return true;
}

export async function ensureDosesForDate(userId, medicines, date) {
  const operations = medicines
    .filter((medicine) => isScheduledOn(medicine, date))
    .flatMap((medicine) => medicine.reminderTimes.map((scheduledTime) => ({
      updateOne: {
        filter: { medicine: medicine._id, scheduledDate: date, scheduledTime },
        update: { $setOnInsert: { user: userId, medicine: medicine._id, medicineName: medicine.name, dosage: medicine.dosage, instructions: medicine.instructions, status: "pending" } },
        upsert: true,
      },
    })));
  if (operations.length) {
    try {
      await DoseHistory.bulkWrite(operations, { ordered: false });
    } catch (error) {
      const writeErrors = Array.isArray(error.writeErrors) ? error.writeErrors : [];
      const duplicateOnly = writeErrors.length
        ? writeErrors.every((writeError) => writeError.code === 11000)
        : error.code === 11000;
      if (!duplicateOnly) throw error;
      const existing = await DoseHistory.find({ user: userId, scheduledDate: date })
        .select("medicine scheduledTime")
        .lean();
      const saved = new Set(existing.map((dose) => `${dose.medicine.toString()}|${dose.scheduledTime}`));
      const allCreated = operations.every(({ updateOne }) =>
        saved.has(`${updateOne.filter.medicine.toString()}|${updateOne.filter.scheduledTime}`),
      );
      if (!allCreated) throw error;
    }
  }
}

export function validDate(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}
