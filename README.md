# a11yMTL.org

a11yMTL site built with the [Eleventy](https://github.com/11ty/eleventy) static site generator.

## Getting Started

### 1. Clone this Repository

```
git clone https://github.com/a11yMTL/a11yMTL.github.io.git
```

### 2. Navigate to the directory

```
cd a11ymtl
```

### 3. Install dependencies

```
npm install
```

### 4. Run Eleventy

```
npx eleventy
```

Or build and host locally for local development

```
npx eleventy --serve
```

Or build automatically when a template changes:

```
npx eleventy --watch
```

Or in debug mode:

```
DEBUG=* npx eleventy
```

Based on the [11ty / eleventy-base-blog](https://github.com/11ty/eleventy-base-blog) template.

## Bilingual site

The public site is available in French and English:

- `/fr/` — French homepage
- `/en/` — English homepage
- `/fr/evenements/` and `/en/events/` — localized event indexes
- `/admin/` — Decap CMS editor

Events use one source file with French and English fields. New conference content should be entered in both languages, with a date, status, location, registration URL, and accessible venue details.

## Decap CMS authentication

The Decap editor is included in the build and its content model is in `_src/admin/config.yml`. The GitHub backend requires an authentication service before editors can sign in. Use Netlify authentication, Decap Turbo, or a separately hosted GitHub OAuth service; do not put a client secret in this repository. The admin page is intentionally public to load the editor shell, but content access remains unavailable until that provider is configured.

## Plansmash deployment

The site is served by the `a11ymtl` Nginx container from the generated `_site` directory and is routed at `https://a11ymtl.plansmash.com`. Build locally with `npm run build`; the bind-mounted output is then served by the existing container.

Please see our [DEVELOPMENT.md](.github/DEVELOPMENT.md) page for more detailed instructions.

### Implementation Notes

* `about/index.md` shows how to add a content page.
* `events/` has the blog events but really they can live in any directory. They need only the `event` tag to be added to this collection.
* Add the `nav` tag to add a template to the top level site navigation. For example, this is in use on `index.njk` and `about/index.md`.
* Content can be any template format (blog events needn’t be markdown, for example). Configure your supported templates in `.eleventy.js` -> `templateFormats`.
	* Because `css` and `png` are listed in `templateFormats` but are not supported template types, any files with these extensions will be copied without modification to the output (while keeping the same directory structure).
* The blog event feed template is in `feed/feed.njk`. This is also a good example of using a global data files in that it uses `_data/metadata.json`.
* This example uses three layouts:
  * `_includes/layouts/base.njk`: the top level HTML structure
  * `_includes/layouts/home.njk`: the home page template (wrapped into `base.njk`)
  * `_includes/layouts/event.njk`: the blog event template (wrapped into `base.njk`)
* `_includes/eventlist.njk` is a Nunjucks include and is a reusable component used to display a list of all the events. `index.njk` has an example of how to use it.
