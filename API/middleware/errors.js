// An error caused by the request itself, with the status code and message to
// send back, for example 400 for invalid input or 404 for a missing user.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Express 4 doesn't catch errors from async handlers. This passes them on to
// errorHandler instead of leaving an unhandled rejection and a hanging request.
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

// For /api paths that don't match any route.
export const notFound = (req, res) => res.status(404).json("Not found");

// The last middleware. Turns any error into a short JSON message. Database
// details are logged on the server and never sent to the browser.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    return res.status(err.status).json(err.message);
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json("The request body isn't valid JSON");
  }
  // A unique key already holds this value (a second like or follow, a taken
  // username or email that slipped past the check before the insert).
  if (err.code === "ER_DUP_ENTRY") {
    return res.status(409).json("That already exists");
  }
  // A foreign key points at a row that doesn't exist (a deleted post or user).
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(404).json("That post or user no longer exists");
  }

  console.error(err);
  return res.status(500).json("Something went wrong. Please try again.");
};
