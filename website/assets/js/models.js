/* Recogniser website — the model catalogue and the model detail template.

   Both pages read data/models.json. The listing sorts the records by their
   latest verified date, never by series number, and renders one card per
   model. The detail page renders the record named by its ?id= parameter.
   Every page here shows a loading state, an empty or not-found state, and an
   error state if the content file cannot be fetched.

   Adding a model takes one object in data/models.json and, optionally, an
   image under assets/images/models/. No HTML or script changes are needed. */

window.Models = (function () {
  "use strict";

  const DATA_PATH = "../data/models.json";
  /* The models/ pages link to each other directly and sit one directory
     below the site root, so their asset paths climb one level. A page
     elsewhere passes its own options. */
  const DEFAULT_OPTIONS = { detailPage: "model.html", assetPrefix: "../" };
  const IMAGE_PATH = /^assets\/images\/models\/[A-Za-z0-9._\/-]+$/;
  /* The model page also lists the update articles that refer to it, so it
     reads the update records and links into the updates folder. */
  const UPDATES_PATH = "../data/updates.json";
  const UPDATE_ARTICLE = "../updates/article.html?slug=";

  function options(custom) {
    return Object.assign({}, DEFAULT_OPTIONS, custom || {});
  }

  function displayName(model) {
    if (model && typeof model.name === "string" && model.name.trim() !== "") {
      return model.name;
    }
    if (model && typeof model.id === "string") {
      return model.id;
    }
    return "";
  }

  /* Records whose latest date is known: the update date if it has one, and
     otherwise the publication date. A date only counts once it parses, so a
     malformed value is treated as absent rather than breaking the order. */
  function latestDate(model) {
    if (!model || typeof model !== "object") {
      return null;
    }
    if (Site.parseDate(model.updated)) {
      return model.updated;
    }
    if (Site.parseDate(model.published)) {
      return model.published;
    }
    return null;
  }

  /* Newest first. Records without a date sort after dated records, and
     otherwise equal records sort by display name. Dates are ISO strings, so
     they compare as text in the same order as chronologically. */
  function sortModels(records) {
    return records.slice().sort((first, second) => {
      const firstDate = latestDate(first);
      const secondDate = latestDate(second);
      if (firstDate && secondDate && firstDate !== secondDate) {
        return firstDate < secondDate ? 1 : -1;
      }
      if (firstDate && !secondDate) {
        return -1;
      }
      if (!firstDate && secondDate) {
        return 1;
      }
      return displayName(first).localeCompare(displayName(second), "en", {
        sensitivity: "base",
      });
    });
  }

  /* A list of model records from the content file. A record without an id
     cannot be linked to or shown on its own, so it is skipped. */
  function records(values) {
    if (!Array.isArray(values)) {
      throw new Error("The models content file is not a list.");
    }
    return values.filter(
      (record) =>
        record &&
        typeof record === "object" &&
        typeof record.id === "string" &&
        record.id.trim() !== ""
    );
  }

  function loadModels(path) {
    return Site.loadJson(path || DATA_PATH)
      .then(records)
      .then(sortModels);
  }

  function detailUrl(model, custom) {
    const settings = options(custom);
    return settings.detailPage + "?id=" + encodeURIComponent(model.id);
  }

  /* An image path kept inside assets/images/models/, or null. Content cannot
     point the page at another host or climb out of the directory. */
  function imageSource(value) {
    const source = typeof value === "string" ? value.trim() : "";
    if (!IMAGE_PATH.test(source) || source.indexOf("..") !== -1) {
      return null;
    }
    return source;
  }

  /* The latest date as a muted line, or null when the record has none. */
  function datedLine(model, className) {
    const time = Site.timeElement(latestDate(model));
    if (!time) {
      return null;
    }
    const element = document.createElement("p");
    element.className = className || "model-meta";
    element.append(time);
    return element;
  }

  /* An optional visual example. Content gives either a path, which is shown
     as a decorative image, or an object with src and alt. */
  function imageElement(model, custom) {
    const settings = options(custom);
    const value = model.image;
    let source = null;
    let alt = "";
    if (value && typeof value === "object") {
      source = imageSource(value.src);
      alt = typeof value.alt === "string" ? value.alt.trim() : "";
    } else {
      source = imageSource(value);
    }
    if (!source) {
      return null;
    }
    const element = document.createElement("img");
    element.className = "card__image";
    element.src = settings.assetPrefix + source;
    element.alt = alt;
    element.loading = "lazy";
    element.decoding = "async";
    return element;
  }

  function card(model, custom) {
    const settings = options(custom);

    const title = document.createElement("h3");
    title.className = "card__title";
    title.append(Site.link(displayName(model), detailUrl(model, settings)));

    const nodes = [
      title,
      datedLine(model, "card__meta"),
      Site.paragraph(model.summary, "card__summary"),
      Site.paragraph(model.architecture, "card__meta"),
      imageElement(model, settings),
    ];

    const item = document.createElement("li");
    item.className = "card";
    item.append(...nodes.filter(Boolean));
    return item;
  }

  function cardList(models, custom) {
    const element = document.createElement("ul");
    element.className = "card-list";
    models.forEach((model) => element.append(card(model, custom)));
    return element;
  }

  function readModelId() {
    const value = new URLSearchParams(window.location.search).get("id");
    return typeof value === "string" ? value.trim() : "";
  }

  /* The page heading block: the display name as the title and the task, or
     failing that the summary, as the opening line. Anything absent is
     removed rather than left empty. */
  function setPageHead(title, opening) {
    const headingElement = document.getElementById("model-title");
    if (headingElement) {
      headingElement.textContent = title;
    }
    document.title = title + " — Recogniser";

    const openingElement = document.getElementById("model-summary");
    if (!openingElement) {
      return;
    }
    if (Site.hasValue(opening)) {
      openingElement.textContent = opening;
    } else {
      openingElement.remove();
    }
  }

  /* The rows of the specification list, in the order a reader needs them.
     Absent fields are dropped by Site.definitionList. */
  function specificationRows(model) {
    return [
      { term: "Architecture", description: model.architecture },
      { term: "Training dataset", description: model.dataset },
      { term: "Supported inputs", description: model.inputs },
      { term: "Input format", description: model.inputSize },
      { term: "Output", description: model.output },
      { term: "Result policy", description: model.resultPolicy },
    ];
  }

  function detailDateLine(model) {
    const updated = Site.parseDate(model.updated) ? model.updated : null;
    const published = Site.parseDate(model.published) ? model.published : null;
    if (!updated && !published) {
      return null;
    }
    const element = document.createElement("p");
    element.className = "model-meta";
    if (updated) {
      element.append("Updated ", Site.timeElement(updated));
    }
    if (updated && published) {
      element.append(" · ");
    }
    if (published) {
      element.append("Published ", Site.timeElement(published));
    }
    return element;
  }

  function detailNodes(model, opening) {
    const nodes = [detailDateLine(model)];

    if (opening !== model.summary) {
      nodes.push(Site.paragraph(model.summary));
    }

    const specification = Site.definitionList(specificationRows(model));
    if (specification) {
      nodes.push(Site.heading("Specification"), specification);
    }

    const evaluation = Site.list(model.evaluation, "prose-list");
    if (evaluation) {
      nodes.push(Site.heading("Evaluation"), evaluation);
    }

    const limitations = Site.list(model.limitations, "prose-list");
    if (limitations) {
      nodes.push(Site.heading("Limitations"), limitations);
    }

    return nodes;
  }

  /* The update articles that name this model, newest first, read from the
     updates content file. A missing or unreadable file leaves the section out
     rather than failing the page: the model record itself has already
     loaded. */
  function relatedUpdates(model) {
    if (!model || !Site.hasValue(model.id)) {
      return Promise.resolve([]);
    }
    const id = model.id;
    return Site.loadJson(UPDATES_PATH)
      .then((values) => {
        const updates = Array.isArray(values) ? values : [];
        return updates
          .filter(
            (entry) =>
              entry &&
              typeof entry === "object" &&
              typeof entry.slug === "string" &&
              entry.slug.trim() !== "" &&
              typeof entry.title === "string" &&
              entry.title.trim() !== "" &&
              Site.parseDate(entry.date) &&
              Array.isArray(entry.models) &&
              entry.models.indexOf(id) !== -1
          )
          .sort((first, second) => {
            if (first.date === second.date) {
              return 0;
            }
            return first.date < second.date ? 1 : -1;
          });
      })
      .catch((error) => {
        console.warn("Related updates could not be read.", error);
        return [];
      });
  }

  /* A "Related updates" block, or null when no article refers to the model,
     in which case the page renders exactly as a record with no updates does. */
  function relatedSection(updates) {
    const links = Site.linkList(
      updates.map((update) => ({
        text: update.title,
        href: UPDATE_ARTICLE + encodeURIComponent(update.slug),
      }))
    );
    if (!links) {
      return null;
    }
    const section = document.createElement("section");
    section.className = "model-related";
    section.append(Site.heading("Related updates"), links);
    return section;
  }

  /* Appended once the update records have been read, so a slow or missing
     file never delays the model itself. */
  function appendRelated(container, model) {
    relatedUpdates(model).then((updates) => {
      const section = relatedSection(updates);
      if (section && container.isConnected) {
        container.append(section);
      }
    });
  }

  function renderModel(container, model) {
    const opening = Site.hasValue(model.task) ? model.task : model.summary;
    setPageHead(displayName(model), opening);
    Site.render(container, detailNodes(model, opening));
    appendRelated(container, model);
  }

  function renderNotFound(container, id) {
    setPageHead("Model not found", null);
    const message = id
      ? "No model in the catalogue matches that address. It may have been renamed or removed."
      : "No model was requested. Open a model from the models list to see its details.";
    Site.render(container, Site.emptyState(message));
  }

  function renderListing() {
    const container = document.getElementById("model-list");
    if (!container) {
      return;
    }
    Site.render(container, Site.loadingState("Loading models…"));

    loadModels()
      .then((models) => {
        if (models.length === 0) {
          Site.render(container, Site.emptyState("No models published yet."));
          return;
        }
        Site.render(container, cardList(models));
      })
      .catch((error) => {
        console.error("The model catalogue could not be loaded.", error);
        Site.render(container, Site.errorState());
      });
  }

  function renderDetail() {
    const container = document.getElementById("model-detail");
    if (!container) {
      return;
    }
    const id = readModelId();
    Site.render(container, Site.loadingState("Loading model…"));

    loadModels()
      .then((models) => {
        const model = id
          ? models.find((entry) => entry.id === id)
          : null;
        if (model) {
          renderModel(container, model);
          return;
        }
        renderNotFound(container, id);
      })
      .catch((error) => {
        console.error("The model record could not be loaded.", error);
        Site.render(container, Site.errorState());
      });
  }

  function init() {
    renderListing();
    renderDetail();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return {
    DATA_PATH: DATA_PATH,
    loadModels: loadModels,
    sortModels: sortModels,
    card: card,
    cardList: cardList,
    detailUrl: detailUrl,
  };
})();
