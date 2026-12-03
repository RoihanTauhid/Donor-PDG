import React from "react";

interface TableCardProps {
  titlePrimary: string;
  titleSecondary: string;
  onSearch?: (value: string) => void;
  searchPlaceholder?: string;
  actionButton?: React.ReactNode;
  children: React.ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
}

export default function TableCard({
  titlePrimary,
  titleSecondary,
  onSearch,
  searchPlaceholder = "Cari data...",
  actionButton,
  children,
  showBackButton,
  onBack,
}: TableCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-grey-light p-4 sm:p-6 md:p-8 min-w-0">
      
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-5 sm:mb-6 space-y-3 md:space-y-0">
        <div className="flex items-center space-x-3">
          {showBackButton && (
            <button 
              onClick={onBack}
              className="p-1 rounded-full bg-grey-dark text-white hover:bg-grey-dark/80 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6"/>
              </svg>
            </button>
          )}
          <h2 className="text-xl font-bold tracking-tight">
            <span className="text-grey-dark">{titlePrimary} </span>
            <span className="text-primary">{titleSecondary}</span>
          </h2>
        </div>
      </div>

      {/* Toolbar Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
        {/* Search */}
        {onSearch && (
          <div className="relative w-full max-w-sm">
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-grey-medium">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
            <input
              type="text"
              placeholder={searchPlaceholder}
              onChange={(e) => onSearch(e.target.value)}
              className="w-full rounded-md border border-grey-medium/50 py-2 pl-4 pr-10 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        )}

        {/* Action Button */}
        {actionButton && <div>{actionButton}</div>}
      </div>

      {/* Content / Table */}
      <div className="overflow-x-auto">
        {children}
      </div>
    </div>
  );
}
