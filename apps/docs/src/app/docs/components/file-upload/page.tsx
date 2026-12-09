import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FileUpload } from "@asapn/react";
import { FileUploadPlayground } from "@/components/file-upload-playground";

export default function FileUploadDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>File Upload</h1>
      <p className="docs-lead">
        Accessible drag-and-drop and click-to-browse file selection with MIME/extension/size
        validation, duplicate detection, local image previews, upload progress tracking,
        cancellation, and retry handling.
      </p>

      <h2 id="interactive-playground">Interactive Playground</h2>
      <p>
        Test variants, list/grid previews, multiple file selection, avatar upload, and simulated
        callback uploads with live progress.
      </p>
      <FileUploadPlayground />

      <h2 id="disabled-and-readonly">Disabled &amp; Read-Only States</h2>
      <p>
        Use <code>disabled</code> or <code>readOnly</code> to lock file selection and removal
        actions while keeping accessible semantics intact.
      </p>
      <div className="docs-preview-stack" style={{ display: "grid", gap: "1rem" }}>
        <FileUpload
          variant="compact"
          disabled
          title="Uploads disabled"
          description="Insufficient permissions to upload."
        />
      </div>

      <h2 id="upload-contract">Upload Callback Contract</h2>
      <p>
        <code>onUpload(file, &#123; signal, onProgress &#125;)</code> keeps file selection
        independent of any backend or storage provider. Pass an <code>AbortController</code>{" "}
        <code>signal</code> to support per-file cancellation and call <code>onProgress(0..100)</code>{" "}
        to update the integrated <code>Progress</code> bar.
      </p>

      <Link className="docs-next" href="/docs/components/radio-card">
        Continue to Radio Card <ArrowRight size={15} />
      </Link>
    </article>
  );
}
