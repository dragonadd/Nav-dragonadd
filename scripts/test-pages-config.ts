import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import yaml from 'js-yaml'
import { resolveRepositories } from './deployment-repository'

const previousDirectory = process.cwd()
const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'nav-pages-config-'))
const keys = [
  'NAV_REPO_URL',
  'GITHUB_SERVER_URL',
  'VERCEL_GIT_PROVIDER',
  'NETLIFY',
  'NAV_GITHUB_PAGES',
  'GITHUB_REPOSITORY',
  'GITHUB_REF_NAME',
  'GITHUB_REF_TYPE',
  'GITHUB_EVENT_NAME',
  'CF_PAGES_BRANCH',
  'BRANCH',
  'VERCEL_GIT_COMMIT_REF',
  'CI_COMMIT_BRANCH',
]
const previousEnvironment = Object.fromEntries(
  keys.map((key) => [key, process.env[key]]),
)
const config = {
  gitRepoUrl: 'https://github.com/alice/navigation',
  branch: 'main',
  imageRepoUrl: 'https://github.com/alice/pictures?branch=images',
  hashMode: false,
  address: '',
}
try {
  process.chdir(directory)
  fs.writeFileSync(
    'package.json',
    JSON.stringify({
      version: '17.0.0',
      dependencies: { 'ng-zorro-antd': '^20.4.4' },
    }),
  )
  const write = (patch = {}) =>
    fs.writeFileSync('nav.config.yaml', yaml.dump({ ...config, ...patch }))
  write()
  for (const key of keys) delete process.env[key]
  const { getConfig } = await import('./utils.ts')
  assert.equal(getConfig().hashMode, false, '普通部署应保留原路由配置')
  process.env['NAV_GITHUB_PAGES'] = 'true'
  process.env['GITHUB_REPOSITORY'] = 'alice/navigation'
  process.env['GITHUB_REF_NAME'] = 'main'
  process.env['GITHUB_REF_TYPE'] = 'branch'
  assert.equal(getConfig().hashMode, true, 'Pages 自动部署必须启用 Hash 路由')
  assert.equal(getConfig().gitRepoUrl, config.gitRepoUrl)
  assert.equal(getConfig().imageRepoUrl, config.imageRepoUrl)
  write({ gitRepoUrl: 'auto', imageRepoUrl: 'auto', branch: 'auto' })
  const original = fs.readFileSync('nav.config.yaml', 'utf8')
  for (const slug of ['alice/navigation', 'bob/Renamed-Fork']) {
    process.env['GITHUB_REPOSITORY'] = slug
    const resolved = getConfig()
    assert.equal(resolved.gitRepoUrl, 'https://github.com/' + slug)
    assert.equal(resolved.imageRepoUrl, resolved.gitRepoUrl + '?branch=images')
    assert.equal(resolved.branch, 'main')
    assert.equal(resolved.hashMode, true)
  }
  assert.equal(fs.readFileSync('nav.config.yaml', 'utf8'), original)
  process.env['GITHUB_REPOSITORY'] = 'alice/navigation'
  write({ branch: 'auto' })
  for (const branch of ['preview-customer-42', 'release/v2.3', '部署-演示']) {
    process.env['GITHUB_REF_NAME'] = branch
    assert.equal(
      getConfig().branch,
      branch,
      'Pages 自动配置必须跟随任意选定分支',
    )
  }
  process.env['GITHUB_REF_NAME'] = 'main'
  write()
  assert.equal(
    (yaml.load(fs.readFileSync('nav.config.yaml', 'utf8')) as any).hashMode,
    false,
    '构建不能改写 YAML',
  )
  write({ gitRepoUrl: 'https://github.com/another/navigation' })
  assert.throws(() => getConfig(), /gitRepoUrl/)
  write({ branch: 'test' })
  assert.throws(() => getConfig(), /branch/)
  const failedInit = spawnSync(
    process.execPath,
    [
      path.join(previousDirectory, 'node_modules/tsx/dist/cli.mjs'),
      '--tsconfig',
      path.join(previousDirectory, 'tsconfig.json'),
      path.join(previousDirectory, 'scripts/start.ts'),
    ],
    { encoding: 'utf8', env: process.env },
  )
  assert.match(failedInit.stderr, /branch.*部署分支/)
  assert.notEqual(failedInit.status, 0, '初始化配置错误必须中止构建')
  write({ address: 'https://api.example.test' })
  assert.throws(() => getConfig(), /address/)
  write()
  process.env['GITHUB_REF_TYPE'] = 'tag'
  assert.throws(() => getConfig(), /分支|branch/)
  process.env['GITHUB_REF_TYPE'] = 'branch'
  delete process.env['GITHUB_REPOSITORY']
  assert.throws(() => getConfig(), /GitHub/)
  delete process.env['NAV_GITHUB_PAGES']
  delete process.env['GITHUB_REF_NAME']
  delete process.env['GITHUB_REF_TYPE']
  assert.equal(getConfig().hashMode, false)

  write({ gitRepoUrl: 'auto', imageRepoUrl: 'auto', branch: 'auto' })
  assert.throws(() => getConfig(), /gitRepoUrl/)
  const git = (...args: string[]) =>
    execFileSync('git', args, { stdio: 'ignore', windowsHide: true })
  git('init', '--initial-branch=preview')
  git('remote', 'add', 'origin', 'git@github.com:alice/local-fork.git')
  assert.equal(getConfig().gitRepoUrl, 'https://github.com/alice/local-fork')
  assert.equal(getConfig().branch, 'preview')
  git('remote', 'set-url', 'origin', 'https://github.com/alice/renamed.git')
  assert.equal(
    getConfig().imageRepoUrl,
    'https://github.com/alice/renamed?branch=images',
  )
  fs.mkdirSync('zip')
  for (const file of ['package.json', 'nav.config.yaml'])
    fs.copyFileSync(file, path.join('zip', file))
  process.chdir('zip')
  assert.throws(
    () => getConfig(),
    /gitRepoUrl/,
    '不能读取 ZIP 上级目录的 origin',
  )
} finally {
  process.chdir(previousDirectory)
  for (const key of keys) {
    if (previousEnvironment[key] === undefined) delete process.env[key]
    else process.env[key] = previousEnvironment[key]
  }
  assert.ok(directory.startsWith(path.join(os.tmpdir(), 'nav-pages-config-')))
  fs.rmSync(directory, { recursive: true, force: true })
}

