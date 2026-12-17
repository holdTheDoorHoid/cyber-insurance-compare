// Everything that needs pdf-lib, in one module the Answer-once page loads on demand (a dynamic
// import from this site, allowed by the page's script-src 'self'), so the page's first script
// stays small. Nothing here touches the network.
export { fillPdf, listFieldNames } from './fill'
export { makeTextPdf } from './textpdf'
