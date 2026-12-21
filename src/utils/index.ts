// 开源项目，未经作者同意，不得以抄袭/复制代码/修改源代码版权信息。
// Copyright @ 2018-present xiejiahe. All rights reserved.
// See https://github.com/xjh22222228/nav

import qs from 'qs'
import { INavThreeProp, INavProps, ISearchItemProps } from '../types'
import { STORAGE_KEY_MAP } from 'src/constants'
import { searchCatalog, searchType } from './search'
import initials from '../generated/data/initials.json'
import { isLogin } from './user'
import { navs, search, settings, tagMap } from 'src/store'
import { $t } from 'src/locale'
import event from 'src/utils/mitt'

export function randomInt(max: number) {
  return Math.floor(Math.random() * max)
}

export function fuzzySearch(
  navList: INavProps[],
  keyword: string,
  type = searchType(queryString().type),
): INavThreeProp[] {
  const { oneIndex, twoIndex } = getClassById(queryString().id)
  return searchCatalog(navList, keyword, {
    type,
    currentId: navList[oneIndex]?.nav[twoIndex]?.id,
    title: $t('_searchRes'),
    tags: tagMap(),
    initials,
  })
}

export function randomColor(): string {
  const randomValue = Math.floor(Math.random() * 0xffffff)
  const hexColor = randomValue.toString(16).padStart(6, '0')
  return `#${hexColor}`
}

