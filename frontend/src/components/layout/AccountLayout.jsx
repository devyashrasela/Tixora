import TopBar from "./TopBar.jsx";
import Footer from "./Footer.jsx";
import AccountSidebar from "./AccountSidebar.jsx";

export default function AccountLayout({ title, action, children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <AccountSidebar />
          </div>
          <section className="space-y-6 lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {title}
              </h1>
              {action}
            </div>
            {children}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
