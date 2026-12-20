import ChurchHeader from "@/components/ChurchHeader";
import ChurchFooter from "@/components/ChurchFooter";
import { getSiteSettings } from "@/lib/site-settings";

export default async function FrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Fetch the church settings once here (server) and pass down — ChurchHeader is
  // a client component and cannot fetch, ChurchFooter avoids a second round-trip.
  const settings = await getSiteSettings();

  return (
    <>
      {/* Skip-link — first focusable element, lets keyboard users jump past the header */}
      <a
        href="#main-content"
        className="fixed top-3 left-3 z-[2000] -translate-y-[200%] focus:translate-y-0 bg-white text-gray-800 px-4 py-2 rounded shadow-lg"
      >
        Перейти до вмісту
      </a>
      <ChurchHeader settings={settings} />
      {/* Top bar (44px) + header: logo (56px) / desktop nav (96px) + vertical padding (24px). */}
      <main id="main-content" tabIndex={-1} className="pt-[124px] lg:pt-[164px]">
        {children}
      </main>
      <ChurchFooter settings={settings} />
    </>
  );
}