let randomTimer: any
export function randomBgImg(): void {
  if (randomTimer) {
    clearInterval(randomTimer)
  }

  const id = 'random-light-bg'
  const el = document.getElementById(id) || document.createElement('div')
  const deg = randomInt(360)
  el.id = id
  el.className = 'dark-bg'
  el.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: -3;
    transition: 1s linear;
  `
  el.style.backgroundImage = `linear-gradient(${deg}deg, ${randomColor()} 0%, ${randomColor()} 100%)`
  document.body.appendChild(el)

  const transition = (): void => {
    const randomBg = `linear-gradient(${deg}deg, ${randomColor()} 0%, ${randomColor()} 100%)`
    el.style.opacity = '0.3'
    setTimeout(() => {
      el.style.backgroundImage = randomBg
      el.style.opacity = '1'
    }, 1000)
  }

  randomTimer = setInterval(transition, 10000)
}

export function removeBgImg(): void {
  if (randomTimer) {
    clearInterval(randomTimer)
    randomTimer = null
  }
  const el = document.getElementById('random-light-bg')
  if (el) {
    el.parentNode?.removeChild(el)
  }
}

export function queryString(cached: boolean = true) {
  const { hash, search } = location
  const route = hash.startsWith('#/') ? hash.slice(1).split('#', 1)[0] : search
  const queryStart = route.indexOf('?')
  const parseQs = qs.parse(queryStart < 0 ? '' : route.slice(queryStart + 1))
  let id = parseQs['id']

  if (cached && parseQs['id'] == null) {
    try {
      const location = localStorage.getItem(STORAGE_KEY_MAP.LOCATION)
      if (location) {
        const localLocation = JSON.parse(location)
        id = localLocation.id
      }
    } catch {}
  }

  return {
    ...parseQs,
    type: parseQs['type'],
    q: typeof parseQs['q'] === 'string' ? parseQs['q'].trim() : '',
    id,
  } as const
}

export function setLocation() {
  const { id } = queryString()

  window.localStorage.setItem(
    STORAGE_KEY_MAP.LOCATION,
    JSON.stringify({
      id,
    }),
  )
}

export function getDefaultSearchEngine(): ISearchItemProps {
  const enabled = search().list.filter((item) => !item.blocked)
  let DEFAULT = enabled[0]
  try {
    const engine = window.localStorage.getItem(STORAGE_KEY_MAP.SEARCH_ENGINE)
    if (engine) {
      const local = JSON.parse(engine)
      const findItem = enabled.find((item) => item.name === local.name)
      if (findItem) {
        DEFAULT = findItem
      }
    }
  } catch {}
  return DEFAULT
}

export function setDefaultSearchEngine(engine: ISearchItemProps) {
  window.localStorage.setItem(
    STORAGE_KEY_MAP.SEARCH_ENGINE,
    JSON.stringify(engine),
  )
}

export function isDark(): boolean {
  const storageVal = window.localStorage.getItem(STORAGE_KEY_MAP.IS_DARK)
  const darkMode = window?.matchMedia?.('(prefers-color-scheme: dark)')?.matches

  if (!storageVal && darkMode) {
    return darkMode
  }

  return Boolean(Number(storageVal))
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (error: any) {
    event.emit('MESSAGE', {
      type: 'error',
      message: error.message,
    })
    return false
  }
}

export async function isValidImg(
  url: string,
): Promise<{ valid: boolean; url: string }> {
  const payload = {
    valid: false,
    url,
  }
  if (!url) return payload

  if (url === 'null' || url === 'undefined') return payload

  const { protocol } = window.location

  if (protocol === 'https:' && url.startsWith('http:')) return payload

  return new Promise((resolve) => {
    const img = document.createElement('img')
    img.src = url
    img.style.display = 'none'
    img.onload = () => {
      img.parentNode?.removeChild(img)
      payload.valid = true
      resolve(payload)
    }
    img.onerror = () => {
      img.parentNode?.removeChild(img)
      resolve(payload)
    }
    document.body.append(img)
  })
}

// value 可能含有标签元素，用于过滤掉标签获取纯文字
export function getTextContent(value: string = ''): string {
  if (!value) return ''
  return value.replace(/<b>|<\/b>/g, '')
}

export function matchCurrentList(): INavThreeProp[] {
  const { id } = queryString()
  const { oneIndex, twoIndex } = getClassById(id)
  let data: INavThreeProp[] = []
  const navsData = navs()

  try {
    if (
      navsData[oneIndex] &&
      navsData[oneIndex]?.nav?.length > 0 &&
      (isLogin || !navsData[oneIndex].nav[twoIndex].ownVisible)
    ) {
      data = navsData[oneIndex].nav[twoIndex].nav
    } else {
      data = []
    }
  } catch {
    data = []
  }

  return data
}

export function addZero(n: number): string {
  return String(n).padStart(2, '0')
}

// 获取第几个元素超出父节点宽度
export function getOverIndex(selector: string): number {
  const els = document.querySelectorAll(selector)
  let overIndex = Number.MAX_SAFE_INTEGER
  if (els.length <= 0) {
    return overIndex
  }
  const parentEl = els[0].parentNode as HTMLElement
  const parentWidth = parentEl!.clientWidth as number
  let scrollWidth = 0
  for (let i = 0; i < els.length; i++) {
    const el = els[i]
    scrollWidth += el.clientWidth
    if (scrollWidth > parentWidth) {
      overIndex = i - 1
      break
    }
  }
  return overIndex
}

export function isMobile() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent,
  )
}

// 今年第几天
export function getDayOfYear() {
  const now = new Date()
  const startOfYear = new Date(now.getFullYear(), 0, 0)
  // @ts-ignore
  const diff = now - startOfYear
  const oneDay = 1000 * 60 * 60 * 24
  return Math.floor(diff / oneDay)
}

export function getDateTime() {
  const weeks = $t('_weeks')
  const now = new Date()
  const year = now.getFullYear()
  const hours = addZero(now.getHours())
  const minutes = addZero(now.getMinutes())
  const seconds = addZero(now.getSeconds())
  const month = now.getMonth() + 1
  const date = now.getDate()
  const day = now.getDay()
  const zeroDate = addZero(date)
  return {
    year,
    hours,
    minutes,
    seconds,
    month,
    date,
    zeroDate,
    dayText: weeks[day],
  } as const
}

export function getDefaultTheme() {
  const { theme, appTheme } = settings()
  const t = isMobile() ? appTheme : theme
  if (t === 'Current') {
    return theme
  }
  return t
}

export function getClassById(id: unknown, initValue = 0, isWebId = false) {
  id = Number(id)
  let oneIndex = initValue
  let twoIndex = initValue
  let threeIndex = initValue
  let parentId = -1
  const breadcrumb: string[] = []
  const navsData = navs()

  outerLoop: for (let i = 0; i < navsData.length; i++) {
    const item = navsData[i]
    if (item.id === id) {
      oneIndex = i
      breadcrumb.push(item.title)
      break
    }
    if (Array.isArray(item.nav)) {
      for (let j = 0; j < item.nav.length; j++) {
        const twoItem = item.nav[j]
        if (twoItem.id === id) {
          parentId = item.id
          oneIndex = i
          twoIndex = j
          breadcrumb.push(item.title, twoItem.title)
          break outerLoop
        }
        if (Array.isArray(twoItem.nav)) {
          for (let k = 0; k < twoItem.nav.length; k++) {
            const threeItem = twoItem.nav[k]
            if (threeItem.id === id) {
              parentId = twoItem.id
              oneIndex = i
              twoIndex = j
              threeIndex = k
              breadcrumb.push(item.title, twoItem.title, threeItem.title)
              break outerLoop
            }
            if (isWebId) {
              if (Array.isArray(threeItem.nav)) {
                for (let l = 0; l < threeItem.nav.length; l++) {
                  const web = threeItem.nav[l]
                  if (web.id === id) {
                    parentId = threeItem.id
                    oneIndex = i
                    twoIndex = j
                    threeIndex = k
                    breadcrumb.push(item.title, twoItem.title, threeItem.title)
                    break outerLoop
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  return { parentId, oneIndex, twoIndex, threeIndex, breadcrumb } as const
}

export function scrollIntoViewLeft(
  parentElement: HTMLElement,
  target: HTMLElement,
  config?: ScrollToOptions,
) {
  if (!parentElement || !target) {
    return
  }
  const containerWidth = parentElement.offsetWidth
  const categoryWidth = target.offsetWidth
  const categoryLeft = target.offsetLeft
  const scrollPosition = categoryLeft - (containerWidth - categoryWidth) / 2
  parentElement.scrollTo({
    left: scrollPosition,
    behavior: 'smooth',
    ...config,
  })
}

export function imageErrorHidden(el: Event) {
  // @ts-ignore
  el.target.style.display = 'none'
}
