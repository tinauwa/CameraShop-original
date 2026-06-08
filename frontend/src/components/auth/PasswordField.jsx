import { useState } from 'react';
import { HiEye, HiEyeSlash } from 'react-icons/hi2';

const PasswordField = ({
    id,
    label,
    value,
    onChange,
    placeholder,
    required = true,
    autoComplete,
    hint,
    error,
}) => {
    const [visible, setVisible] = useState(false);

    return (
        <div>
            {label ? <label htmlFor={id} className="auth-label">{label}</label> : null}
            <div className="relative">
                <input
                    id={id}
                    type={visible ? 'text' : 'password'}
                    required={required}
                    className={`auth-input pr-11 ${error ? 'auth-input-error' : ''}`}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                />
                <button
                    type="button"
                    onClick={() => setVisible((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-md transition-colors"
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                >
                    {visible ? <HiEyeSlash className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
                </button>
            </div>
            {hint && !error && <p className="auth-hint">{hint}</p>}
            {error && <p className="auth-field-error">{error}</p>}
        </div>
    );
};

export default PasswordField;
