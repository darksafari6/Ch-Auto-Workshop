import React from 'react';
export function GlassCard({as:Tag='div',className='',children,...props}) {return <Tag className={`glass-panel glass-card ${className}`} {...props}>{children}</Tag>;}
