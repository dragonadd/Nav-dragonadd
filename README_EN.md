# Discovery Navigation

Build a searchable directory for your tools, study resources or team links. Organize websites into three levels of categories and find them by name, URL or the pinyin initials of a Chinese name.

Deploy the site on a static host. Git stores the links and settings, and the admin interface lets you edit and save them from your browser.

[简体中文](README.md) · [Repository](https://github.com/dragonadd/Nav-dragonadd) · [Run locally](#local-development) · [Deployment](#deployment) · [Admin guide](#admin-guide) · [User guide](docs/usage_EN.md)

![Side homepage with a category sidebar and groups of website cards](docs/images/home-light.webp)

## Features

| Feature         | What you can do                                                                                                                                    |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Organize links  | Import browser bookmarks, sort or move websites, reference a link in another category and delete selected links in bulk                            |
| Find websites   | Get suggestions as you type, search within a category, share a category or search URL and configure external search engines                        |
| Browse in Side  | Switch between grid and list views. The browser remembers your choice. Search stays at the top as you scroll, and you can copy a URL from any card |
| Choose a theme  | Pick Light, Super, Sim, Side, Shortcut or App. Enable dark mode, choose a separate mobile theme and configure the PWA                              |
| Customize pages | Set banners, category icons, quotes, poetry and custom text. Supported themes also offer calendars, countdowns, images, news and other widgets     |
| Manage the site | Filter and edit websites, adjust settings, download JSON backups and restore data on desktop or mobile                                             |

## Search and navigation

If your directory contains 飞书文档, type `fswd` to find it by its pinyin initials. The default search ranks name matches first and also checks descriptions and URLs. Select **Current** to limit results to the open category. Sharing the page URL preserves that scope.

| Shortcut                             | Action                                                                |
| ------------------------------------ | --------------------------------------------------------------------- |
| `/` or `Ctrl + K` (`⌘ + K` on macOS) | Focus the search box and select its contents                          |
| `↑` / `↓`                            | Select the previous or next suggestion                                |
| `Enter`                              | Open the selected website, or show all results if nothing is selected |
| `Esc`                                | Dismiss suggestions                                                   |

Click the empty search box to view or clear up to five site searches submitted in the current tab. See [Search and navigation](docs/usage_EN.md#search-and-navigation) for details.

## Screenshots

The screenshots use sample data. Click an image to open it at full size.

| Search results in list view                                                                               | Filtering websites by keyword                                                         |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [![Results for 开发 with the category of each website](docs/images/search.webp)](docs/images/search.webp) | [![Filtering the admin list for Git](docs/images/admin.webp)](docs/images/admin.webp) |

<details>
<summary>View mobile layouts and website management</summary>

| Grid                                                                          | List                                                                                       | Website management                                                                                          |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| [![Two-column mobile grid](docs/images/mobile.webp)](docs/images/mobile.webp) | [![Single-column mobile list](docs/images/mobile-list.webp)](docs/images/mobile-list.webp) | [![Filter, edit and move websites on mobile](docs/images/admin-mobile.webp)](docs/images/admin-mobile.webp) |

</details>

<details>
<summary>View dark mode and site settings</summary>

| Side in dark mode                                                                       | Settings for display and interaction                                                                                 |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| [![Side homepage in dark mode](docs/images/home-dark.webp)](docs/images/home-dark.webp) | [![Separate controls for homepage search and website details](docs/images/settings.webp)](docs/images/settings.webp) |

</details>

## Local development

Use Node.js **22.12+ or 24+** and pnpm **11**.

```bash
git clone https://github.com/dragonadd/Nav-dragonadd.git
cd Nav-dragonadd
pnpm install --frozen-lockfile
pnpm run start:reload
```

Open [http://localhost:7002/](http://localhost:7002/) or the [Side theme](http://localhost:7002/side) without signing in. To edit the site, open the [admin interface](http://localhost:7002/system).

> **Before saving**, check the repository and branch under **Web info** in the admin interface. Even a local preview commits changes to the remote repository. To manage your fork, clone your own repository. Restart the preview after changing the configuration.

## Deployment

### 1. Configure your repository

When deploying from your GitHub fork, keep the defaults in [nav.config.yaml](nav.config.yaml). The build detects the owner, repository name and deployment branch. Leave `address` empty for static hosting.

```yaml
gitRepoUrl: auto
branch: auto
imageRepoUrl: auto
address: ''
hashMode: false
```

- **Admin saves** go to the deployment branch. Local builds use this project's Git `origin` and current branch. After a rename, check that the deployment source and local `origin` point to the new URL, then rebuild.
- **Image uploads** use the `images` branch in the same repository. If your fork only includes the default branch, create `images` before uploading or configure a separate image repository.
- **Manual configuration** is available for source ZIPs and builds without repository metadata. Set `gitRepoUrl` and `branch` explicitly. GitLab also requires a `projectId`. See [Repository and image configuration](docs/usage_EN.md#repository-and-image-configuration).

### 2. Choose a host

Use the same Node.js and pnpm versions as for local development. Install with `pnpm install --frozen-lockfile`, build with `pnpm run build` and publish **`dist/browser`**.

| Host                                             | Setup                                                                                                                                                                   |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Cloudflare Pages](https://dash.cloudflare.com/) | Connect the repository, select the production branch, choose no framework preset and enter the build command and output directory. Set `NODE_VERSION=22.12.0` if needed |
| [Vercel](https://vercel.com/new)                 | Import the repository, use its root directory, enter the build command and output directory and choose the production branch                                            |
| [Netlify](https://app.netlify.com/)              | Import from Git, choose the deployment branch and use the included [netlify.toml](netlify.toml)                                                                         |

Configure preview branches and custom domains in your host's project settings.

### GitHub Pages

The included [GitHub Actions workflow](.github/workflows/deploy-gh-pages.yml) enables hash routing automatically.

1. Keep `gitRepoUrl: auto` and `branch: auto` and leave `address` empty. The workflow verifies the repository and publishing branch.
2. Under **Settings → Pages → Source**, choose **GitHub Actions**.
3. Enable workflows under **Actions**. Select **Deploy to GitHub Pages → Run workflow** and choose the publishing branch.
4. Open `https://USER.github.io/REPOSITORY/` once deployment finishes. Append `#/system` to enter the admin interface.

Source and content commits to the default branch trigger automatic deployment. To publish from another branch, set `NAV_PAGES_BRANCH` to its full name under **Settings → Secrets and variables → Actions → Variables**. The branch selected for a manual run applies only to that run.

### Manual builds

Run `pnpm run build` and upload the contents of `dist/browser` to your static host. For a manual GitHub Pages build, set `hashMode: true` in the YAML file and run `pnpm run build-gh-pages`.

When publishing manually, pull the admin commits from the configured branch, rebuild and upload the files after saving changes.

## Admin guide

Open `/system` or `/#/system` with hash routing. Keep the subdirectory prefix if your site uses one.

1. **Sign in** with a token that can write to the target repository. Create one on [GitHub](https://github.com/settings/personal-access-tokens/new), [Gitee](https://gitee.com/profile/personal_access_tokens) or [GitLab](https://gitlab.com/-/user_settings/personal_access_tokens). GitHub requires read and write access to repository contents.
2. **Organize links** under **Website**. Search names, URLs or descriptions and filter by category or availability. Select a third-level category to add a website. You can also edit Side cards after signing in. Edits stay in your browser until you click **Save**. Refresh the site after the deployment finishes.
3. **Customize the site** under **Settings**. Choose themes, banners, daily text and widgets. Under **Display and interaction**, control homepage search and [automatic website information](docs/usage_EN.md#automatic-website-information) independently. When adding a site, the lookup fills in only the name, icon and description fields you left blank. **Save** submits changes from all tabs.
4. **Back up your data** under **Website → Backup**. On mobile, expand **Backup & restore** first. Importing JSON replaces the corresponding data, so [download a backup](docs/usage_EN.md#backups-and-imports) before importing.

[Category icons](docs/usage_EN.md#category-icons) accept image URLs and Font Awesome classes such as `fas fa-film` and `fab fa-github`.

For password login, set a password of at least eight characters containing letters and numbers under **Login password management**. It takes effect after deployment. Use HTTPS or localhost, a unique strong password and a dedicated token. To revoke access, revoke or rotate the token on your Git platform. See [authentication details](docs/authentication.md) for more information.

## Troubleshooting

| Symptom                               | What to check                                                                                                 |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Refreshing the admin page returns 404 | Configure a fallback to `index.html` for history routing. Use hash routing on GitHub Pages                    |
| Saved changes are missing             | Verify the repository and branch that received the commit and check whether the host deployed it successfully |
| Image uploads fail                    | Check the image repository, branch and token write permissions                                                |
| Daily text fails to load              | Check that the API allows cross-origin requests. Use HTTPS endpoints on HTTPS sites or configure custom text  |

## Development and maintenance

The project uses Angular 21, TypeScript 5.9, ng-zorro-antd and Tailwind CSS. Theme and admin pages in `src/view/` load on demand. Shared components live in `src/components/` and services in `src/services/`.

Back up `data/` and `nav.config.yaml` together. Run `pnpm run init` to generate a compact site directory, a pinyin index and icon thumbnails in `src/generated/data/`. The editor and backups retain the original icons. Edit the source files or use the admin interface, since initialization overwrites generated files.

```bash
pnpm test
pnpm run lint
pnpm run build
pnpm run test:auth-ui
pnpm run test:themes
```

Set `NAV_SKIP_SPIDER=1` to skip batch fetching during local builds. Browser tests use the built site. Set `NAV_TEST_BROWSER` to the Chrome or Edge executable path if needed. See [Verification and upgrades](docs/usage_EN.md#verification-and-upgrades) for details.

## Credits and license

Based on [nav](https://github.com/xjh22222228/nav), by xiejiahe. Admin login and daily text reference [NavBlog](https://github.com/dragonadd/Navblog). The Side layout takes inspiration from [ddgksf2013.top](https://ddgksf2013.top/).

For commercial sites, themes, projects, and applications, keep your source code private/proprietary by purchasing a [Commercial License](https://official.nav3.cn/pricing).

Licensed under the GNU General Public License 3.0 for compatible open source projects and non-commercial use. See [LICENSE](LICENSE).

Copyright 2024-present xiejiahe
