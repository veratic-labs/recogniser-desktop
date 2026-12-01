/* Recogniser website — shared helpers.

   Used by every page that renders a content file from data/: fetching the
   JSON, formatting dates, building the elements a record is rendered into,
   and the visible loading, empty, and error states. Content values are
   always written with textContent, so a content file can never inject
   markup. Load this file before a page's own script. */

window.Site = (function () {
  "use strict";

  const REPOSITORY_URL = "https://github.com/veratic-labs/recogniser-desktop";
  const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
  const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  /* True when a content value carries something to render. Absent optional
     fields are null in the content files, so null and empty values count as
     absent rather than rendering as blank lines. */
  function hasValue(value) {
    if (value === null || value === undefined) {
      return false;
    }
    if (typeof value === "string") {
      return value.trim() !== "";
    }
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    return true;
  }

  /* A real calendar date in YYYY-MM-DD form, or null. Dates are plain dates,
     so they are parsed and compared in UTC and never shift with the
     visitor's time zone. */
  function parseDate(value) {
    if (typeof value !== "string" || !ISO_DATE.test(value)) {
      return null;
    }
    const parts = value.split("-").map(Number);
    const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    if (
      Number.isNaN(date.getTime()) ||
      date.getUTCFullYear() !== parts[0] ||
      date.getUTCMonth() !== parts[1] - 1 ||
      date.getUTCDate() !== parts[2]
    ) {
      return null;
    }
    return date;
  }

  function formatDate(value) {
    const date = parseDate(value);
    return date ? DATE_FORMAT.format(date) : "";
  }

  function timeElement(value, className) {
    const date = parseDate(value);
    if (!date) {
      return null;
    }
    const element = document.createElement("time");
    element.setAttribute("datetime", value);
    element.textContent = DATE_FORMAT.format(date);
    if (className) {
      element.className = className;
    }
    return element;
  }

  function link(text, href, options) {
    const settings = options || {};
    const element = document.createElement("a");
    element.href = href;
    element.textContent = text;
    if (settings.external) {
      const hint = document.createElement("span");
      hint.className = "visually-hidden";
      hint.textContent = " (opens in a new tab)";
      element.append(hint);
      element.rel = "noopener";
      element.target = "_blank";
    }
    return element;
  }

  function paragraph(text, className) {
    if (!hasValue(text)) {
      return null;
    }
    const element = document.createElement("p");
    element.textContent = text;
    if (className) {
      element.className = className;
    }
    return element;
  }

  /* An unordered list from an array of strings, or null when there is
     nothing to list. */
  function list(items, className) {
    if (!Array.isArray(items)) {
      return null;
    }
    const entries = items.filter(
      (item) => typeof item === "string" && item.trim() !== ""
    );
    if (entries.length === 0) {
      return null;
    }
    const element = document.createElement("ul");
    if (className) {
      element.className = className;
    }
    entries.forEach((item) => {
      const entry = document.createElement("li");
      entry.textContent = item;
      element.append(entry);
    });
    return element;
  }

  function heading(text) {
    if (!hasValue(text)) {
      return null;
    }
    const element = document.createElement("h2");
    element.textContent = text;
    return element;
  }

  /* A "Specification" style definition list. Each row is a term and a
     description, either a string or an array of strings. Rows without both
     are dropped, so an absent field leaves no empty row behind. */
  function definitionList(rows) {
    const filled = (Array.isArray(rows) ? rows : []).filter(
      (row) => row && hasValue(row.term) && hasValue(row.description)
    );
    if (filled.length === 0) {
      return null;
    }

    const element = document.createElement("dl");
    element.className = "spec-list";
    filled.forEach((row) => {
      const term = document.createElement("dt");
      term.className = "spec-list__term";
      term.textContent = row.term;

      const description = document.createElement("dd");
      description.className = "spec-list__description";
      if (Array.isArray(row.description)) {
        const values = list(row.description, "prose-list");
        if (!values) {
          return;
        }
        description.append(values);
      } else {
        description.textContent = row.description;
      }

      const group = document.createElement("div");
      group.className = "spec-list__row";
      group.append(term, description);
      element.append(group);
    });
    return element;
  }

  function loadingState(message) {
    const element = document.createElement("p");
    element.className = "empty-state";
    element.textContent = message || "Loading…";
    return element;
  }

  function emptyState(message) {
    const element = document.createElement("p");
    element.className = "empty-state";
    element.textContent = message;
    return element;
  }

  function errorState() {
    const element = document.createElement("p");
    element.className = "empty-state";
    element.textContent = "Content could not be loaded. ";
    element.append(
      link("Check the project repository on GitHub", REPOSITORY_URL, {
        external: true,
      }),
      "."
    );
    return element;
  }

  /* Replace a region's children with the given nodes, skipping any that a
     builder returned as absent. */
  function render(container, nodes) {
    if (!container) {
      return;
    }
    const values = (Array.isArray(nodes) ? nodes : [nodes]).filter(Boolean);
    container.replaceChildren(...values);
  }

  function loadJson(path) {
    return fetch(path, { headers: { Accept: "application/json" } }).then(
      (response) => {
        if (!response.ok) {
          throw new Error(
            "Request for " + path + " failed with status " + response.status + "."
          );
        }
        return response.json();
      }
    );
  }

  return {
    REPOSITORY_URL: REPOSITORY_URL,
    hasValue: hasValue,
    parseDate: parseDate,
    formatDate: formatDate,
    timeElement: timeElement,
    link: link,
    paragraph: paragraph,
    list: list,
    heading: heading,
    definitionList: definitionList,
    loadingState: loadingState,
    emptyState: emptyState,
    errorState: errorState,
    render: render,
    loadJson: loadJson,
  };
})();
