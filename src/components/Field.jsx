/** Reusable controlled input with a label and validation message.
 *  `as` can be "input" or "textarea". Other props (including ref) pass through. */
export default function Field({ label, name, error, as: Control = "input", ...rest }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <Control id={name} name={name} aria-invalid={Boolean(error)} {...rest} />
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
