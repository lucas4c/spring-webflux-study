import React from 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'user-register-form': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          loading?: boolean;
          'error-message'?: string;
          'success-message'?: string;
        },
        HTMLElement
      >;
      'user-login-form': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          loading?: boolean;
          'error-message'?: string;
        },
        HTMLElement
      >;
    }
  }
}