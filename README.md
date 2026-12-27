# hugo-theme-thrl

A small, fast Hugo theme for [The Ham Radio Lab](https://thehamradiolab.com), built on Hugo's own features with no CSS or JavaScript framework.

- Light and dark modes: follows the system setting, with a toggle that remembers the reader's choice
- One stylesheet with CSS variables, and one small script (plus one more on the search page), all minified and fingerprinted with Hugo Pipes. Site stylesheets listed in `customCSS` are fingerprinted too when they live in the site's `assets/`, so browsers never keep a stale copy.
- Images from page bundles resized to WebP with `srcset`, `width`/`height` and lazy loading, for figures, Markdown images, header banners and share cards
- Open Graph, Twitter card and JSON-LD (`BlogPosting`, `WebSite`) metadata with full canonical URLs
- Table of contents beside posts on wide screens, above them on phones
- Callouts with Markdown alerts (`> [!WARNING]`)
- Inline SVG icons (Font Awesome Free 6, CC BY 4.0) instead of an icon font

Requires Hugo 0.146.0 or later (the standard edition is enough).

## Install

Add the theme as a git submodule and set it in the site's config:

```sh
git submodule add https://github.com/LateNightLaboratoryLLC/hugo-theme-thrl.git themes/hugo-theme-thrl
```

```toml
theme = "hugo-theme-thrl"
```

## Configuration

```toml
[menus]
  [[menus.main]]
    name = "About"
    pageRef = "/about"
    weight = 10
  [[menus.footer]]   # optional: small links above the copyright line
    name = "Disclaimer"
    pageRef = "/disclaimer"
    weight = 10

[markup.tableOfContents]
  startLevel = 2
  endLevel = 3

[params]
  description = "Shown in search results when a page has no description"
  slogan = "Shown under the site title on the home page"
  banner = "img/banner.jpg"          # home page and default header image (wide, about 6:1; in assets/ it is
                                     # kept up to 3200 px wide; set --hero-banner-overlay in CSS to change its tint)
  shareImage = "img/social-card.png" # share image for pages without their own
  image404 = "img/404.jpg"
  favicon = "favicon.ico"
  faviconSVG = "favicon.svg"         # optional: sharp icon for browsers that take SVG
  appleTouchIcon = "apple-touch-icon.png"   # optional: 180×180 home-screen icon
  themeColor = "#0e162a"             # optional: browser toolbar color on phones
  searchPage = "/search/"            # adds a search button to the header
  mainSections = ["post"]            # sections listed on the home page
  noindexTaxonomies = ["tags"]       # these list pages get noindex and stay out of the sitemap
  sitemapExcludeSections = ["search"]
  featuredTagMinPosts = 3            # tags on at least this many posts appear in the sidebar
  copyrightHolder = "Example LLC"
  publisher = "Example LLC"          # optional: publisher in the JSON-LD metadata, else the site title
  customCSS = ["css/extra.css"]      # extra stylesheets: assets/ (fingerprinted) or static/

  [params.author]
    name = "Default author for posts"
    avatar = "img/me.jpg"
    bio = "One or two sentences for the sidebar."

  [params.social]                    # icons in the sidebar and footer, in this order
    email = "me@example.com"
    twitter = "https://x.com/example"
    bluesky = "https://bsky.app/profile/example.bsky.social"
    mastodon = "https://mastodon.social/@example"
    threads = "https://www.threads.com/@example"
    instagram = "https://www.instagram.com/example/"
    github = "https://github.com/example"
    rss = true

  [params.adsense]
    client = "ca-pub-0000000000000000"

  [params.algolia]                   # search page; searchKey is the public search-only key
    appId = "APPID"
    indexName = "my_index"
    searchKey = "search-only-key"
```

Google Analytics uses Hugo's `[services.googleAnalytics] id`. Analytics and AdSense load only in production builds.

## Content

Front matter the theme reads:

| Field | Use |
| --- | --- |
| `title`, `subtitle` | Heading and the line under it |
| `description` | Meta description and post summary |
| `image` | Header image: a file in the page's folder, a path in `assets/`, or a file in `static/` |
| `thumbnail` | Share image, if different from `image` |
| `author` | Post author, else `params.author.name` |
| `tags`, `categories` | Shown on posts; categories and featured tags in the sidebar |
| `showtoc` | `false` hides the table of contents |
| `robotsdisallow` | `true` adds `noindex, nofollow` and leaves the page out of the sitemap |

Posts are the pages in `mainSections`; they use `layouts/post/single.html` when the section is named `post`.

### Special pages

| Page | How |
| --- | --- |
| Archive | A page with `layout: archive`: every post grouped by year |
| Landing page | A section's `_index.md` with `layout: landing`: its own text and table of contents, without the list of its pages |
| Search | The `search` section (e.g. `content/search/_index.md`), with `[params.algolia]` set. Queries Algolia's REST API from a small script, no client library; the query is kept in `?q=`. Records need `url`, `title`, `subtitle`, `description`, `content` and `date` (Unix seconds) |

### Images

Put images in the page's folder and refer to them by file name:

```md
{{< figure src="photo.jpg" caption="My caption" >}}

{{< gallery >}}
{{< figure src="a.jpg" caption="One" >}}
{{< figure src="b.jpg" caption="Two" >}}
{{< /gallery >}}

![Alt text](photo.jpg "Optional caption")
```

A missing image fails the build with `--panicOnWarning`. A PNG stays a PNG so screenshot text stays sharp.

### Callouts

```md
> [!WARNING]
> Unplug the radio first.
```

Types: note, info, tip, warning, important, caution. A title can follow the type: `> [!TIP] Before you start`. The `{{< notice warning >}}...{{< /notice >}}` shortcode also works.

## Hooks for sites

Add these files to the site's `layouts/_partials/` (or `layouts/partials/`) to extend the theme without copying its templates:

- `head-end.html`: tags at the end of `<head>`
- `post-end.html`: after a post's body, e.g. comments or a tip jar
- `sidebar-widgets.html`: sections in the sidebar, after the author. Use `<section>` with an `<h2 class="sidebar-heading">`; the sidebar is cached (`partialCached`), so the content must be the same on every page

## License

MIT. Icons: [Font Awesome Free](https://fontawesome.com/license/free), CC BY 4.0.
