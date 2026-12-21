type Environment = Record<string, string | undefined>

const repositoryError =
  '无法识别仓库，请在 nav.config.yaml 的 gitRepoUrl 填写完整的 HTTPS 仓库地址，GitLab 还需提供 projectId'

function detectRepository(env: Environment, readOrigin: () => string): string {
  if (env['GITHUB_REPOSITORY']) {
    const server = env['GITHUB_SERVER_URL'] || 'https://github.com'
    if (server !== 'https://github.com') throw new Error(repositoryError)
    return server + '/' + env['GITHUB_REPOSITORY']
  }
  if (env['VERCEL_GIT_PROVIDER'] === 'github') {
    const owner = env['VERCEL_GIT_REPO_OWNER']
    const name = env['VERCEL_GIT_REPO_SLUG']
    if (!owner || !name) throw new Error(repositoryError)
    return 'https://github.com/' + owner + '/' + name
  }

  const netlify = env['NETLIFY'] === 'true' && env['REPOSITORY_URL']
  const remote = netlify || readOrigin()
  // 只取仓库地址，不能把 Git 的认证信息或查询参数写进前端配置。
  if (/[?#]/.test(remote)) throw new Error(repositoryError)
  return remote
    .replace(/^https:\/\/[^@/?#\\\s]+@/i, 'https://')
    .replace(/^git@([\w.-]+):/, 'https://$1/')
    .replace(/^ssh:\/\/git@/, 'https://')
}

function repositoryUrl(source: string, field: 'gitRepoUrl' | 'imageRepoUrl') {
  const error =
    field === 'gitRepoUrl'
      ? repositoryError
      : '请检查 nav.config.yaml 的 imageRepoUrl 和图片分支'
  const match =
    /^https:\/\/(github\.com|gitee\.com|gitlab\.com)\/([\w.-]+(?:\/[\w.-]+)+)\/?(?:\?([^#\s]+))?$/i.exec(
      source,
    )
  if (!match) throw new Error(error)
  const host = match[1].toLowerCase()
  const path = match[2].replace(/\.git$/, '')
  const parts = path.split('/')
  if (
    parts.some((part) => !part || part === '.' || part === '..') ||
    (host !== 'gitlab.com' && parts.length !== 2)
  )
    throw new Error(error)

  const params = new URLSearchParams(match[3])
  if (host === 'gitlab.com') {
    const id = params.get('projectId')
    if (!id || !/^[1-9]\d*$/.test(id)) throw new Error(error)
  }
  for (const key of params.keys()) {
    if (params.getAll(key).length !== 1) throw new Error(error)
    if (key === 'projectId' && host === 'gitlab.com') continue
    if (key === 'branch' && field === 'imageRepoUrl' && params.get(key))
      continue
    throw new Error(error)
  }
  return 'https://' + host + '/' + path + (match[3] ? '?' + match[3] : '')
}

export function resolveRepositories(
  repository: string,
  image: string,
  env: Environment,
  readOrigin: () => string,
) {
  const source =
    repository === 'auto'
      ? env['NAV_REPO_URL'] || detectRepository(env, readOrigin)
      : repository
  const gitRepoUrl = repositoryUrl(source, 'gitRepoUrl')
  if (image !== 'auto') {
    return {
      gitRepoUrl,
      imageRepoUrl: image === '' ? '' : repositoryUrl(image, 'imageRepoUrl'),
    }
  }
  const url = new URL(gitRepoUrl)
  url.searchParams.set('branch', 'images')
  return { gitRepoUrl, imageRepoUrl: url.href }
}
