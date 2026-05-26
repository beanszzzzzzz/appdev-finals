import React from 'react';
import NotificationBanner from './NotificationBanner';

interface Props {
    children: React.ReactNode;
}

export default function NotificationProvider({ children }: Props) {
    return (
        <>
            {children}
            <NotificationBanner />
        </>
    );
}
