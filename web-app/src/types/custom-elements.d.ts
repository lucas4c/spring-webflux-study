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
      'listing-form': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          loading?: boolean;
          'error-message'?: string;
        },
        HTMLElement
      >;
      'listing-card': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
      'listing-list': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          loading?: boolean;
        },
        HTMLElement
      >;
      'listing-detail': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          loading?: boolean;
          'error-message'?: string;
        },
        HTMLElement
      >;
    }
  }
}