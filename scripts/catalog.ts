import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { pinyin } from 'pinyin-pro'
import type { INavProps } from '../src/types'
import { generatedData } from './utils'

// The editor, backups and exports always read the full, original icon values.
export async function writeCatalog(navs: INavProps[]) {
  await fs.writeFile(generatedData.db, JSON.stringify(navs))
  await fs.mkdir(generatedData.icons, { recursive: true })
  const catalog = structuredClone(navs)
  const initials: Record<string, string> = Object.create(null)
  const usedIcons = new Set<string>()
  const groups = catalog
    .flatMap((root) => root.nav)
    .flatMap((category) => category.nav)
  for (const group of groups) {
    for (const web of group.nav) {
      if (/\p{Script=Han}/u.test(web.name)) {
        initials[web.name] = pinyin(web.name, {
          pattern: 'first',
          toneType: 'none',
          separator: '',
        })
          .replace(/[^a-z0-9]/gi, '')
          .toLowerCase()
      }
      const match = /^data:image\/(png|webp|jpe?g|avif);base64,/i.exec(web.icon)
      if (!match) continue
      const source = Buffer.from(web.icon.slice(match[0].length), 'base64')
      let pixels: Buffer
      try {
        const icon = sharp(source)
        if (((await icon.metadata()).pages || 1) > 1) continue
        pixels = await icon
          .resize(96, 96, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 88 })
          .toBuffer()
      } catch {
        // Leave unsupported images to the browser's normal fallback.
        continue
      }
      const file =
        createHash('sha256').update(pixels).digest('hex').slice(0, 20) + '.webp'
      if (!usedIcons.has(file))
        await fs.writeFile(path.join(generatedData.icons, file), pixels)
      usedIcons.add(file)
      web.icon = 'assets/nav-icons/' + file
    }
  }
  for (const file of await fs.readdir(generatedData.icons)) {
    if (/^[a-f0-9]{20}\.webp$/.test(file) && !usedIcons.has(file))
      await fs.unlink(path.join(generatedData.icons, file))
  }
  await fs.writeFile(generatedData.initials, JSON.stringify(initials))
  await fs.writeFile(generatedData.catalog, JSON.stringify(catalog))
}
