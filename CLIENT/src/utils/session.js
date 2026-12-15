// Everything kept in localStorage for a logged-in user.
export const clearSession = () => {
  localStorage.removeItem("user");
  localStorage.removeItem("accessToken");
  localStorage.removeItem("snap_expiration");
};
