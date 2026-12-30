// The redesign's workshop: prototypes to compare, never for search engines.
export const metadata = {
  robots: { index: false, follow: false },
};

/** `data-lab` says that this is not the site: the notice of what is measured does not come here (`encuentro/notice/Notice.module.css`). */
export default function LabLayout({ children }) {
  return <div data-lab="">{children}</div>;
}
