import { getPayload } from 'payload'
import config from '../src/payload.config'

const skies = [
  { theme: 'dawn', name: 'Dawn', japaneseName: '朝焼け', description: 'Untuk pagi yang datang pelan.' },
  { theme: 'blue-sky', name: 'Blue Sky', japaneseName: '青空', description: 'Jendela terbuka dan hari yang masih panjang.' },
  { theme: 'golden-hour', name: 'Golden Hour', japaneseName: '夕暮れ', description: 'Untuk perjalanan pulang saat cahaya mulai hangat.' },
  { theme: 'twilight', name: 'Twilight', japaneseName: '薄明', description: 'Di antara hari yang selesai dan malam yang belum tiba.' },
  { theme: 'midnight', name: 'Midnight', japaneseName: '真夜中', description: 'Untuk jam-jam sunyi ketika pikiran terdengar lebih jelas.' },
] as const

const payload = await getPayload({ config })
try {
  for (const [index, sky] of skies.entries()) {
    const existing = await payload.find({
      collection: 'sky-collections',
      where: { slug: { equals: sky.theme } },
      depth: 0,
      limit: 1,
    })
    if (!existing.docs.length) {
      await payload.create({
        collection: 'sky-collections',
        data: { ...sky, slug: sky.theme, sortOrder: index, active: true },
      })
    }
  }
  payload.logger.info('Taksonomi langit siap.')
} finally {
  await payload.destroy()
}
