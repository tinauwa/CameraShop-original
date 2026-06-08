const AuthField = ({
    id,
    label,
    type = 'text',
    value,
    onChange,
    placeholder,
    required = true,
    autoComplete,
    readOnly = false,
    hint,
    error,
}) => (
    <div>
        <label htmlFor={id} className="auth-label">{label}</label>
        <input
            id={id}
            type={type}
            required={required}
            readOnly={readOnly}
            className={`auth-input ${readOnly ? 'auth-input-readonly' : ''} ${error ? 'auth-input-error' : ''}`}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            autoComplete={autoComplete}
        />
        {hint && !error && <p className="auth-hint">{hint}</p>}
        {error && <p className="auth-field-error">{error}</p>}
    </div>
);

export default AuthField;
