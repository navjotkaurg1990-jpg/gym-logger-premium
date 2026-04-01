"use client";

import React, { ReactNode } from 'react';

export function StaggeredList({ children }: { children: ReactNode[] | ReactNode }) {
  const items = React.Children.toArray(children);

  return (
    <div className="space-y-4">
      {items.map((child, index) => (
        <div 
          key={index} 
          className="animate-stagger-in" 
          style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
