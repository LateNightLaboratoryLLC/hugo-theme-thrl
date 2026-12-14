// Search page: queries Algolia's REST API directly (no client library) as the reader
// types, and shows title, date and a snippet for each result. Settings come from the
// data attributes on .search (see layouts/search/list.html).

const box = document.querySelector(".search");
const input = document.getElementById("search-input");
const status = box.querySelector(".search-status");
const results = box.querySelector(".search-results");
const { appId, index, key } = box.dataset;

// Algolia wraps matches in these markers; the text is escaped first, then they become <mark>
const PRE = "\u0001";
const POST = "\u0002";

const escape = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const marked = (s) => escape(s).replaceAll(PRE, "<mark>").replaceAll(POST, "</mark>");
const dateFormat = new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" });

let latest = 0;

async function search(query) {
  const id = ++latest;
  if (!query.trim()) {
    results.replaceChildren();
    status.textContent = "";
    return;
  }
  const params = new URLSearchParams({
    query,
    hitsPerPage: "20",
    attributesToSnippet: "content:40",
    attributesToHighlight: "title,subtitle,description",
    snippetEllipsisText: "…",
    highlightPreTag: PRE,
    highlightPostTag: POST,
  });
  let data;
  try {
    const res = await fetch(`https://${appId}-dsn.algolia.net/1/indexes/${encodeURIComponent(index)}/query`, {
      method: "POST",
      headers: { "X-Algolia-Application-Id": appId, "X-Algolia-API-Key": key },
      body: JSON.stringify({ params: params.toString() }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
  } catch (e) {
    if (id === latest) status.textContent = "Search isn't available right now. Please try again later.";
    return;
  }
  if (id !== latest) return; // a newer query has started

  const hits = data.hits || [];
  status.textContent = hits.length
    ? `${data.nbHits} result${data.nbHits === 1 ? "" : "s"} for “${query}”`
    : `No results for “${query}”.`;
  results.innerHTML = hits
    .map((hit) => {
      const hl = hit._highlightResult || {};
      const sn = hit._snippetResult || {};
      const title = hl.title ? marked(hl.title.value) : escape(hit.title);
      const subtitle = hl.subtitle?.value ? marked(hl.subtitle.value) : "";
      // A snippet of the body when the match is there, else the description
      let text = "";
      if (sn.content && sn.content.matchLevel !== "none") text = marked(sn.content.value);
      else if (hl.description?.value) text = marked(hl.description.value);
      else if (sn.content) text = marked(sn.content.value);
      const date = hit.date ? `<time datetime="${new Date(hit.date * 1000).toISOString().slice(0, 10)}">${dateFormat.format(new Date(hit.date * 1000))}</time>` : "";
      return `<li class="search-result">
        <h2><a href="${escape(hit.url)}">${title}</a></h2>
        ${subtitle ? `<p class="search-subtitle">${subtitle}</p>` : ""}
        ${text ? `<p class="search-snippet">${text}</p>` : ""}
        ${date ? `<p class="post-meta">${date}</p>` : ""}
      </li>`;
    })
    .join("");
}

let timer;
input.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const q = input.value;
    const url = new URL(location.href);
    if (q.trim()) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    history.replaceState(null, "", url);
    search(q);
  }, 200);
});
box.querySelector(".search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  clearTimeout(timer);
  search(input.value);
});

// Start from ?q= (a shared link, or the header search box on another page)
const initial = new URLSearchParams(location.search).get("q") || "";
input.value = initial;
search(initial);
input.focus();
