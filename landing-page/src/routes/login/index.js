;
import { Link } from 'preact-router/match';
import style from './style.module.scss';
import { useAuth } from '../context/AuthContext';
import { route } from 'preact-router';
import { useRef, useState } from 'preact/hooks';

const Login = ({ }) => {
    const emailRef = useRef();
    const passwordRef = useRef();
    const { login, trySignInWithGoogle } = useAuth()
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault()

        try {
            setError("")
            setLoading(true)
            await login.login(emailRef.current.value, passwordRef.current.value)
            route("/")
        } catch {
            setError("Failed to log in")
        }

        setLoading(false)
    }


    return (
        <div class={style.login}>
            <div class={style.loginContainer}>
                <form onSubmit={handleSubmit} >
                    <div class={style.textField}>
                        <label>Email</label>
                        <input required name="email" type="text" ref={emailRef} placeholder="Enter your Email" />
                    </div>
                    <div class={style.textField}>
                        <label>Password</label>
                        <input required name="password" type="password" ref={passwordRef} placeholder="Type your password" />
                    </div>
                    <div class={style.buttonHolder}>
                        <button onClick={handleSubmit} type="submit">
                            {loading === true ? "Loading..." : "Login"}
                        </button>
                    </div>
                    {error && <span>{error}</span>}

                </form>
                <div class={style.signWithGoogleHolder}>
                    <button onClick={trySignInWithGoogle}>
                        <img src="https://img.icons8.com/fluent/48/000000/google-logo.png" alt="google icon" />
                        <span>
                            SING IN WITH GOOGLE
                        </span>
                    </button>
                </div>
                <div class={style.otherLinks}>
                    <Link href="/forgetpassword">Forgot password?</Link>
                    <div>
                        <span>Don’t have an account?</span> <Link href="/register">SignUp</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
