;
import { Link } from 'preact-router/match';
import style from './style.module.scss';
import { useRef, useState } from 'preact/hooks';
import { useAuth } from '../context/AuthContext';

// Note: `user` comes from the URL, courtesy of our router

const ForgetPassword = ({ }) => {
    const emailRef = useRef()
    const { resetPassword } = useAuth()
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e) {
        e.preventDefault()

        try {
            setMessage("")
            setError("")
            setLoading(true)
            await resetPassword(emailRef.current.value)
            setMessage("Check your inbox for further instructions")
        } catch {
            setError("Failed to reset password, Check your email and try again")
        }

        setLoading(false)
    }


    return (
        <div class={style.login}>
            <div class={style.loginContainer}>
                <div class={style.forgetMessage}>
                    <h2>Forgot Password?</h2>
                    <p>Please enter your registered email address we will get back to you With the reset password link and confirmation email, thanks.</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div class={style.textField}>
                        <label>Email</label>
                        <input required name="email" type="text" ref={emailRef} placeholder="Enter your Email" />
                    </div>

                    <div class={style.buttonHolder}>
                        <button onClick={handleSubmit} type="submit">
                            {loading === true ? "Loading..." : "Reset Password"}
                        </button>
                    </div>
                    {error && <span>{error}</span>}
                    {message && <span>{message}</span>}

                </form>
                <div class={style.otherLinks}>
                    <div>
                        <span>You have an account?</span> <Link href="/login">Sign in</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ForgetPassword;
