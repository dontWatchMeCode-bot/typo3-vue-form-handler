import { marked } from 'marked'
import readme from '../README.md?raw'

// Configure marked for security
marked.setOptions({
  gfm: true,
  breaks: false
})

// Render README into the docs container
const docsContainer = document.getElementById('readme-content')
if (docsContainer) {
  docsContainer.innerHTML = marked(readme) as string
}
