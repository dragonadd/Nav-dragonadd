# User guide

[Back to the project](../README_EN.md) · [简体中文](usage.md)

## Login and saving

Use `/system`, or `/#/system` with Hash routing. Sign in with a Token that can write to the repository, then set a password under Login password management. An image repository on another Git platform requires its own Token.

Editing first updates content in the current browser. **Save** in Website management commits the data to the branch resolved during the build. Once your Git-connected host deploys that commit, refresh to see the published content.

Setting, changing or removing a password also requires deployment. Use a strong password and a dedicated Token. If you forget the password, sign in with a valid Token and set a new one. See [authentication details](authentication.md) for security boundaries.

## Categories, websites and tags

- First-level categories group resources, second-level categories organize page navigation and third-level categories contain websites.
- Website management opens with all websites. Search names, URLs or descriptions and filter by category or availability.
- Select a third-level category to add websites. Clear the search and unavailable filter to reorder links in that category.
- Editing, moving, references and bulk deletion use the same navigation data. Bulk actions include only checked rows currently visible in the list.
- Tag settings manage names, colors, order and optional links. Select tags in the website editor.
- Side cards show an Edit button after sign-in. Configure visitor permissions under **System settings → Advanced settings**.

Category links such as `/side?id=3` can be bookmarked and shared. Repeated clicks keep the same URL. IDs depend on your own navigation data.

The homepage redirects to the default theme's address, such as `/side`, while preserving category and search parameters.

Login-only visibility is a display setting; published static data may still be read directly.

## Search and navigation

Press / or Ctrl + K to focus search. Select a suggestion with the arrow keys and press Enter to open it. Without a selection, Enter runs the search. Escape dismisses suggestions. Search prioritizes names and supports pinyin initials for Chinese names indexed at build time. Current limits the search to the current category and keeps it in shared URLs. Category matches all category levels.

The tab retains up to five submitted internal search terms. Click the empty search box to view or clear them. Opening a website does not add a search term. In Side, switch between grid and list beside the group title. Theme and dark mode controls are at the bottom of the sidebar or in the mobile menu.

## Automatic website information

When adding a website, entering a valid URL and leaving the input requests its name, icon URL and description. Only empty fields are filled. Enable or disable this under **System settings → Display and interaction → Auto-fill website details from a URL**. Use **Show homepage search** independently for all themes.

Configure the endpoint, GET / POST method and field paths under **System settings → Display and interaction → Automatic website information**. Enter a test website URL, use **Test current configuration**, then save.

For `{"data":{"name":"Example","icon":"/favicon.ico","summary":"Description"}}`, use `data.name`, `data.icon` and `data.summary`. Dot paths support array indexes, such as `items.0.title`; blank paths skip fields. Returned values must be strings. Relative icon URLs resolve against the target website.

GET adds a `url` query parameter by default. Use `{url}` to choose its position, for example `https://example.com/info?target={url}`. POST sends `{"url":"website URL"}`. Custom requests include the website URL without Git Tokens, passwords or Cookies. The API must allow CORS; use HTTPS APIs on HTTPS sites. Testing only reads information.

Leave the endpoint blank to use the default: `POST https://api.nav3.cn/api/icon` for static hosting or `POST {address}/api/web/info` in API server mode. **Advanced settings → Spider rule** controls batch updates during builds; it is separate from automatic filling when adding a website.

## Category icons

Configure icons under **Website management → First / second / third-level categories → Edit**.

Use image URLs or Font Awesome Free 6 classes:

```text
https://example.com/icon.png
fas fa-film
fab fa-github
fa-solid fa-book
```

The editor previews the icon. Side and Super use each second-level category's own icon configuration. Font Awesome assets are included in the build.

## Themes and site settings

System settings has five tabs:

| Tab                     | Contents                                                                 |
| ----------------------- | ------------------------------------------------------------------------ |
| Site information        | Logo, title, description, keywords, language, email and image CDN        |
| Display and interaction | Search, shortcuts, loading content, widgets and mobile PWA               |
| Theme settings          | Default and mobile themes, banners, cards and footers                    |
| Daily text              | Sources, update frequency, custom text, title, attribution and layout   |
| Advanced settings       | Visitor permissions, shortcuts, save requests, HTML and crawler settings |

**Save** submits changes from every tab. The site description is used for SEO; an empty theme page title uses the global title. Use trusted content for custom HTML.

Side provides banner search, category navigation and grid cards. Configure its banner, page title and footer under **Theme settings → Side**. The sidebar brand uses the global site title. Other themes have their own tabs. The mobile theme can be selected independently or follow the current page.

## Widgets and parameters

Open **System settings → Display and interaction → Widgets and parameters**. Select visible widgets, expand their explanations and use **Edit parameters**. Submit the editor, then use Save at the bottom to publish widget parameters and site settings. Wait for deployment before refreshing. Visibility changes do not delete widget data.