const main = 'https://github.com/example/fork'
const auto = (origin: string, env = {}) =>
  resolveRepositories('auto', 'auto', env, () => origin)
for (const result of [
  auto('ssh://git@github.com/example/fork.git'),
  auto('https://user:example-only@github.com/example/fork.git'),
  auto(config.gitRepoUrl, { GITHUB_REPOSITORY: 'example/fork' }),
  auto('', {
    VERCEL_GIT_PROVIDER: 'github',
    VERCEL_GIT_REPO_OWNER: 'example',
    VERCEL_GIT_REPO_SLUG: 'fork',
  }),
  auto('', { NETLIFY: 'true', REPOSITORY_URL: main + '.git' }),
  auto('', { NAV_REPO_URL: main }),
])
  assert.deepEqual(result, {
    gitRepoUrl: main,
    imageRepoUrl: main + '?branch=images',
  })

const gitlab = 'https://gitlab.com/group/team/fork?projectId=123'
assert.equal(
  auto('', { NAV_REPO_URL: gitlab }).imageRepoUrl,
  gitlab + '&branch=images',
)
assert.equal(
  auto('git@gitee.com:team/nav.git').gitRepoUrl,
  'https://gitee.com/team/nav',
)
for (const imageRepoUrl of ['', config.imageRepoUrl]) {
  const result = resolveRepositories(
    main + '.git/',
    imageRepoUrl,
    { NAV_REPO_URL: gitlab },
    () => assert.fail('显式地址无需读取 Git'),
  )
  assert.deepEqual(result, { gitRepoUrl: main, imageRepoUrl })
}
for (const origin of [
  'https://github.com.example.org/a/b',
  'https://github.com/a/../b',
  'https://github.com/a/b/c',
  'https://gitlab.com/team/fork',
  main + '?key=example-only',
  main + '\n' + config.gitRepoUrl,
  '',
])
  assert.throws(() => auto(origin), /gitRepoUrl/)
assert.throws(() => auto(main, { GITHUB_REPOSITORY: 'invalid' }), /gitRepoUrl/)
assert.throws(
  () => resolveRepositories(main, main + '?key=test', {}, () => ''),
  /imageRepoUrl/,
)
console.log('PASS: Fork、改名、图床、仓库来源校验和 Pages 部署检查')
