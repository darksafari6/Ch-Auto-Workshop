import React from 'react';
export function Button({href,variant='primary',className='',children,...props}) {
  const classes=`ui-button ui-button--${variant} ${className}`.trim();
  return href ? <a className={classes} href={href} {...props}>{children}</a> : <button className={classes} {...props}>{children}</button>;
}