| Widget    | Content and calculation                                                                                          | Editable parameters                                                                                      |
| --------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Calendar  | Visitor's local date, weekday and day of year                                                                    | Header and background colors                                                                             |
| Off work  | Compares daily local start and finish times; counts down during work hours and displays the rest title otherwise | Both times and titles; defaults to 09:00–18:00. Weekends, holidays and overnight shifts are not detected |
| Image     | Your image URL with a caption and optional click destination                                                     | Image URL or upload, caption, destination; blank destinations disable navigation                         |
| Countdown | Whole days until a target date; past dates show zero                                                             | Date, label, image and colors; labels do not update dates automatically                                  |
| Runtime   | Days since the site start time, switching to whole years after one year                                          | Site start time above and the title in its editor                                                        |
| HTML      | Custom content                                                                                                   | Trusted HTML, width and background color                                                                 |
| Holidays  | Up to four holidays that have not ended                                                                          | Names, start dates and durations; add manually or fetch from the API                                     |
| News      | Trending news from selected platforms, cached for one hour                                                       | Sources, item count and background color; requires network access                                        |
| Carousel  | Rotates through your image list                                                                                  | Images, click destinations, width and fit: `contain`, `cover` or `fill`                                  |

The scale slider adjusts all widgets. Light, Super, Sim and Side show this widget group; App and Shortcut use their own layouts. Replace the sample countdown date with your own target date.

## Daily quotes and text

Configure daily text under **System settings → Daily text**. All six themes share these settings and display text over a transparent background. Light, Super, Sim and App place it below the website content and above the footer. Side displays it inside the banner; Shortcut places it in the scrollable content area.

**Update frequency** applies to all API sources. Date and time variables in custom text continue to update in both modes.

- **Once a day** (default) keeps the same text in the browser until the visitor’s local date changes.
- **On every page load** requests fresh text when the visitor opens or reloads the page. Returning to an open tab keeps the current text. A source may return the same quote again.

Choose Left, Center, Right or Justify for text alignment. Center is the default. Only the text alignment changes; the daily text area stays in the same position in each theme.

| Source       | Content          |
| ------------ | ---------------- |
| `hitokoto`   | Quotes           |
| `jinrishici` | Poetry           |
| `xygeng`     | Random sentences |
| `60s`        | Daily news       |
| `history`    | On this day      |

Use up to five sources, one per line, with a display limit of 100–4000 characters per source. Custom APIs support JSON, arrays and plain text. You can provide a label and a field path:

```text
hitokoto
My quote | https://example.com/quote | data.content
```

Append `| nofrom` to hide attribution or `| withfrom` to show it. APIs must allow browser cross-origin requests. Use HTTPS APIs on HTTPS sites.

Leave sources empty to use only custom text. Templates support newlines and `{date}`, `{time}`, `{weekday}`, `{month}` and `{day}`, for example:

```text
Today is {date}.
Make time to explore something new.
```

Dates and times use the visitor's local clock. Hiding the title keeps the text. Disabling the card stops requests. One failed source does not block the others. Retry requests only the failed sources.

## Backups and imports

Download a JSON backup in Website management. It includes navigation, settings, tags, search and widget data. Importing a backup replaces the corresponding data, so save your own backup first.

Bookmark import accepts browser bookmark HTML files. Discarding local edits restores the currently published data.

## Repository and image configuration

Use [nav.config.yaml](../nav.config.yaml).

| Field          | Purpose                                                                  |
| -------------- | ------------------------------------------------------------------------ |
| `gitRepoUrl`   | `auto` detects the source repository. A full URL sets a fixed target.    |
| `branch`       | `auto` follows the deployment branch. A branch name sets a fixed target. |
| `imageRepoUrl` | `auto` uses the `images` branch in the same repository.                  |
| `hashMode`     | Enables Hash routing                                                     |
| `address`      | API server URL; leave empty for static hosting                           |
| `email`        | Submission notification email, requiring the corresponding service       |

**Automatic detection** runs at build time. GitHub Actions uses the repository running the workflow. Other builds can use repository metadata from the host or the Git `origin` at the project root. Build from your own fork and check the repository and branch under **Web info** in the admin interface. After a rename, make sure the local `origin` points to the new URL.

**Manual configuration** accepts a full `gitRepoUrl` such as `https://github.com/USER/REPO` or `https://gitee.com/USER/REPO`. GitLab needs a project ID, for example `https://gitlab.com/USER/REPO?projectId=123`. With `gitRepoUrl: auto`, the build variable `NAV_REPO_URL` takes precedence over detection. If the repository or branch is unknown, the build stops and tells you which setting to supply.

**Image uploads** use the existing `images` branch by default. If your fork lacks that branch, create it before uploading. For separate storage, set `imageRepoUrl` to a URL such as `https://github.com/USER/IMAGES?branch=main` or `https://gitlab.com/USER/IMAGES?projectId=456&branch=images`. Grant the main token write access on the same platform. Another platform requires its own token.

Password sign-in is tied to the repository, branch and image settings. After changing any of these, sign in with a valid token and set the password again.

API server mode requires a compatible server supplied separately. Configure its `password`, `port`, `mailConfig` and related fields for that service. Manage static login passwords in the admin; do not place Tokens or passwords in ordinary settings or YAML.

## Verification and upgrades

Initialization reads `data/` and writes the build copy, pinyin index and icon thumbnails to `src/generated/data/`. Set `NAV_SKIP_SPIDER=1` to skip batch fetching during local previews. Normal builds follow the configured rules.

`pnpm test` covers daily text, icons, settings migration, deployment branches and admin credentials. After a production build, run `pnpm run test:auth-ui`, `pnpm run test:themes` and `pnpm run test:auth-bundle` to check published credential assets.

Set `NAV_TEST_HASH_MODE=1` for Hash login checks; in PowerShell, use `$env:NAV_TEST_HASH_MODE = '1'`. Browser checks use test credentials and in-memory APIs.

Back up `data/` and YAML before upgrading, and review source and configuration differences. After switching deployment branches, sign in with a Token and configure a password on the new branch.
