// What the build adds: style sheets that are imported, and the version of the data.
declare module '*.css'
declare module '*.webp' { const url: string; export default url }
declare const __DATA_VERSION__: string
