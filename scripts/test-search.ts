import assert from 'node:assert/strict'
import { searchCatalog, searchType } from '../src/utils/search'
import { SearchType } from '../src/components/search/types'
import type { INavProps } from '../src/types'

const site = (
  id: number,
  name: string,
  desc = '',
  url = 'https://example.com',
) => ({ id, name, desc, url, icon: '' })
const data: INavProps[] = [
  {
    id: 1,
    title: '资源',
    icon: '',
    nav: [
      {
        id: 2,
        title: '技术网站',
        icon: '',
        nav: [
          {
            id: 3,
            title: '工具',
            icon: '',
            collapsed: true,
            nav: [
              site(11, 'Web', '', 'https://example.ai'),
              site(12, '翻译', 'AI 翻译'),
              site(13, 'Basic AI'),
              { ...site(14, 'AI 编辑器'), top: true },
              site(15, 'AI'),
              site(16, 'a+b? [(网)] $1'),
              site(17, 'AI 脚本', '!console.log(0)'),
              site(20, 'constructor'),
            ],
          },
          {
            id: 4,
            title: '编程',
            icon: '',
            nav: [site(18, 'AI 辅助'), site(15, 'AI')],
          },
        ],
      },
      {
        id: 5,
        title: '学习',
        icon: '',
        nav: [{ id: 6, title: '教程', icon: '', nav: [site(19, 'AI 教材')] }],
      },
    ],
  },
]
const before = structuredClone(data)
const search = (term: string, type = SearchType.All, currentId = 2) =>
  searchCatalog(data, term, {
    type,
    currentId,
    title: '结果',
    initials: { 翻译: 'fy' },
  })
const ids = (term: string, type?: SearchType, currentId?: number) =>
  search(term, type, currentId).flatMap((group) =>
    group.nav.map((web) => web.id),
  )
assert.deepEqual(ids('  Ai  '), [15, 14, 18, 19, 13, 12, 11])
assert.deepEqual(ids('AI', SearchType.Current, 5), [19])
assert.deepEqual(ids('AI', SearchType.Current, 999), [])
assert.deepEqual(ids('AI', SearchType.Desc), [12])
assert.deepEqual(ids('AI', SearchType.Url), [11])
assert.deepEqual(ids('AI', SearchType.Quick), [14])
assert.deepEqual(ids('AI', SearchType.Title), [15, 14, 18, 19, 13])
assert.deepEqual(ids('19', SearchType.Id), [19])
assert.deepEqual(ids('FY'), [12])
assert.deepEqual(ids('Constructor'), [20])
assert.deepEqual(
  search('资源', SearchType.Class).map((group) => group.id),
  [3, 4, 6],
)
assert.deepEqual(
  search('技术网站', SearchType.Class).map((group) => group.id),
  [3, 4],
)
assert.deepEqual(
  search('3', SearchType.Class).map((group) => group.id),
  [3],
)
assert.equal(search('编程', SearchType.Class)[0].collapsed, false)
assert.deepEqual(search('   '), [])
assert.deepEqual(ids('a+b? ['), [16])
assert.equal(search('$1')[0].nav[0].name, 'a+b? [(网)] <b>$1</b>')
assert.equal(search('ai')[0].nav[0].name, '<b>AI</b>')
assert.equal(search('ai')[0].nav[0].__name__, 'AI')
assert.deepEqual(search('AI')[0].nav[0].breadcrumb, [
  '资源',
  '技术网站',
  '工具',
])
assert.equal(searchType(12345), SearchType.All)
assert.deepEqual(data, before)
console.log('PASS: 搜索排序、分类范围、去重、拼音首字母、字面匹配与数据完整性')
