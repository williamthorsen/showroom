'use client';

import {
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { EyeIcon } from './EyeIcon.tsx';

export interface PasswordFieldProps extends Omit<ComponentProps<'input'>, 'type'> {
  /** The field's visible label. */
  label?: string | undefined;
  /** Helper text under the input, such as a length requirement, which names it as the input's description. */
  description?: ReactNode;
}

const TOGGLE_LABEL = 'Show password';

/**
 * A labelled password input with an icon toggle at its trailing edge that shows the password as plain text. The
 * password is hidden on load and again whenever the input's form submits.
 */
export function PasswordField({
  label = 'Password',
  description,
  name = 'password',
  autoComplete = 'current-password',
  className,
  id,
  ref,
  'aria-describedby': ariaDescribedBy,
  ...inputProps
}: PasswordFieldProps): ReactElement {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const tooltipId = useId();
  const descriptionId = useId();
  const hasDescription = description !== undefined && description !== null;
  const describedBy = [ariaDescribedBy, hasDescription ? descriptionId : undefined].filter(Boolean).join(' ');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isShown, setIsShown] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const setInput = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  useEffect(() => {
    const form = inputRef.current?.form;
    if (form === null || form === undefined) return;
    function hidePassword(): void {
      setIsShown(false);
    }
    form.addEventListener('submit', hidePassword);
    return () => form.removeEventListener('submit', hidePassword);
  }, []);

  // A dismissal by Escape lasts until both the pointer and the focus have left, per WCAG SC 1.4.13.
  useEffect(() => {
    if (!isHovered && !isFocused) setIsDismissed(false);
  }, [isFocused, isHovered]);

  const isTooltipVisible = (isHovered || isFocused) && !isDismissed;

  return (
    <div className="sign-in-field">
      <label className="sign-in-label" htmlFor={inputId}>
        {label}
      </label>
      <div className="sign-in-password">
        <input
          {...inputProps}
          ref={setInput}
          id={inputId}
          className={className === undefined ? 'sign-in-input' : `sign-in-input ${className}`}
          type={isShown ? 'text' : 'password'}
          name={name}
          autoComplete={autoComplete}
          aria-describedby={describedBy === '' ? undefined : describedBy}
        />
        <span
          className="sign-in-toggle-anchor"
          onPointerEnter={() => setIsHovered(true)}
          onPointerLeave={() => setIsHovered(false)}
        >
          <button
            type="button"
            className="sign-in-toggle"
            aria-controls={inputId}
            aria-labelledby={tooltipId}
            aria-pressed={isShown}
            onClick={() => setIsShown((current) => !current)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && isTooltipVisible) setIsDismissed(true);
            }}
          >
            <EyeIcon isSlashed={isShown} />
          </button>
          <span id={tooltipId} role="tooltip" className="sign-in-tooltip" hidden={!isTooltipVisible}>
            {TOGGLE_LABEL}
          </span>
        </span>
      </div>
      {hasDescription && (
        <p id={descriptionId} className="sign-in-description">
          {description}
        </p>
      )}
    </div>
  );
}

// region | Helpers

/** Passes a node to a ref supplied by the consumer, whether it is a callback or an object. */
function assignRef<T>(ref: Ref<T> | undefined, node: T | null): void {
  if (typeof ref === 'function') {
    ref(node);
  } else if (ref !== null && ref !== undefined) {
    ref.current = node;
  }
}

// endregion | Helpers
