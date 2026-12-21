// 开源项目，未经作者同意，不得以抄袭/复制代码/修改源代码版权信息。
// Copyright @ 2018-present xiejiahe. All rights reserved.

import {
  Component,
  ElementRef,
  HostListener,
  Input,
  ViewChild,
} from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import {
  getDefaultSearchEngine,
  setDefaultSearchEngine,
  queryString,
  getClassById,
  fuzzySearch,
  isDark,
} from 'src/utils'
import { searchType } from 'src/utils/search'
import { Router, ActivatedRoute } from '@angular/router'
import { navs, search, settings } from 'src/store'
import type { ISearchItemProps } from 'src/types'
import { SearchType } from './types'
import { $t } from 'src/locale'
import { NzInputModule } from 'ng-zorro-antd/input'
import { NzPopoverModule } from 'ng-zorro-antd/popover'
import { NzSelectModule } from 'ng-zorro-antd/select'
import { LogoComponent } from 'src/components/logo/logo.component'
import { isLogin } from 'src/utils/user'
import { listen } from 'src/utils/mitt'
import { JumpService } from 'src/services/jump'

interface Suggestion {
  text: string
  category?: string
  url?: string
  icon?: string
}
const historyKey = 'nav:search-terms:' + new URL(document.baseURI).pathname
let nextId = 0

