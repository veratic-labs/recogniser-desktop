/* Recogniser website — the updates list and the update article template.

   Both pages read data/updates.json. The listing sorts the records by their
   publication date, newest first, and renders one row per update. The article
   page renders the record named by its ?slug= parameter, its body blocks, and
   links to the models it refers to. Every page here shows a loading state, an
   empty or not-found state, and an error state if the content file cannot be
   fetched.

   Adding an update takes one object in data/updates.json. No HTML or script
   changes are needed. */

window.Updates = (function () {
  "use strict";

  const DATA_PATH = "../data/updates.json";
  const MODELS_PATH = "../data/models.json";
  /* An article's optional release reference is checked against the release
     records, and only the entry the Download page shows is linked. */
  const RELEASES_PATH = "../data/releases.json";
  /* The updates/ pages sit one directory below the site root, so an article
     is linked from its own directory and an image path climbs one level. A
     page elsewhere, such as the homepage, passes its own options. */
  const ARTICLE_PAGE = "article.html";
  const DEFAULT_OPTIONS = { articlePage: ARTICLE_PAGE };
  const MODEL_PAGE = "../models/model.html";
  const DOWNLOAD_PAGE = "../download/";
  const ASSET_PREFIX = "../";

  /* The only accepted type values, and the label each one renders as. A value
     outside this table renders no label rather than a raw content value. */
  const TYPE_LABELS = {
    application: "Application",
    model: "Model",
    project: "Project",
  };

  function typeLabel(value) {
    if (typeof value !== "string") {
      return "";
    }
    return Object.prototype.hasOwnProperty.call(TYPE_LABELS, value)
      ? TYPE_LABELS[value]
      : "";
  }

  function articleUrl(slug, custom) {
    const settings = Object.assign({}, DEFAULT_OPTIONS, custom || {});
    return settings.articlePage + "?slug=" + encodeURIComponent(slug);
  }

  function modelName(model) {
    if (model && typeof model.name === "string" && model.name.trim() !== "") {
      return model.name;
    }
    if (model && typeof model.id === "string") {
      return model.id;
    }
    return "";
  }

  /* A list of update records. An entry without a slug, a title, or a real
     publication date cannot be linked to or ordered, so it is skipped with a
     warning instead of being rendered as a broken row. */
  function records(values) {
    if (!Array.isArray(values)) {
      throw new Error("The updates content file is not a list.");
    }
    const usable = [];
    values.forEach((record) => {
      if (!record || typeof record !== "object") {
        return;
      }
      const slug = typeof record.slug === "string" ? record.slug.trim() : "";
      const title = typeof record.title === "string" ? record.title.trim() : "";
      if (!slug || !title || !Site.parseDate(record.date)) {
        console.warn(
          "Skipping an update without a slug, a title, or a publication date.",
          record
        );
        return;
      }
      usable.push(record);
    });
    return usable;
  }

  /* Newest first. Dates are ISO strings, so they compare as text in the same
     order as chronologically; records published on the same day fall back to
     the title so the order is stable. */
  function sortUpdates(updates) {
    return updates.slice().sort((first, second) => {
      if (first.date !== second.date) {
        return first.date < second.date ? 1 : -1;
      }
      return first.title.localeCompare(second.title, "en", {
        sensitivity: "base",
      });
    });
  }

  function loadUpdates(path) {
    return Site.loadJson(path || DATA_PATH).then(records).then(sortUpdates);
  }

  /* A model list is only needed for the "Related" links. Failing to read it
     leaves those links out; it does not fail the article, which has already
     loaded. */
  function loadModels(path) {
    return Site.loadJson(path || MODELS_PATH)
      .then((values) => {
        const list = Array.isArray(values) ? values : [];
        return list.filter(
          (model) =>
            model &&
            typeof model === "object" &&
            typeof model.id === "string" &&
            model.id.trim() !== ""
        );
      })
      .catch((error) => {
        console.warn("The model list could not be read.", error);
        return [];
      });
  }

  /* The published releases, read only to resolve an article's optional release
     reference. The flag travels with the version because a download link is
     only correct for the release the Download page itself shows. Failing to
     read them leaves that link out; it does not fail the article, which has
     already loaded. */
  function loadReleases(path) {
    return Site.loadJson(path || RELEASES_PATH)
      .then((values) => {
        const list = Array.isArray(values) ? values : [];
        return list
          .filter((record) => record && typeof record === "object")
          .map((record) => ({
            version:
              typeof record.version === "string" ? record.version.trim() : "",
            current: record.current === true,
          }))
          .filter((record) => record.version !== "");
      })
      .catch((error) => {
        console.warn(
          "The release records could not be read, so release links are left out.",
          error
        );
        return [];
      });
  }

  /* The version the Download page shows: the single entry flagged current. No
     flag, or more than one, means there is no version to link to, because the
     Download page shows no single release in that state either. */
  function currentVersion(releases) {
    const flagged = releases.filter((record) => record.current);
    return flagged.length === 1 ? flagged[0].version : null;
  }

  /* One listing row. The whole row is the link, so the title, the date, the
     type label, and the summary are all part of the same target. */
  function row(update, custom) {
    const meta = document.createElement("p");
    meta.className = "update-row__meta";
    const label = typeLabel(update.type);
    if (label) {
      const type = document.createElement("span");
      type.className = "label";
      type.textContent = label;
      meta.append(type);
    }
    const time = Site.timeElement(update.date);
    if (time) {
      meta.append(time);
    }

    const title = document.createElement("h3");
    title.className = "update-row__title";
    title.textContent = update.title;

    const link = document.createElement("a");
    link.className = "update-row__link";
    link.href = articleUrl(update.slug, custom);
    link.append(
      ...[
        meta.childElementCount > 0 ? meta : null,
        title,
        Site.paragraph(update.summary, "update-row__summary"),
      ].filter(Boolean)
    );

    const item = document.createElement("li");
    item.className = "update-row";
    item.append(link);
    return item;
  }

  function rowList(updates, custom) {
    const element = document.createElement("ul");
    element.className = "update-list";
    updates.forEach((update) => element.append(row(update, custom)));
    return element;
  }

  /* An image block. A source outside assets/images/ is skipped rather than
     rendered as a broken image. */
  function figure(block) {
    const source = Site.imageUrl(block.src);
    if (!source) {
      console.warn("Skipping an article image with an unusable source.", block);
      return null;
    }
    const image = document.createElement("img");
    image.src = ASSET_PREFIX + source;
    image.alt = typeof block.alt === "string" ? block.alt.trim() : "";
    image.loading = "lazy";
    image.decoding = "async";

    const element = document.createElement("figure");
    element.className = "article-figure";
    element.append(image);

    if (Site.hasValue(block.caption)) {
      const caption = document.createElement("figcaption");
      caption.className = "article-figure__caption";
      caption.textContent = block.caption;
      element.append(caption);
    }
    return element;
  }

  /* A link block. A refused URL still shows its text, as plain text with no
     href, so a bad value degrades to a sentence rather than disappearing. */
  function linkBlock(block) {
    const text = typeof block.text === "string" ? block.text.trim() : "";
    if (text === "") {
      return null;
    }
    const target = Site.linkTarget(block.url);
    const element = document.createElement("p");
    element.className = "article-link";
    if (!target) {
      console.warn("An article link has an unusable URL and is shown as text.", block);
      element.textContent = text;
      return element;
    }
    element.append(Site.link(text, target.href, { external: target.external }));
    return element;
  }

  /* The nodes for one body block. An unsupported type is skipped, so a future
     block never breaks an article. */
  function blockNodes(block) {
    if (!block || typeof block !== "object") {
      return [];
    }
    switch (block.type) {
      case "paragraph":
        return [Site.paragraph(block.text)];
      case "heading":
        return [Site.heading(block.text)];
      case "list":
        return [Site.list(block.items, "prose-list")];
      case "image":
        return [figure(block)];
      case "link":
        return [linkBlock(block)];
      default:
        console.warn("Skipping an unsupported article block.", block);
        return [];
    }
  }

  /* The "Related" block: the models the article refers to, named and linked
     from the model catalogue, and the release it refers to when that version
     is the current published release. Only references that resolve are linked;
     an unknown or superseded one is reported and left out. */
  function relatedSection(update, models, releases) {
    const entries = [];
    const modelIds = Array.isArray(update.models) ? update.models : [];
    modelIds.forEach((id) => {
      const model = models.find((entry) => entry.id === id);
      if (!model) {
        console.warn(
          "An update refers to a model that is not in the catalogue.",
          id
        );
        return;
      }
      entries.push({
        text: modelName(model),
        href: MODEL_PAGE + "?id=" + encodeURIComponent(model.id),
      });
    });

    const version =
      typeof update.release === "string" ? update.release.trim() : "";
    if (version !== "") {
      const releaseRecords = Array.isArray(releases) ? releases : [];
      const current = currentVersion(releaseRecords);
      if (current === version) {
        entries.push({
          text: "Download Recogniser " + version,
          href: DOWNLOAD_PAGE,
        });
      } else if (current === null) {
        console.warn(
          "No single release is recorded as current, so no release link is shown.",
          version
        );
      } else if (releaseRecords.some((record) => record.version === version)) {
        console.warn(
          "An update refers to a release that is no longer current, so no release link is shown.",
          version
        );
      } else {
        console.warn(
          "An update refers to a release that no release record defines.",
          version
        );
      }
    }

    const links = Site.linkList(entries);
    if (!links) {
      return null;
    }
    const section = document.createElement("section");
    section.className = "article-related";
    section.append(Site.heading("Related"), links);
    return section;
  }

  function readSlug() {
    const value = new URLSearchParams(window.location.search).get("slug");
    return typeof value === "string" ? value.trim() : "";
  }

  /* The page heading block: the type label, the title, and the date. Anything
     absent is removed rather than left behind empty. */
  function setPageHead(update) {
    const labelElement = document.getElementById("article-type");
    const label = typeLabel(update.type);
    if (labelElement) {
      if (label) {
        labelElement.textContent = label;
      } else {
        labelElement.remove();
      }
    }

    const titleElement = document.getElementById("article-title");
    if (titleElement) {
      titleElement.textContent = update.title;
    }
    document.title = update.title + " — Recogniser";

    const metaElement = document.getElementById("article-meta");
    if (!metaElement) {
      return;
    }
    const time = Site.timeElement(update.date);
    if (time) {
      metaElement.replaceChildren(time);
    } else {
      metaElement.remove();
    }
  }

  function renderArticle(container, update, models, releases) {
    setPageHead(update);

    const nodes = [];
    const blocks = Array.isArray(update.body) ? update.body : [];
    blocks.forEach((block) => nodes.push(...blockNodes(block)));

    const related = relatedSection(update, models, releases);
    if (related) {
      nodes.push(related);
    }

    if (nodes.length === 0) {
      Site.render(
        container,
        Site.emptyState("This update has no article content yet.")
      );
      return;
    }
    Site.render(container, nodes);
  }

  /* A slug that matches no record, or a page opened with no slug at all. */
  function renderNotFound(container, slug) {
    const labelElement = document.getElementById("article-type");
    if (labelElement) {
      labelElement.textContent = "Update";
    }
    const titleElement = document.getElementById("article-title");
    if (titleElement) {
      titleElement.textContent = "Update not found";
    }
    document.title = "Update not found — Recogniser";

    const metaElement = document.getElementById("article-meta");
    if (metaElement) {
      metaElement.remove();
    }

    Site.render(
      container,
      Site.emptyState(
        slug
          ? "No update matches that address. It may have been renamed, or the link may be out of date."
          : "No update was requested. Open an update from the updates list to read it."
      )
    );
  }

  function renderListing() {
    const container = document.getElementById("update-list");
    if (!container) {
      return;
    }
    Site.render(container, Site.loadingState("Loading updates…"));

    loadUpdates()
      .then((updates) => {
        if (updates.length === 0) {
          Site.render(container, Site.emptyState("No updates published yet."));
          return;
        }
        Site.render(container, rowList(updates));
      })
      .catch((error) => {
        console.error("The update list could not be loaded.", error);
        Site.render(container, Site.errorState());
      });
  }

  function renderArticlePage() {
    const container = document.getElementById("article");
    if (!container) {
      return;
    }
    const slug = readSlug();
    Site.render(container, Site.loadingState("Loading update…"));

    Promise.all([loadUpdates(), loadModels(), loadReleases()])
      .then((results) => {
        const updates = results[0];
        const models = results[1];
        const releases = results[2];
        const update = slug ? updates.find((entry) => entry.slug === slug) : null;
        if (update) {
          renderArticle(container, update, models, releases);
          return;
        }
        renderNotFound(container, slug);
      })
      .catch((error) => {
        console.error("The update could not be loaded.", error);
        Site.render(container, Site.errorState());
      });
  }

  /* Each page carries only the region it renders, so one init runs both. */
  function init() {
    renderListing();
    renderArticlePage();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return {
    DATA_PATH: DATA_PATH,
    TYPE_LABELS: TYPE_LABELS,
    typeLabel: typeLabel,
    articleUrl: articleUrl,
    loadUpdates: loadUpdates,
    sortUpdates: sortUpdates,
    rowList: rowList,
  };
})();
