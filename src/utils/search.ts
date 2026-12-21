import { SearchType } from '../components/search/types'
import { CODE_SYMBOL } from '../constants/symbol'
import type {
  BaseNavItem,
  INavProps,
  INavThreeProp,
  ITagProp,
  IWebProps,
} from '../types'

export function searchType(value: unknown) {
  const type = Number(value)
  return typeof SearchType[type] === 'string'
    ? (type as SearchType)
    : SearchType.All
}

export interface SearchOptions {
  type: SearchType
  currentId?: number
  title: string
  tags?: ITagProp
  initials?: Record<string, string>
}

// Search results can be highlighted, reordered and collapsed independently of the editor's data.
export function searchCatalog(
  navs: INavProps[],
  input: string,
  options: SearchOptions,
): INavThreeProp[] {
  const term = input.trim().toLowerCase()
  if (!term) return []
  const { type, initials, currentId, tags } = options
  const groups: INavThreeProp[] = []
  const matches = new Map<number, { score: number; web: IWebProps }>()
  const matchGroup = (group: BaseNavItem) =>
    String(group.id) === term || group.title.toLowerCase().includes(term)
  const highlight = (text: string, index: number) =>
    text.slice(0, index) +
    '<b>' +
    text.slice(index, index + term.length) +
    '</b>' +
    text.slice(index + term.length)
  const all = type === SearchType.All || type === SearchType.Current
  const byName = all || type === SearchType.Title || type === SearchType.Quick
  const byInitial = /^[a-z][a-z0-9]+$/.test(term)

  for (const root of navs) {
    for (const category of root.nav) {
      if (type === SearchType.Current && category.id !== currentId) continue
      for (const group of category.nav) {
        if (type === SearchType.Class) {
          if (group.nav.length && [root, category, group].some(matchGroup)) {
            groups.push({ ...group, collapsed: false })
          }
          continue
        }
        for (const item of group.nav) {
          if (!item.name || item.desc?.startsWith(CODE_SYMBOL)) continue
          if (type === SearchType.Quick && !item.top) continue
          const name = item.name.toLowerCase()
          const desc = item.desc || ''
          const nameAt = byName ? name.indexOf(term) : -1
          const descAt =
            all || type === SearchType.Desc
              ? desc.toLowerCase().indexOf(term)
              : -1
          let score: number
          if (nameAt >= 0) score = name === term ? 0 : nameAt === 0 ? 1 : 2
          else if (
            byName &&
            byInitial &&
            initials &&
            Object.hasOwn(initials, item.name) &&
            initials[item.name].includes(term)
          )
            score = 3
          else if (descAt >= 0) score = 4
          else if (
            (all || type === SearchType.Url) &&
            (item.url?.toLowerCase().includes(term) ||
              item.tags?.some((tag) => tag.url?.toLowerCase().includes(term)))
          )
            score = 5
          else if (
            type === SearchType.Tag &&
            item.tags?.some(
              (tag) => tags?.[tag.id]?.name.toLowerCase() === term,
            )
          )
            score = 0
          else if (type === SearchType.Id && String(item.id) === term) score = 0
          else continue
          if ((matches.get(item.id)?.score ?? Infinity) <= score) continue
          const web = {
            ...item,
            breadcrumb: [root.title, category.title, group.title],
          }
          if (nameAt >= 0) {
            web.__name__ = item.name
            web.name = highlight(item.name, nameAt)
          }
          if (descAt >= 0) {
            web.__desc__ = desc
            web.desc = highlight(desc, descAt)
          }
          matches.set(item.id, { score, web })
        }
      }
    }
  }
  if (!matches.size) return groups
  const nav = [...matches.values()]
    .sort((a, b) => a.score - b.score)
    .map((result) => result.web)
  return [{ id: -1, title: options.title, icon: '', nav }]
}
