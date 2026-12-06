import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@asapn/react";
import { PaginationPlayground } from "@/components/pagination-playground";

export default function PaginationDocsPage() {
  return (
    <article className="docs-article">
      <div className="section-kicker">COMPONENTS</div>
      <h1>Pagination</h1>
      <p className="docs-lead">
        Accessible, token-driven pagination built with <code>.asapn-pagination</code> and{" "}
        <code>@asapn/react</code>. Supports controlled and uncontrolled page state, six visual
        variants, automatic ellipsis ranges, page-size selectors, item range summaries, and
        compound composition.
      </p>

      <h2 id="playground">Interactive Playground</h2>
      <p>
        Switch variants, sizes, first/last buttons, page-size controls, loading, and disabled
        states, then copy the React or HTML snippet.
      </p>
      <div className="docs-showcase-wrap">
        <PaginationPlayground />
      </div>

      <h2 id="variants">Visual Variants</h2>
      <p>
        Use <code>default</code>, <code>minimal</code>, <code>outlined</code>, <code>filled</code>,{" "}
        <code>rounded</code>, or <code>compact</code>.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Pagination defaultPage={3} totalPages={12} variant="default" />
        <Pagination defaultPage={3} totalPages={12} variant="minimal" />
        <Pagination defaultPage={3} totalPages={12} variant="outlined" />
        <Pagination defaultPage={3} totalPages={12} variant="filled" />
        <Pagination defaultPage={3} totalPages={12} variant="rounded" />
        <Pagination defaultPage={3} totalPages={12} variant="compact" />
      </div>

      <h2 id="sizes-and-ranges">Sizes, Sibling &amp; Boundary Counts</h2>
      <p>
        Configure <code>size</code> (<code>sm</code>, <code>md</code>, <code>lg</code>),{" "}
        <code>siblingCount</code>, and <code>boundaryCount</code> for large page counts.
      </p>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Pagination size="sm" defaultPage={10} totalPages={40} siblingCount={1} boundaryCount={1} />
        <Pagination size="md" defaultPage={10} totalPages={40} siblingCount={2} boundaryCount={1} />
        <Pagination
          size="lg"
          defaultPage={10}
          totalPages={40}
          siblingCount={1}
          boundaryCount={2}
          showFirstLast
        />
      </div>

      <h2 id="states">Disabled &amp; Loading States</h2>
      <div className="showcase-canvas showcase-canvas-col asapn-mt-4">
        <Pagination defaultPage={2} totalPages={8} disabled variant="outlined" />
        <Pagination defaultPage={2} totalPages={8} loading variant="filled" />
      </div>

      <h2 id="usage">Compound Usage</h2>
      <div className="docs-code">
        <div className="docs-code-top">
          REACT <span>tsx</span>
        </div>
        <code>{`import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationLink,
  PaginationEllipsis,
  PaginationNext,
} from "@asapn/react";

<Pagination page={currentPage} totalPages={20} onPageChange={setCurrentPage}>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink page={1} />
    </PaginationItem>
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink page={currentPage} />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext />
    </PaginationItem>
  </PaginationContent>
</Pagination>`}</code>
      </div>

      <h2 id="compound-preview">Live Compound Preview</h2>
      <div className="showcase-canvas asapn-mt-4">
        <Pagination defaultPage={5} totalPages={20} variant="outlined">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink page={1} />
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink page={5} />
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink page={20} />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </article>
  );
}
