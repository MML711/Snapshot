import { QueryClient } from "@tanstack/react-query";

// The one cache of API data for the whole app. It's emptied when someone logs
// in or out (see authContext.js), so the next person never sees the last
// person's feed, even for a moment.
export const queryClient = new QueryClient();
