// 开源项目，未经作者同意，不得以抄袭/复制代码/修改源代码版权信息。
// Copyright @ 2018-present xiejiahe. All rights reserved.
// See https://github.com/xjh22222228/nav
import {
  Component,
  Input,
  ChangeDetectionStrategy,
  SimpleChanges,
} from '@angular/core'
import { getTextContent } from 'src/utils'
import { getFontAwesomeClass } from 'src/utils/pureUtils'

@Component({
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-logo',
  templateUrl: './logo.component.html',
  styleUrls: ['./logo.component.scss'],
})
export class LogoComponent {
  @Input() src: string = ''
  @Input() name: string = ''
  @Input() size: number = 35
  @Input() radius: number = 3

  backgroundColor = ''
  firstLetter = ''
  isError = false
  loaded = false

  get fontClass() {
    const value = getFontAwesomeClass(this.src)
    return value.includes('fa-openai') ? 'fa-solid fa-microchip' : value
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['src']) {
      this.isError = false
      this.loaded = false
    }
    const name = getTextContent(this.name).trim()
    this.firstLetter = Array.from(name)[0]?.toUpperCase() || '↗'
    const palette = [
      '#387096',
      '#537f7c',
      '#5b6ba7',
      '#ac675d',
      '#946744',
      '#70659e',
      '#42788a',
      '#955d7d',
    ]
    let hash = 0
    for (const letter of name) hash = (hash * 31 + letter.charCodeAt(0)) >>> 0
    this.backgroundColor = palette[hash % palette.length]
  }
}
