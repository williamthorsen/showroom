import { type ReactElement, type ReactNode, useId } from 'react';

/** Overrides for the identifier field, each of which replaces one default of the email field. */
export type SignInIdentifier = Partial<{
  label: string;
  name: string;
  type: 'email' | 'tel' | 'text';
}>;

export interface IdentifierFieldProps {
  identifier?: SignInIdentifier | undefined;
  /** Helper text under the input, which names it as the input's description. */
  description?: ReactNode;
}

const DEFAULT_IDENTIFIER: Required<SignInIdentifier> = { label: 'Email', name: 'email', type: 'email' };

/** A labelled, required input for the account's identifier, an email address unless overridden. */
export function IdentifierField({ identifier, description }: IdentifierFieldProps): ReactElement {
  const inputId = useId();
  const descriptionId = useId();
  const field = { ...DEFAULT_IDENTIFIER, ...identifier };
  const hasDescription = description !== undefined && description !== null;

  return (
    <div className="sign-in-field">
      <label className="sign-in-label" htmlFor={inputId}>
        {field.label}
      </label>
      <input
        id={inputId}
        className="sign-in-input"
        type={field.type}
        name={field.name}
        autoComplete="username"
        aria-describedby={hasDescription ? descriptionId : undefined}
        required
      />
      {hasDescription && (
        <p id={descriptionId} className="sign-in-description">
          {description}
        </p>
      )}
    </div>
  );
}
