export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: Object.values(error.errors).map((item) => item.message).join(" ") });
  }
  if (error.code === 11000) return res.status(409).json({ message: "This record already exists." });
  if (error.name === "CastError") return res.status(400).json({ message: "Invalid record identifier." });
  console.error(error);
  res.status(500).json({ message: "An unexpected server error occurred." });
}