@Component({
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    NzInputModule,
    NzPopoverModule,
    LogoComponent,
    NzSelectModule,
  ],
  selector: 'app-search',
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.scss'],
})
export class SearchComponent {
  @ViewChild('input') input?: ElementRef<HTMLInputElement>
  @Input() size: 'small' | 'default' | 'large' = 'large'
  @Input() showLogo = true
  @Input() inputId = 'search-engine-input'
  readonly listId = 'search-options-' + ++nextId
  readonly $t = $t
  readonly isLogin = isLogin
  readonly SearchType = SearchType
  readonly enabled = settings().openSearch !== false
  readonly search = search()
  readonly searchEngineList: ISearchItemProps[] = this.search.list.filter(
    (item) => !item.blocked,
  )
  currentEngine = getDefaultSearchEngine()
  isDark = isDark()
  searchTypeValue = SearchType.All
  keyword = ''
  suggestions: Suggestion[] = []
  selected = -1
  composing = false

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private jump: JumpService,
    private host: ElementRef<HTMLElement>,
  ) {
    if (!this.searchEngineList.length) {
      this.currentEngine = {
        name: $t('_sideSearch'),
        icon: '',
        blocked: false,
        isInner: true,
        placeholder: $t('_sideSearchPlaceholder'),
      }
      this.searchEngineList.push(this.currentEngine)
    }
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.keyword = params.get('q')?.trim() || ''
      const type = searchType(params.get('type'))
      this.searchTypeValue =
        !isLogin && type === SearchType.Id ? SearchType.All : type
      if (this.keyword)
        this.currentEngine =
          this.searchEngineList.find((engine) => !engine.url) ??
          this.currentEngine
      this.close()
    })
    listen('EVENT_DARK', (value) => {
      this.isDark = Boolean(value)
    })
  }

  get logoImage() {
    const { darkLogo, logo } = this.search
    return this.isDark ? darkLogo || logo : logo || darkLogo
  }

  @HostListener('document:keydown', ['$event'])
  shortcut(event: KeyboardEvent) {
    const input = this.input?.nativeElement
    if (
      !input?.getClientRects().length ||
      event.isComposing ||
      event.defaultPrevented ||
      event.altKey ||
      event.shiftKey
    )
      return
    const modified = event.ctrlKey || event.metaKey
    if (modified ? event.key.toLowerCase() !== 'k' : event.key !== '/') return
    const target = event.target as HTMLElement
    if (
      target.closest(
        'input,textarea,select,[contenteditable=true],[role=dialog]',
      ) &&
      !(modified && target === input)
    )
      return
    if (
      document.querySelector(
        '.ant-modal-wrap:not([style*="display: none"]), .side-sidebar.is-open',
      )
    )
      return
    event.preventDefault()
    input.focus()
    input.select()
    this.suggest()
  }

  @HostListener('document:pointerdown', ['$event'])
  outside(event: PointerEvent) {
    if (!this.host.nativeElement.contains(event.target as Node)) this.close()
  }

  onBlur(event: FocusEvent) {
    const next = event.relatedTarget as HTMLElement | null
    if (!next?.closest('.suggestions')) this.close()
  }

  onSelectChange() {
    this.input?.nativeElement.focus()
    this.suggest()
  }

  clickEngineItem(index: number) {
    document.body.click()
    this.currentEngine = this.searchEngineList[index]
    this.close()
    this.input?.nativeElement.focus()
    setDefaultSearchEngine(this.currentEngine)
  }

  close() {
    this.suggestions = []
    this.selected = -1
  }

  private history(): string[] {
    try {
      const data = JSON.parse(sessionStorage.getItem(historyKey) || '[]')
      if (Array.isArray(data))
        return data.filter((value) => typeof value === 'string').slice(0, 5)
    } catch {}
    return []
  }

  clearHistory() {
    try {
      sessionStorage.removeItem(historyKey)
    } catch {}
    this.close()
  }

  suggest() {
    this.close()
    if (this.composing || this.currentEngine.url) return
    const q = this.keyword.trim()
    if (!q) {
      this.suggestions = this.history().map((text) => ({ text }))
      return
    }
    this.suggestions = fuzzySearch(navs(), q, this.searchTypeValue)
      .flatMap((group) => group.nav)
      .filter((web) => web.url)
      .slice(0, 5)
      .map((web) => ({
        text: web.__name__ || web.name,
        category: web.breadcrumb?.[1],
        url: web.url,
        icon: web.icon,
      }))
  }

  choose(item: Suggestion) {
    this.close()
    if (item.url) {
      this.jump.goUrl(null, item.url)
      return
    }
    this.keyword = item.text
    this.triggerSearch()
  }

  clear() {
    this.keyword = ''
    this.close()
    if (
      this.route.snapshot.queryParamMap.has('q') ||
      this.route.snapshot.queryParamMap.has('type')
    )
      this.navigate('')
    else this.searchTypeValue = SearchType.All
    this.input?.nativeElement.focus()
  }

  private navigate(q: string) {
    const { id } = queryString()
    const { oneIndex, twoIndex } = getClassById(id)
    const current = navs()[oneIndex]?.nav[twoIndex]?.id
    this.router.navigate([], {
      relativeTo: this.route,
      queryParamsHandling: 'merge',
      queryParams: {
        id:
          this.searchTypeValue === SearchType.Current ? current : (id ?? null),
        q: q || null,
        type: q ? this.searchTypeValue : null,
        _: null,
      },
    })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  triggerSearch() {
    if (this.composing) return
    this.close()
    const q = this.keyword.trim()
    this.keyword = q
    if (!q) return this.clear()
    if (this.currentEngine.url) {
      const url = this.currentEngine.url
      const encoded = encodeURIComponent(q)
      const token = '${q}'
      window.open(
        url.includes(token) ? url.replaceAll(token, encoded) : url + encoded,
        '_blank',
        'noopener',
      )
      return
    }
    try {
      if (q.length <= 100)
        sessionStorage.setItem(
          historyKey,
          JSON.stringify(
            [q, ...this.history().filter((word) => word !== q)].slice(0, 5),
          ),
        )
    } catch {}
    this.navigate(q)
    this.input?.nativeElement.blur()
  }

  onKey(event: KeyboardEvent) {
    if (event.isComposing || this.composing || event.keyCode === 229) return
    if (event.key === 'Escape') {
      if (this.suggestions.length) this.close()
      else this.input?.nativeElement.blur()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const item = this.suggestions[this.selected]
      if (item) this.choose(item)
      else this.triggerSearch()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!this.suggestions.length) this.suggest()
      const length = this.suggestions.length
      if (!length) return
      this.selected =
        event.key === 'ArrowDown'
          ? (this.selected + 1) % length
          : this.selected <= 0
            ? length - 1
            : this.selected - 1
      requestAnimationFrame(() =>
        document
          .getElementById(this.listId + '-' + this.selected)
          ?.scrollIntoView({ block: 'nearest' }),
      )
    }
  }
}
