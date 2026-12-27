import { Download } from 'lucide-react'

export default function TemplateDownload() {
  return (
    <a className="ete-template-download" href="/templates/ETE-7.0.pptx" download="ETE-7.0.pptx">
      <span>DOWNLOAD PPT TEMPLATE</span>
      <Download size={15} aria-hidden="true" />
    </a>
  )
}
