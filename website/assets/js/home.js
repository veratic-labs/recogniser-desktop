/* Recogniser website — the homepage's data blocks.

   The homepage summarises the pages it links to rather than keeping its own
   copy of anything: the newest three models come from data/models.json, the
   newest three updates from data/updates.json, and the current release version
   under the Download action comes from data/releases.json, rendered by
   download.js. The card and row builders are the ones the Models and Updates
   pages use, so ordering, labels, and links never differ between the homepage
   and the full listing.

   Each block renders its own loading, empty, or error state, so a content file
   that fails to load empties one block instead of the whole page. */

window.Home = (function () {
  "use strict";

  const LIMIT = 3;
  /* The homepage sits at the site root, so its data paths carry no ../ prefix
     and its links reach into the pages' own folders. */
  const MODELS_PATH = "data/models.json";
  const UPDATES_PATH = "data/updates.json";
  const MODEL_OPTIONS = { detailPage: "models/model.html", assetPrefix: "" };
  const UPDATE_OPTIONS = { articlePage: "updates/article.html" };

  function renderModels() {
    const container = document.getElementById("latest-models");
    if (!container) {
      return;
    }
    Site.render(container, Site.loadingState("Loading models…"));

    Models.loadModels(MODELS_PATH)
      .then((models) => {
        if (models.length === 0) {
          Site.render(container, Site.emptyState("No models are listed yet."));
          return;
        }
        Site.render(
          container,
          Models.cardList(models.slice(0, LIMIT), MODEL_OPTIONS)
        );
      })
      .catch((error) => {
        console.error("The latest models could not be loaded.", error);
        Site.render(container, Site.errorState());
      });
  }

  function renderUpdates() {
    const container = document.getElementById("latest-updates");
    if (!container) {
      return;
    }
    Site.render(container, Site.loadingState("Loading updates…"));

    Updates.loadUpdates(UPDATES_PATH)
      .then((updates) => {
        if (updates.length === 0) {
          Site.render(
            container,
            Site.emptyState("No updates are published yet.")
          );
          return;
        }
        Site.render(
          container,
          Updates.rowList(updates.slice(0, LIMIT), UPDATE_OPTIONS)
        );
      })
      .catch((error) => {
        console.error("The latest updates could not be loaded.", error);
        Site.render(container, Site.errorState());
      });
  }

  function init() {
    renderModels();
    renderUpdates();
    /* The version beside the Download action is the release selection from
       download.js, so the homepage cannot disagree with the Download page. */
    Download.renderVersion();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return {
    LIMIT: LIMIT,
    MODELS_PATH: MODELS_PATH,
    UPDATES_PATH: UPDATES_PATH,
  };
})();
