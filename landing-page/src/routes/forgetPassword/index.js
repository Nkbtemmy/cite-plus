;
import { Link } from 'preact-router/match';
import style from './style.module.scss';
import { useState } from 'preact/hooks';
import { useAuth } from '../context/AuthContext';

// Note: `user` comes from the URL, courtesy of our router

const ForgetPassword = ({ }) => {
    const { resetPassword } = useAuth()
    const [email, setEmail] = useState('')
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e) {
        e.preventDefault()

        try {
            setMessage("")
            setError("")
            setLoading(true)
            await resetPassword(email)
            setMessage("Check your inbox for further instructions")
        } catch {
            setError("Failed to reset password, Check your email and try again")
        }

        setLoading(false)
    }


    return (
        <div class={style.login}>
            <div class={style.loginContainer}>
                <div class={style.loginHeader}>
                    <h2>Forgot Password?</h2>
                    <p>Please enter your registered email address. We'll send you a reset link.</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div class={style.textField}>
                        <label>Email Address</label>
                        <input
                            required
                            type="email"
                            value={email}
                            onInput={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                        />
                    </div>

                    {error && <div class={style.errorMsg}>{error}</div>}
                    {message && <div class={style.successMsg}>{message}</div>}

                    <div class={style.buttonHolder}>
                        <button type="submit" disabled={loading}>
                            {loading ? 'Sending...' : 'Reset Password'}
                        </button>
                    </div>
                </form>
                <div class={style.otherLinks}>
                    <div>
                        <span>Remember your password? </span>
                        <Link href="/login">Sign In</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ForgetPassword;
