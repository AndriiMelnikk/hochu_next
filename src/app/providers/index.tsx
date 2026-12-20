'use client';

import { AuthProvider } from '@/entities/auth/hooks/useAuth';
import { SessionProvider } from 'next-auth/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { createQueryClient } from '@shared/api/queryClient';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Toaster } from 'sonner';
import { LinguiProvider } from './LinguiProvider';
import { ClientErrorReporter } from './ClientErrorReporter';
import type { Locale } from '@/locales/locale';
import type { Messages } from '@lingui/core';

type ProvidersProps = {
  children: ReactNode;
  locale: Locale;
  messages: Messages;
};

export function Providers({ children, locale, messages }: ProvidersProps) {
  const [queryClient] = useState(createQueryClient);

  return (
    <SessionProvider>
      <LinguiProvider locale={locale} messages={messages}>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            {children}
            <ClientErrorReporter />
            {/* offset: під липким хедером (h-16), щоб тост не перекривав навігацію */}
            <Toaster position="top-right" offset={80} richColors closeButton />
          </AuthProvider>
        </QueryClientProvider>
      </LinguiProvider>
    </SessionProvider>
  );
}
