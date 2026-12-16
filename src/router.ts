import type { Pinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import { linkPaths, readSelectionLink, SelectionLinkError } from '@/selectionLink'
import { useSelectionStore } from '@/stores/selection'
import AboutView from '@/views/AboutView.vue'
import FiltersView from '@/views/FiltersView.vue'
import HomeView from '@/views/HomeView.vue'
import LegalView from '@/views/LegalView.vue'
import LinkView from '@/views/LinkView.vue'
import RoundView from '@/views/RoundView.vue'

export function createAppRouter(
  pinia: Pinia,
  history = createWebHistory(import.meta.env.BASE_URL),
) {
  const store = useSelectionStore(pinia)
  const router = createRouter({
    history,
    routes: [
      { path: '/', name: 'home', component: HomeView },
      { path: '/ueber', name: 'about', component: AboutView },
      {
        path: '/impressum',
        name: 'imprint',
        component: LegalView,
        props: { page: 'imprint' },
        meta: { legal: true },
      },
      {
        path: '/datenschutz',
        name: 'privacy',
        component: LegalView,
        props: { page: 'privacy' },
        meta: { legal: true },
      },
      { path: '/filter', name: 'filters', component: FiltersView, props: { editing: false } },
      {
        path: '/runde',
        name: 'play',
        component: RoundView,
        props: { mode: 'play' },
        meta: { own: true, hideFooter: true },
      },
      {
        path: '/ergebnisse',
        name: 'results',
        component: RoundView,
        props: { mode: 'results' },
        meta: { own: true },
      },
      {
        path: '/filter/bearbeiten',
        name: 'edit-filters',
        component: FiltersView,
        props: { editing: true },
        meta: { own: true },
      },
      { path: linkPaths.selection, name: 'import', component: LinkView, props: { mode: 'import' } },
      {
        path: linkPaths.comparison,
        name: 'compare',
        component: LinkView,
        props: { mode: 'compare' },
      },
      {
        path: '/kopie/runde',
        name: 'copy-play',
        component: RoundView,
        props: { mode: 'play', copy: true },
        meta: { copy: true, hideFooter: true },
      },
      {
        path: '/kopie/ergebnisse',
        name: 'copy-results',
        component: RoundView,
        props: { mode: 'results', copy: true },
        meta: { copy: true },
      },
      {
        path: '/kopie/filter',
        name: 'copy-filters',
        component: FiltersView,
        props: { editing: true, copy: true },
        meta: { copy: true },
      },
      { path: '/:pathMatch(.*)*', redirect: { name: 'home', params: {} } },
    ],
    scrollBehavior: (to, from, saved) => saved ?? (to.path !== from.path ? { top: 0 } : undefined),
  })

  router.beforeEach((to) => {
    if (to.hash.startsWith('#ns=')) {
      let name: 'compare' | 'import' = 'import'
      try {
        if (readSelectionLink(to.hash).kind === 'comparison') name = 'compare'
      } catch (error) {
        if (!(error instanceof SelectionLinkError)) throw error
      }
      if (to.name !== name) return { name, hash: to.hash, replace: true }
    }
    if ((to.meta.own && !store.ownSelection) || (to.meta.copy && !store.isCopy)) {
      return { name: 'home', replace: true }
    }
  })
  router.afterEach((to, _from, failure) => {
    if (!failure && !to.meta.copy && !to.meta.legal && to.name !== 'about') store.closeCopy()
  })

  return router
}
