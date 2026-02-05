'use client';

export default function PageContainer({ children, className = '' }) {
  return (
    <main className={`flex-1 pb-20 ${className}`}>
      <div className="max-w-lg mx-auto px-4 py-4">
        {children}
      </div>
    </main>
  );
}
