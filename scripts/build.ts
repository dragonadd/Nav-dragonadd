// 开源项目，未经作者同意，不得以抄袭/复制代码/修改源代码版权信息。
// Copyright @ 2018-present xiejia.he. All rights reserved.
// See https://github.com/xjh22222228/nav

import fs from 'fs'
import { writeCatalog } from './catalog'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc.js'
import timezone from 'dayjs/plugin/timezone.js'
import {
  writeSEO,
  writeTemplate,
  spiderWebs,
  PATHS,
  getConfig,
  generatedData,
  writePWA,
} from './utils'
import type { INavProps, ISettings } from '../src/types/index'

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.tz.setDefault('Asia/Shanghai')

const config = getConfig()

const handleFileOperation = (operation: () => any): any => {
  try {
    return operation()
  } catch (error) {
    console.error(`File operation failed: ${(error as Error).message}`)
    return null
  }
}

const db: INavProps[] = handleFileOperation(() =>
  JSON.parse(fs.readFileSync(generatedData.db, 'utf-8')),
)
const settings: ISettings = handleFileOperation(() =>
  JSON.parse(fs.readFileSync(generatedData.settings, 'utf-8')),
)

const seoTemplate = writeSEO(db, { settings })
const html = writeTemplate({
  html: fs.readFileSync(PATHS.html.main, 'utf-8'),
  settings,
  seoTemplate,
})

handleFileOperation(() => fs.writeFileSync(PATHS.html.write, html))
handleFileOperation(() =>
  writePWA(
    {
      ...settings,
      pwaIcon: '',
    },
    PATHS.manifestPublic,
  ),
)

// Finish writing generated data before Angular starts bundling.
if (process.env.NAV_SKIP_SPIDER !== '1' && !config.address) {
  const { webs, errorUrlCount } = await spiderWebs(db, settings)
  settings.errorUrlCount = errorUrlCount
  fs.writeFileSync(generatedData.settings, JSON.stringify(settings))
  await writeCatalog(webs)
}
