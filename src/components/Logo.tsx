import Link from 'next/link';

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center space-x-2">
      <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-blue-600 to-violet-500 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">
        A
      </div>
      <span className="heading-font text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
        AURA
      </span>
    </Link>
  );
}
