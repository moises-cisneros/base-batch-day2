"use client";

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

// Cargar FundButton dinámicamente
const FundButton = dynamic(() => import('@coinbase/onchainkit/fund').then(mod => mod.FundButton), { ssr: false });

/**
 * Componente standalone de FundButton para usar en cualquier parte de la app
 * Requiere que OnchainKitProvider tenga configurado el projectId
 */
export default function FundButtonComponent() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return <div style={{ width: 120, height: 40 }} />;

    return <FundButton />;
}
