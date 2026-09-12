import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { COGNATE_SETS, LANGUAGE_FAMILIES, PERIOD_ERA, SEMANTIC_CATEGORY_ORDER, buildGraph } from '../mock/data'
import type { CognateSet } from '../types'
export { LANGUAGE_FAMILIES, COGNATE_SETS }

export type SortMode = 'default' | 'semantic' | 'era'

export const useEtymologyStore = defineStore('etymology', () => {
  const graph = ref(buildGraph())
  const selectedNode = ref<any>(null)
  const searchQuery = ref('')
  const selectedFamily = ref('all')
  const sortMode = ref<SortMode>('default')

  const filteredCognates = computed(() =>
    COGNATE_SETS.filter(cs => {
      const q = searchQuery.value.toLowerCase()
      const matchSearch = !q || cs.root.toLowerCase().includes(q) || cs.meaning.includes(q) || Object.values(cs.languages).some((w: string) => w.toLowerCase().includes(q))
      const matchFamily = selectedFamily.value === 'all' || cs.family === selectedFamily.value
      return matchSearch && matchFamily
    })
  )

  // 在筛选结果上按当前模式排序；sort 稳定，并列时保持默认顺序
  const sortedCognates = computed(() => {
    const list = [...filteredCognates.value]
    if (sortMode.value === 'semantic') {
      const rank = (cs: CognateSet) => {
        const i = SEMANTIC_CATEGORY_ORDER.indexOf(cs.category ?? '')
        return i === -1 ? SEMANTIC_CATEGORY_ORDER.length : i
      }
      list.sort((a, b) => rank(a) - rank(b))
    } else if (sortMode.value === 'era') {
      const era = (cs: CognateSet) => PERIOD_ERA[cs.period] ?? Number.MAX_SAFE_INTEGER
      list.sort((a, b) => era(a) - era(b))
    }
    return list
  })

  return { graph, selectedNode, searchQuery, selectedFamily, sortMode, filteredCognates, sortedCognates }
})
