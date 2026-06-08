import { HiCheckCircle, HiExclamationCircle } from 'react-icons/hi2';

const AuthAlert = ({ type = 'error', children }) => {
    if (!children) return null;

    const isSuccess = type === 'success';

    return (
        <div
            className={`flex gap-3 p-4 rounded-xl text-sm border ${
                isSuccess
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-red-50 text-red-800 border-red-200'
            }`}
            role="alert"
        >
            {isSuccess ? (
                <HiCheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600" />
            ) : (
                <HiExclamationCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
            )}
            <span className="leading-relaxed">{children}</span>
        </div>
    );
};

export default AuthAlert;
