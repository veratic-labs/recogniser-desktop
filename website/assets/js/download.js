/* Recogniser website — the current-release block and the homepage's release
   note.

   data/releases.json is the single source of truth for published application
   releases. The Download page renders exactly one of the three states in
   WEBPLAN 5.5.2 from the entry flagged current, and the homepage shows that
   entry's version beside its Download action. No page reads
   packaging/version.txt, and nothing here invents a version, a date, a size, a
   checksum, or a URL: a field the record leaves null renders nothing.

   Publishing a release takes one object in data/releases.json carrying
   current: true, with the flag removed from the entry it replaces, plus the
   installer and checksum files uploaded to that GitHub Release. No HTML or
   script edit is needed. */

window.Download = (function () {
  "use strict";

  const DATA_PATH = "../data/releases.json";
  /* The homepage sits at the site root, so the same file is reached without
     the ../ prefix there. */
  const HOME_DATA_PATH = "data/releases.json";
  /* Read only to confirm that a release's notesSlug names a real article. A
     release-notes link is rendered only when it resolves. */
  const UPDATES_PATH = "../data/updates.json";
  const RELEASE_NOTES = "../updates/article.html?slug=";
  const GITHUB_RELEASES =
    "https://github.com/veratic-labs/recogniser-desktop/releases";

  /* The platform vocabulary of WEBPLAN 5.5.1, written exactly as the Download
     page states it. Only these strings render, so a release record cannot
     describe a platform the project has neither tested nor documented. A
     platform that is both tested and a target is described as tested once. */
  const TESTED_PLATFORM_TEXT = {
    "Windows 11 x64": "Windows 11 x64 \u2014 tested.",
  };
  const TARGET_PLATFORM_TEXT = {
    "Windows 10 x64":
      "Windows 10 x64 \u2014 a documented target; compatibility has not been tested.",
  };
  const EXCLUDED_PLATFORM_TEXT =
    "Windows on ARM and 32-bit Windows \u2014 not supported.";

  function lookup(table, key) {
    return Object.prototype.hasOwnProperty.call(table, key) ? table[key] : null;
  }

  function versionOf(record) {
    return typeof record.version === "string" ? record.version.trim() : "";
  }

  /* A list of release records. A record without a version cannot be named or
     matched, so it is skipped with a warning rather than rendered. */
  function records(values) {
    if (!Array.isArray(values)) {
      throw new Error("The releases content file is not a list.");
    }
    const usable = [];
    values.forEach((record) => {
      if (!record || typeof record !== "object") {
        return;
      }
      if (versionOf(record) === "") {
        console.warn("Skipping a release record without a version.", record);
        return;
      }
      usable.push(record);
    });
    return usable;
  }

  function loadReleases(path) {
    return Site.loadJson(path || DATA_PATH).then(records);
  }

  /* The entry flagged current. The newest entry by date is never used as a
     fallback, so an unrecorded release can never be presented as current. No
     flagged entry means no public release; more than one is ambiguous, and the
     affected regions show the error state rather than guessing. */
  function selectCurrent(releases) {
    const flagged = releases.filter((record) => record.current === true);
    if (flagged.length > 1) {
      return { record: null, ambiguous: true };
    }
    return {
      record: flagged.length === 1 ? flagged[0] : null,
      ambiguous: false,
    };
  }

  /* The slugs the update articles define, or null when that file cannot be
     read. Null means a release-notes link cannot be verified, so none is
     rendered. */
  function loadArticleSlugs(path) {
    return Site.loadJson(path || UPDATES_PATH)
      .then((values) => {
        const list = Array.isArray(values) ? values : [];
        return list
          .filter(
            (entry) =>
              entry && typeof entry === "object" && typeof entry.slug === "string"
          )
          .map((entry) => entry.slug.trim())
          .filter((slug) => slug !== "");
      })
      .catch((error) => {
        console.warn(
          "The update list could not be read, so release-notes links are left out.",
          error
        );
        return null;
      });
  }

  /* The published installer and checksum URLs. Both are absolute http(s) URLs
     on the release, checked like every other URL from a content file; a refused
     value is reported and leaves the control out, so no state links to a file
     the site cannot vouch for. */
  function installerUrl(record) {
    const url = Site.externalUrl(record.installer);
    if (!url && Site.hasValue(record.installer)) {
      console.warn(
        "A release installer URL is not an absolute http(s) URL and is not used.",
        record.installer
      );
    }
    return url;
  }

  function checksumUrl(record) {
    const url = Site.externalUrl(record.sha256Url);
    if (!url && Site.hasValue(record.sha256Url)) {
      console.warn(
        "A release checksum URL is not an absolute http(s) URL and is not used.",
        record.sha256Url
      );
    }
    return url;
  }

  /* The release's own page on GitHub, falling back to the releases list while
     the record carries no usable URL. */
  function releasePageUrl(record) {
    const url = Site.externalUrl(record.githubReleaseUrl);
    if (!url && Site.hasValue(record.githubReleaseUrl)) {
      console.warn(
        "A release GitHub URL is not an absolute http(s) URL and is not used.",
        record.githubReleaseUrl
      );
    }
    return url || GITHUB_RELEASES;
  }

  /* The agreed platform wording for one record, in reading order: the tested
     platform first, then the documented targets it does not already cover. A
     value outside the vocabulary is reported and left out. */
  function platformLines(record) {
    const lines = [];
    const tested = Array.isArray(record.testedPlatforms)
      ? record.testedPlatforms
      : [];
    const targets = Array.isArray(record.targetPlatforms)
      ? record.targetPlatforms
      : [];

    tested.forEach((value) => {
      const text =
        typeof value === "string" ? lookup(TESTED_PLATFORM_TEXT, value) : null;
      if (text) {
        if (lines.indexOf(text) === -1) {
          lines.push(text);
        }
        return;
      }
      console.warn(
        "A release names a tested platform outside the agreed wording.",
        value
      );
    });

    targets.forEach((value) => {
      if (typeof value === "string" && lookup(TESTED_PLATFORM_TEXT, value)) {
        return;
      }
      const text =
        typeof value === "string" ? lookup(TARGET_PLATFORM_TEXT, value) : null;
      if (text) {
        if (lines.indexOf(text) === -1) {
          lines.push(text);
        }
        return;
      }
      console.warn(
        "A release names a target platform outside the agreed wording.",
        value
      );
    });

    return lines;
  }

  /* The platform lines as list items. The page's own list is the container, so
     its items are replaced rather than another list being nested inside it. */
  function platformItems(lines) {
    return lines.map((line) => {
      const item = document.createElement("li");
      item.textContent = line;
      return item;
    });
  }

  /* Replace the page's platform list with the wording the current release
     records. With no release, or with a record naming nothing recognisable,
     the list already in the page stands: it states the same verified facts. */
  function applyPlatforms(record) {
    const container = document.getElementById("platform-list");
    if (!container) {
      return;
    }
    const lines = platformLines(record);
    if (lines.length === 0) {
      console.warn(
        "The current release records no platform in the agreed wording, so the page's own platform list stands."
      );
      return;
    }
    Site.render(
      container,
      platformItems(lines.concat(EXCLUDED_PLATFORM_TEXT))
    );
  }

  function buttonLink(text, href, secondary) {
    const element = Site.link(text, href, { external: true });
    element.className = secondary ? "button button--secondary" : "button";
    return element;
  }

  /* The control for a release whose installer is not published. It keeps the
     button's shape so the state reads as unavailable rather than absent. */
  function unavailableControl() {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "button";
    element.disabled = true;
    element.textContent = "Installer not published yet";
    return element;
  }

  function actionGroup(nodes) {
    const group = document.createElement("div");
    group.className = "release-panel__actions";
    group.append(...nodes);
    return group;
  }

  function titledPanel(title, nodes) {
    const panel = document.createElement("div");
    panel.className = "release-panel";

    const heading = document.createElement("h3");
    heading.className = "release-panel__title";
    heading.textContent = title;

    panel.append(heading, ...nodes.filter(Boolean));
    return panel;
  }

  function noteNode(linkNode) {
    const element = document.createElement("p");
    element.className = "release-panel__note";
    element.append(linkNode);
    return element;
  }

  /* The verified date, and the installer's size when the build recorded one.
     Absent fields leave no line behind. */
  function metaNode(record) {
    const element = document.createElement("p");
    element.className = "release-panel__meta";
    const time = Site.timeElement(record.date);
    if (time) {
      element.append(time);
    }
    if (Site.hasValue(record.installerSize)) {
      if (element.childNodes.length > 0) {
        element.append(" \u00b7 ");
      }
      element.append(String(record.installerSize));
    }
    return element.childNodes.length > 0 ? element : null;
  }

  function checksumNode(record) {
    if (!Site.hasValue(record.sha256)) {
      return null;
    }
    const element = document.createElement("p");
    element.className = "release-panel__checksum";
    const value = document.createElement("code");
    value.textContent = String(record.sha256);
    element.append("SHA-256 ", value);
    return element;
  }

  /* The links under the release: its notes only when the slug names a real
     article, and its page on GitHub always. */
  function linkNodes(record, slugs) {
    const nodes = [];
    const version = versionOf(record);
    const slug =
      typeof record.notesSlug === "string" ? record.notesSlug.trim() : "";

    if (slug !== "") {
      if (slugs && slugs.indexOf(slug) !== -1) {
        nodes.push(
          noteNode(
            Site.link("Release notes", RELEASE_NOTES + encodeURIComponent(slug))
          )
        );
      } else {
        console.warn(
          slugs
            ? "A release names release notes that no update article defines."
            : "No release-notes link is shown because the update list could not be read.",
          slug
        );
      }
    }

    nodes.push(
      noteNode(
        Site.link(
          "Recogniser " + version + " on GitHub Releases",
          releasePageUrl(record),
          { external: true }
        )
      )
    );
    return nodes;
  }

  /* Published: the version as the heading, the verified facts, the installer
     and its checksum when the assets exist, and the release's GitHub page. */
  function publishedPanel(record, slugs) {
    const installer = installerUrl(record);
    const checksum = checksumUrl(record);

    const actions = [];
    if (installer) {
      actions.push(buttonLink("Download installer", installer, false));
      if (checksum) {
        actions.push(buttonLink("SHA-256 checksum", checksum, true));
      }
    } else {
      actions.push(unavailableControl());
    }

    return titledPanel("Recogniser " + versionOf(record), [
      metaNode(record),
      checksumNode(record),
      actionGroup(actions),
      ...linkNodes(record, slugs),
    ]);
  }

  /* No entry is flagged current, so nothing has been published as far as the
     site can verify: no version, no date, no download control, and no
     release-notes link. */
  function missingPanel() {
    return titledPanel("No public release yet", [
      Site.paragraph(
        "Recogniser has no published installer yet. Setup files and release notes are published on GitHub Releases when a release is available."
      ),
      noteNode(
        Site.link("Recogniser on GitHub Releases", GITHUB_RELEASES, {
          external: true,
        })
      ),
    ]);
  }

  function renderPanel() {
    const container = document.getElementById("release-panel");
    if (!container) {
      return;
    }
    Site.render(container, Site.loadingState("Loading release information\u2026"));

    Promise.all([loadReleases(), loadArticleSlugs()])
      .then((results) => {
        const selection = selectCurrent(results[0]);
        if (selection.ambiguous) {
          console.error(
            "More than one release is flagged current in the release records, so no release is shown."
          );
          Site.render(container, Site.errorState());
          return;
        }
        if (!selection.record) {
          Site.render(container, missingPanel());
          return;
        }
        applyPlatforms(selection.record);
        Site.render(container, publishedPanel(selection.record, results[1]));
      })
      .catch((error) => {
        console.error("The release information could not be loaded.", error);
        Site.render(container, Site.errorState());
      });
  }

  /* The homepage shows the current published version under its Download
     action, and shows nothing at all while no release is recorded. The
     homepage calls this, so the release selection stays in one place. */
  function renderVersion() {
    const element = document.getElementById("download-version");
    if (!element) {
      return;
    }
    element.textContent = "";
    element.hidden = true;

    loadReleases(HOME_DATA_PATH)
      .then((releases) => {
        const selection = selectCurrent(releases);
        if (selection.ambiguous || !selection.record) {
          return;
        }
        element.textContent = "Latest release " + versionOf(selection.record);
        element.hidden = false;
      })
      .catch((error) => {
        console.warn(
          "The release version could not be read for the homepage download action.",
          error
        );
      });
  }

  /* Only the Download page carries the release panel, so one init covers it.
     The homepage's version line is rendered by its own script. */
  function init() {
    renderPanel();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return {
    DATA_PATH: DATA_PATH,
    loadReleases: loadReleases,
    selectCurrent: selectCurrent,
    platformLines: platformLines,
    renderVersion: renderVersion,
  };
})();

