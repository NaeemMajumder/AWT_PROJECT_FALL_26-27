import SiteLayout from "./(site)/layout";
import NotFound from "./(site)/not-found";

/** For addresses that match no page at all */
export default function RootNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}
