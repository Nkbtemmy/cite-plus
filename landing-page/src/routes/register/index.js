;
import { Link } from 'preact-router/match';
import style from './style.module.scss';
// import { LoginHelper } from '../../helper/login'
import { useRef, useState } from 'preact/hooks';
import { route } from 'preact-router';
import { useAuth } from '../context/AuthContext';

// Note: `user` comes from the URL, courtesy of our router

const Register = ({ }) => {



    const emailRef = useRef()
    const passwordRef = useRef()
    const passwordConfirmRef = useRef()
    const usernameRef = useRef()
    const { signup, trySignInWithGoogle } = useAuth()
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e) {
        e.preventDefault()

        if (passwordRef.current.value !== passwordConfirmRef.current.value) {
            return setError("Passwords do not match")
        }

        try {
            setError("")
            setLoading(true)
            await signup(emailRef.current.value, passwordRef.current.value, usernameRef.current.value)
            route("/")
        } catch {
            setError("Failed to create an account")
        }

        setLoading(false)
    }


    return (
        <div class={style.login}>
            <div class={style.loginContainer}>
                <form onSubmit={handleSubmit}>
                    <div class={style.textField}>
                        <label>Email</label>
                        <input type="text" placeholder="Enter your Email" ref={emailRef} />
                    </div>
                    <div class={style.textField}>
                        <label>Username</label>
                        <input type="text" placeholder="Enter username" ref={usernameRef} />
                    </div>
                    <div class={style.textField}>
                        <label>Password</label>
                        <input type="password" placeholder="Type your password" ref={passwordRef} />
                    </div>
                    <div class={style.textField}>
                        <label>Confirm Password</label>
                        <input type="password" placeholder="Re-type your password" ref={passwordConfirmRef} />
                    </div>
                    <div class={style.buttonHolder}>
                        <button onClick={handleSubmit}>
                            {loading === true ? "Loading..." : "Signup"}
                        </button>
                    </div>
                    {error && <span>{error}</span>}

                </form>
                <div class={style.signWithGoogleHolder}>
                    <button onClick={trySignInWithGoogle}>
                        <img src="https://img.icons8.com/fluent/48/000000/google-logo.png" alt="google icon" />
                        <span>
                            SING UP WITH GOOGLE
                        </span>
                    </button>
                </div>
                <div class={style.otherLinks}>
                    <Link href="/forgetpassword">Forgot password?</Link>
                    <div>
                        <span>Have an account?</span> <Link href="/login">Login</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;
