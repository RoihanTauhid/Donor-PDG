import React from "react";

export default function Header() {
  return (
    <header className="h-20 bg-white flex items-center justify-end px-8">
      <div className="flex items-center space-x-4">
        <div className="text-right">
          <p className="text-sm font-bold text-grey-dark leading-tight">Dr. Fadel Muhammad</p>
          <p className="text-xs text-grey-medium">Ahli THT</p>
        </div>
        <div className="h-10 w-10 rounded-full bg-grey-medium/20 overflow-hidden border-2 border-primary/20">
          {/* Avatar Placeholder */}
          <img 
            src="https://api.dicebear.com/9.x/avataaars/svg?seed=Fadel" 
            alt="Dr. Fadel Muhammad" 
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </header>
  );
}
