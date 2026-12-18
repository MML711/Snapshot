import moment from "moment";

// How long ago, short: "now", "5m", "3h", "2d", then the date ("12 Dec",
// with the year if it isn't this year).
export const shortAgo = (date) => {
  const then = moment(date);
  const minutes = moment().diff(then, "minutes");
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return then.format(then.year() === moment().year() ? "D MMM" : "D MMM YYYY");
};

// The full date and time, for tooltips: "14 December 2026, 08:16".
export const fullDate = (date) => moment(date).format("D MMMM YYYY, HH:mm");
