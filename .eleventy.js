const { DateTime } = require("luxon");
const fs = require("fs");
const pluginRss = require("@11ty/eleventy-plugin-rss");
const pluginSyntaxHighlight = require("@11ty/eleventy-plugin-syntaxhighlight");
const pluginNavigation = require("@11ty/eleventy-navigation");
const markdownIt = require("markdown-it");
const markdownItAnchor = require("markdown-it-anchor");

module.exports = function(eleventyConfig) {
  // Copy the `img` and `css` folders to the output
  eleventyConfig.addPassthroughCopy({ "./_src/_img" : "img" });///
  eleventyConfig.addPassthroughCopy({ "./_src/CNAME" : "CNAME" });
  eleventyConfig.addPassthroughCopy({ "./_src/admin/config.yml" : "admin/config.yml" });

  // Add plugins
  eleventyConfig.addPlugin(pluginRss);
  eleventyConfig.addPlugin(pluginSyntaxHighlight);
  eleventyConfig.addPlugin(pluginNavigation);

  eleventyConfig.addFilter("readableDateEn", dateObj => {
    return DateTime.fromJSDate(dateObj, {zone: 'utc'}).toFormat("LLLL dd yyyy");
  });

  eleventyConfig.addFilter("readableDateFr", dateObj => {
    return DateTime.fromJSDate(dateObj, {zone: 'utc'}).setLocale("fr").toFormat("dd LLLL yyyy");
  });

  // https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#valid-date-string
  eleventyConfig.addFilter('htmlDateString', (dateObj) => {
    return DateTime.fromJSDate(dateObj, {zone: 'utc'}).toFormat('yyyy-LL-dd');
  });

  // Get the first `n` elements of a collection.
  eleventyConfig.addFilter("head", (array, n) => {
    if(!Array.isArray(array) || array.length === 0) {
      return [];
    }
    if( n < 0 ) {
      return array.slice(n);
    }

    return array.slice(0, n);
  });

  // Return the smallest number argument
  eleventyConfig.addFilter("min", (...numbers) => {
    return Math.min.apply(null, numbers);
  });

  function filterTagList(tags) {
    return (tags || []).filter(tag => ["all", "nav", "event", "events", "upcomingEvents", "pastEvents"].indexOf(tag) === -1);
  }

  eleventyConfig.addFilter("filterTagList", filterTagList)

  eleventyConfig.addFilter("eventTitle", (event, locale) => {
    const localized = locale === "en" ? event.data.titleEn : event.data.titleFr;
    return localized || event.data.title || "";
  });

  eleventyConfig.addFilter("eventSummary", (event, locale) => {
    const localized = locale === "en" ? event.data.summaryEn : event.data.summaryFr;
    return localized || event.data.summary || event.data.description || "";
  });

  eleventyConfig.addFilter("eventDescription", (event, locale) => {
    const localized = locale === "en" ? event.data.descriptionEn : event.data.descriptionFr;
    return localized || event.data.description || "";
  });

  eleventyConfig.addFilter("localeDate", (dateObj, locale) => {
    return DateTime.fromJSDate(dateObj, { zone: "utc" })
      .setLocale(locale === "en" ? "en" : "fr")
      .toFormat("d MMMM yyyy");
  });

  eleventyConfig.addFilter("eventTime", value => {
    if (typeof value === "number") {
      const hours = Math.floor(value / 60).toString().padStart(2, "0");
      const minutes = (value % 60).toString().padStart(2, "0");
      return `${hours}:${minutes}`;
    }
    return value || "";
  });

  // Create an array of all tags
  eleventyConfig.addCollection("tagList", function(collection) {
    let tagSet = new Set();
    collection.getAll().forEach(item => {
      (item.data.tags || []).forEach(tag => tagSet.add(tag));
    });

    return filterTagList([...tagSet]);
  });

  eleventyConfig.addCollection("upcomingEvents", function(collection) {
    return collection.getFilteredByTag("events")
      .filter(item => item.date >= new Date())
      .sort((a, b) => a.date - b.date);
  });

  eleventyConfig.addCollection("pastEvents", function(collection) {
    return collection.getFilteredByTag("events")
      .filter(item => item.date < new Date())
      .sort((a, b) => b.date - a.date);
  });

  // Customize Markdown library and settings:
  let markdownLibrary = markdownIt({
    html: true,
    breaks: true,
    linkify: true
  }).use(markdownItAnchor, {
    permalink: markdownItAnchor.permalink.ariaHidden({
      placement: "after",
      class: "direct-link",
      symbol: "#",
      level: [1,2,3,4],
    }),
    slugify: eleventyConfig.getFilter("slug")
  });
  eleventyConfig.setLibrary("md", markdownLibrary);

  // Override Browsersync defaults (used only with --serve)
  eleventyConfig.setBrowserSyncConfig({
    callbacks: {
      ready: function(err, browserSync) {
        const content_404 = fs.readFileSync('_site/404.html');

        browserSync.addMiddleware("*", (req, res) => {
          // Provides the 404 content without redirect.
          res.writeHead(404, {"Content-Type": "text/html; charset=UTF-8"});
          res.write(content_404);
          res.end();
        });
      },
    },
    ui: false,
    ghostMode: false
  });

  return {
    // Control which files Eleventy will process
    // e.g.: *.md, *.njk, *.html, *.liquid
    templateFormats: [
      "md",
      "njk",
      "html",
      "liquid"
    ],

    // Pre-process *.md files with: (default: `liquid`)
    markdownTemplateEngine: "njk",

    // Pre-process *.html files with: (default: `liquid`)
    htmlTemplateEngine: "njk",

    // -----------------------------------------------------------------
    // If your site deploys to a subdirectory, change `pathPrefix`.
    // Don’t worry about leading and trailing slashes, we normalize these.

    // If you don’t have a subdirectory, use "" or "/" (they do the same thing)
    // This is only used for link URLs (it does not affect your file structure)
    // Best paired with the `url` filter: https://www.11ty.dev/docs/filters/url/

    // You can also pass this in on the command line using `--pathprefix`

    // Optional (default is shown)
    pathPrefix: "/",
    // -----------------------------------------------------------------

    // These are all optional (defaults are shown):
    dir: {
      input: "./_src",
      includes: "_includes",
      data: "_data",
      output: "_site"
    }
  };
};
