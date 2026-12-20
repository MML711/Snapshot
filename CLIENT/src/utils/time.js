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

// The time of day: "08:16".
export const clockTime = (date) => moment(date).format("HH:mm");

// The day, for dividers in a conversation: "Today", "Yesterday", then
// "Monday 14 December" (with the year if it isn't this year).
export const dayLabel = (date) => {
  const day = moment(date).startOf("day");
  const days = moment().startOf("day").diff(day, "days");
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return day.format(day.year() === moment().year() ? "dddd D MMMM" : "dddd D MMMM YYYY");
};
