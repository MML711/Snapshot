// A saved website as a link: its address, and the text to show without the
// "https://". Only http and https links: the API accepts nothing else, and
// a "javascript:" link would run code when clicked.
export const websiteLink = (website) => {
  try {
    const url = new URL(website);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return {
      href: url.href,
      label: (url.host + url.pathname + url.search).replace(/\/$/, ""),
    };
  } catch {
    return null;
  }
};
