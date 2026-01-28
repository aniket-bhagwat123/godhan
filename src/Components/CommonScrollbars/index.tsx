import React from 'react';
import './scrollbar.css';

interface CommonScrollbarsProps {
  className?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  customStyle?: React.CSSProperties;
}

const CommonScrollbars: React.FC<CommonScrollbarsProps> = ({ children, style, customStyle, className }) => {
  const heightValue = customStyle?.height || `calc(100vh - ${Number(style?.height || 57)}px - 48px)`;

  return (
    <div
      className={`float-left w-full relative overflow-auto custom-scrollbar ${className || ''}`}
      style={{
        ...style,
        height: heightValue,
      }}
    >
      {children}
    </div>
  );
};

export default CommonScrollbars;
