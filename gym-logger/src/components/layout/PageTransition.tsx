"use client";

import { ReactNode } from "react";

// Tab order determines slide direction
const TABS = ['/', '/templates', '/movements', '/history', '/settings'];

interface PageTransitionProps {
  children: React.ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  // Simple implementation: wait for router, but framer motion handles this better.
  // We'll just define the layout transition container here.

  return (
    <div className="animate-fade-in">
      {children}
    </div>
  );
}
