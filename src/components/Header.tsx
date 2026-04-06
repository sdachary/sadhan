import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link href="/" className="text-xl font-semibold text-gray-900">
              JobHunt
            </Link>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/" className="text-sm text-gray-600 hover:text-gray-900">
              Jobs
            </Link>
            <Link href="/applications" className="text-sm text-gray-600 hover:text-gray-900">
              Applications
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
