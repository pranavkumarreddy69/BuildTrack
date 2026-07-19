import React from 'react';

const Button = ({
  children,
  variant = 'primary', // primary | secondary | destructive
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) => {
  const baseStyle = 'btn-glass';
  
  let variantStyle = 'btn-glass-primary';
  if (variant === 'secondary') {
    variantStyle = 'btn-glass-secondary';
  } else if (variant === 'destructive') {
    variantStyle = 'btn-glass-destructive';
  }

  return (
    <button
      type={type}
      disabled={disabled}
      className={`
        ${baseStyle} 
        ${variantStyle} 
        px-4 py-2 
        ${disabled ? 'opacity-50 cursor-not-allowed transform-none hover:translate-y-0' : ''} 
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
