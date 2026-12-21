# 发现导航

发现导航是一个可以自己部署的网址导航站。用三级分类整理链接，按名称、拼音首字母或网址搜索，适合搭建个人工具箱、学习资源库或团队导航页。

把站点发布到静态托管平台，就能在浏览器里管理网站和设置。后台保存时会把内容提交到 Git 仓库。

[English](README_EN.md) · [项目仓库](https://github.com/dragonadd/Nav-dragonadd) · [本地运行](#本地运行) · [部署](#部署) · [后台管理](#后台管理) · [使用说明](docs/usage.md)

![Side 主题首页，左侧按分类导航，右侧按分组展示网站卡片](docs/images/home-light.webp)

## 功能

| 功能     | 使用方式                                                                                    |
| -------- | ------------------------------------------------------------------------------------------- |
| 整理网站 | 导入浏览器书签，按三级分类整理网站，支持排序、移动、引用和批量删除                          |
| 查找链接 | 输入时查看站内建议，按分类限定搜索范围，复制地址分享分类或搜索结果，也可配置外部搜索引擎    |
| 浏览目录 | Side 主题支持网格和列表，浏览器会记住选择。向下滚动时搜索框固定在顶部，卡片上可以复制网址   |
| 选择外观 | Light、Super、Sim、Side、Shortcut、App 六种主题，支持深色模式，手机可单独选择主题并配置 PWA |
| 定制页面 | 设置横幅、分类图标、每日一言、诗词和自定义文字，按主题搭配日历、倒计时、图片、新闻等小组件  |
| 在线维护 | 在电脑或手机上筛选、编辑网站，配置站点外观，下载或恢复 JSON 备份                            |

## 搜索与浏览

如果目录里收录了「飞书文档」，输入拼音首字母 `fswd` 就能找到它。「综合」搜索优先展示名称匹配的网站，也会查找描述和网址。选择「当前」可以只搜正在浏览的分类，分享页面地址时会保留这个范围。

| 快捷键                                | 操作                                         |
| ------------------------------------- | -------------------------------------------- |
| `/` 或 `Ctrl + K`（macOS 用 `⌘ + K`） | 聚焦搜索框并选中已有文字                     |
| `↑` / `↓`                             | 选择上一条或下一条建议                       |
| `Enter`                               | 打开选中的网站，未选中建议时显示全部搜索结果 |
| `Esc`                                 | 收起建议                                     |

当前标签页最多保留 5 个手动提交的站内搜索词，点击空搜索框即可查看或清空。详见[搜索与浏览说明](docs/usage.md#搜索与浏览)。

## 界面预览

截图使用示例数据，点击图片可查看大图。

| 站内搜索 · 列表视图                                                                       | 网站管理 · 按关键词筛选                                                                |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| [![搜索「开发」并查看各网站所属的分类](docs/images/search.webp)](docs/images/search.webp) | [![在网站管理中筛选与 Git 相关的网站](docs/images/admin.webp)](docs/images/admin.webp) |

<details>
<summary>查看手机上的网格、列表和网站管理</summary>

| 网格                                                                | 列表                                                                          | 网站管理                                                                                      |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [![手机双列网格](docs/images/mobile.webp)](docs/images/mobile.webp) | [![手机单列列表](docs/images/mobile-list.webp)](docs/images/mobile-list.webp) | [![手机端网站筛选、编辑与移动](docs/images/admin-mobile.webp)](docs/images/admin-mobile.webp) |

</details>

<details>
<summary>查看深色模式和系统设置</summary>

| Side 深色模式                                                                  | 系统设置 · 外观与交互                                                                     |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| [![Side 主题深色模式](docs/images/home-dark.webp)](docs/images/home-dark.webp) | [![首页搜索和网站信息自动补全选项](docs/images/settings.webp)](docs/images/settings.webp) |

</details>

## 本地运行

准备 Node.js **22.12+ 或 24+** 和 pnpm **11**。

```bash
git clone https://github.com/dragonadd/Nav-dragonadd.git
cd Nav-dragonadd
pnpm install --frozen-lockfile
pnpm run start:reload
```

打开 [http://localhost:7002/](http://localhost:7002/) 即可预览，无需登录。也可以直接打开 [Side 主题](http://localhost:7002/side) 或[管理后台](http://localhost:7002/system)。

> **首次保存前**，请在后台「网站信息」核对仓库和分支。本地预览时，后台保存也会提交到远程仓库。要管理自己的 Fork，请克隆自己的仓库，修改配置后重启预览。

## 部署

### 1. 配置仓库

从自己的 GitHub Fork 部署时，保留 [nav.config.yaml](nav.config.yaml) 中的默认配置即可。构建时会识别仓库所有者、仓库名和部署分支。静态部署时将 `address` 留空。

```yaml
gitRepoUrl: auto
branch: auto
imageRepoUrl: auto
address: ''
hashMode: false
```

- **后台保存**跟随部署分支。本地构建读取当前项目的 Git `origin` 和当前分支。仓库改名后，请确认构建来源和本地 `origin` 已指向新地址，再重新构建。
- **图床**使用同一仓库的 `images` 分支。若 Fork 时只复制了默认分支，请在首次上传前创建 `images` 分支，或指定独立图床。
- **手动配置**适用于源码 ZIP 或缺少仓库信息的构建环境。请填写 `gitRepoUrl` 和实际 `branch`。GitLab 还需提供 `projectId`，详见[仓库与图床配置](docs/usage.md#仓库与图床配置)。

### 2. 选择托管平台

使用与本地相同的 Node.js 和 pnpm 版本。安装命令为 `pnpm install --frozen-lockfile`，构建命令为 `pnpm run build`，发布目录为 **`dist/browser`**。

| 平台                                             | 设置                                                                                                                   |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| [Cloudflare Pages](https://dash.cloudflare.com/) | 连接仓库并选择生产分支，框架预设选「无」，填写构建命令和发布目录。需要指定 Node.js 版本时可设置 `NODE_VERSION=22.12.0` |
| [Vercel](https://vercel.com/new)                 | 导入仓库，使用仓库根目录，填写构建命令和输出目录，选择生产分支                                                         |
| [Netlify](https://app.netlify.com/)              | 从 Git 导入仓库，选择部署分支，使用项目根目录的 [netlify.toml](netlify.toml)                                           |

预览分支和自定义域名可在托管平台的项目设置中配置。

### GitHub Pages

项目内置 [GitHub Actions 发布工作流](.github/workflows/deploy-gh-pages.yml)，自动启用 Hash 路由。

1. 保留 `gitRepoUrl: auto`、`branch: auto` 并将 `address` 留空。工作流会校验仓库和发布分支。
2. 在 **Settings → Pages → Source** 选择 **GitHub Actions**。
3. 在 **Actions** 启用工作流，选择 **Deploy to GitHub Pages → Run workflow**，指定发布分支。
4. 部署成功后打开 `https://用户名.github.io/仓库名/`，在地址末尾加上 `#/system` 即可进入后台。

默认分支上的代码或内容提交会触发自动部署。要从其他分支自动发布，在 **Settings → Secrets and variables → Actions → Variables** 中将 `NAV_PAGES_BRANCH` 设置为完整分支名。手动运行时选择的分支只对当次发布生效。

### 手动发布

运行 `pnpm run build`，将 `dist/browser` 中的文件上传到静态托管服务。手动构建 GitHub Pages 站点时，先在 YAML 中设置 `hashMode: true`，再运行 `pnpm run build-gh-pages`。

手动发布的站点在后台保存后，需要拉取对应分支的提交，重新构建并上传。

## 后台管理

后台入口为 `/system`，Hash 路由使用 `/#/system`。部署在子目录时保留子目录前缀。

1. **首次登录**需要有目标仓库写权限的 Token。可在 [GitHub](https://github.com/settings/personal-access-tokens/new)、[Gitee](https://gitee.com/profile/personal_access_tokens) 或 [GitLab](https://gitlab.com/-/user_settings/personal_access_tokens) 创建，GitHub 需要目标仓库的 Contents 读写权限。
2. 在 **网站管理** 中按名称、网址或描述搜索，按分类或异常状态筛选。选定三级分类后可以添加网站，登录后也能直接编辑 Side 卡片。修改暂存在浏览器中，点击「保存」提交，等待部署完成后刷新站点。
3. 在 **系统设置** 中配置主题、横幅、每日文字和组件。「外观与交互」可分别控制首页搜索和[网站信息自动填写](docs/usage.md#网站信息自动填写)。添加网站时，自动填写只补充空缺的名称、图标和描述。点击「保存」会提交所有分栏的修改。
4. 在「网站管理」中点击 **下载备份**，手机端先展开「备份与恢复」。导入 JSON 会替换对应数据，请先[备份](docs/usage.md#备份与导入)。

[分类图标](docs/usage.md#分类图标)支持图片地址或 Font Awesome 类名，如 `fas fa-film`、`fab fa-github`。

如需密码登录，在「登录密码管理」设置至少 8 个字符、含字母和数字的密码，部署完成后即可使用。请在 HTTPS 或 localhost 下使用独有的强密码和专用 Token。撤销访问时，在 Git 平台撤销或轮换 Token。详见[后台登录机制](docs/authentication.md)。

## 常见问题

| 现象               | 排查方式                                                                 |
| ------------------ | ------------------------------------------------------------------------ |
| 刷新后台出现 404   | History 路由需将页面请求回退到 `index.html`。GitHub Pages 使用 Hash 路由 |
| 保存后站点没有更新 | 核对后台提交的仓库和分支，检查托管平台是否成功部署了这次提交             |
| 图标或图片上传失败 | 检查图床地址、分支和 Token 的写权限                                      |
| 每日文字无法加载   | 确认接口允许跨域请求，HTTPS 站点使用 HTTPS 接口，也可配置自定义文字      |

## 开发与维护

项目使用 Angular 21、TypeScript 5.9、ng-zorro-antd 和 Tailwind CSS。主题和后台页面位于 `src/view/`，按路由加载。共享组件在 `src/components/`，服务在 `src/services/`。

导航和设置保存在 `data/`，建议与 `nav.config.yaml` 一起备份。`pnpm run init` 会在 `src/generated/data/` 下生成访客目录、拼音索引和图标缩略图，编辑和备份仍使用完整图标。请在后台或源文件中维护数据，初始化会覆盖生成文件。

```bash
pnpm test
pnpm run lint
pnpm run build
pnpm run test:auth-ui
pnpm run test:themes
```

本地构建时可设置 `NAV_SKIP_SPIDER=1` 跳过批量抓取。浏览器测试使用构建产物，可通过 `NAV_TEST_BROWSER` 指定 Chrome 或 Edge 的可执行文件路径。详见[验证与升级](docs/usage.md#验证与升级)。

## 致谢与许可证

项目基于 [nav](https://github.com/xjh22222228/nav)，作者 xiejiahe。后台登录与每日文字参考 [NavBlog](https://github.com/dragonadd/Navblog)，Side 布局灵感来自 [墨鱼手记](https://ddgksf2013.top/)。

For commercial sites, themes, projects, and applications, keep your source code private/proprietary by purchasing a [Commercial License](https://official.nav3.cn/pricing).

Licensed under the GNU General Public License 3.0 for compatible open source projects and non-commercial use. See [LICENSE](LICENSE).

Copyright 2024-present xiejiahe
