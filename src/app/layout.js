import "./globals.css";
import AuthButton from "../components/AuthButton";

export const metadata = {
  title: "Smart Bookmarks",
  description: "Simple personal bookmark manager",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-50 antialiased">
        <div className="min-h-screen flex flex-col">
          <header className="border-b border-slate-800">
            <div className="mx-auto max-w-3xl px-4 py-4 flex items-center justify-between">
              <h1 className="text-lg font-semibold">Smart Bookmarks</h1>
              <AuthButton />
            </div>
          </header>
          <main className="flex-1 mx-auto max-w-3xl px-4 py-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
