import { useQuery } from "@tanstack/react-query";
import { makeRequest } from "../axios";

// Someone's public profile (name, picture, city, website), found by their
// username: the chat stores only the username. Cached for five minutes, and
// not retried, so a deleted account just shows its username.
export const useProfileByUsername = (username) =>
  useQuery(
    ["profileByUsername", username],
    () =>
      makeRequest
        .get("/users/by-username/" + encodeURIComponent(username))
        .then((res) => res.data),
    { enabled: !!username, staleTime: 5 * 60 * 1000, retry: false }
  );
