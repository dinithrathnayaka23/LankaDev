import { useId, type JSX } from "react";
import { useLanguageSwitcher } from "./hooks.js";

/** Props for {@link LanguageSwitcher}. */
export interface LanguageSwitcherProps {
  /** Visible label text and the select's accessible name. Default `"Language"`. */
  label?: string;
  /** Class name for the wrapping `<div>`. No styles are included. */
  className?: string;
}

/**
 * Unstyled language switcher: a `<label>` and a native `<select>` with one `<option lang="…">` per
 * configured locale, labelled in its own script (English, සිංහල, தமிழ்).
 * For custom markup use {@link useLanguageSwitcher}.
 *
 * @throws {LankaProviderMissingError} Outside a {@link LankaProvider}.
 *
 * @example
 * ```tsx
 * <LanguageSwitcher label="භාෂාව / மொழி / Language" className="lang-switcher" />
 * ```
 */
export function LanguageSwitcher({
  label = "Language",
  className,
}: LanguageSwitcherProps): JSX.Element {
  const id = useId();
  const { options, getSelectProps } = useLanguageSwitcher();
  return (
    <div className={className}>
      <label htmlFor={id}>{label}</label>
      <select id={id} {...getSelectProps()}>
        {options.map((option) => (
          <option key={option.value} value={option.value} lang={option.lang}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
