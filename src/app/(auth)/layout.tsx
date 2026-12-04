export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen signal-backdrop flex items-center justify-center px-4 py-10">
      {children}
    </div>
  );
}
