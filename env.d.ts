/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOTIFY_TOKEN?: string
  readonly VITE_SYNC_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '*.vue' {
  import type {DefineComponent} from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}

// Vue Router Meta-Typen erweitern
import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    breadcrumb?: string
    requiresAuth?: boolean
    hiddenNav?: boolean
  }
}

declare module '@mapbox/togeojson' {
  interface GeoJSONFeature {
    type: string
    geometry: {
      type: string
      coordinates: number[][] | number[][][]
    }
    properties: Record<string, unknown>
  }

  interface GeoJSONFeatureCollection {
    type: 'FeatureCollection'
    features: GeoJSONFeature[]
  }

  export function gpx(doc: Document): GeoJSONFeatureCollection
  export function kml(doc: Document): GeoJSONFeatureCollection
}
