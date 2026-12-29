import React,{useState} from 'react'
import "../auth.form.scss"
import { useNavigate,Link} from 'react-router'
import { useAuth } from '../hooks/useAuth'
const Login = () => {


    const {loading,handleLogin}=useAuth()
    const navigate=useNavigate()





    const [email,setEmail]=useState("")
    const [password,setPassword]=useState("")
    const [error,setError]=useState("")





    const handlesubmit= async (e)=>{
        e.preventDefault()
        setError("")
        try {
            await handleLogin({email,password})
            navigate('/')
        } catch (err) {
            setError(err.response?.data?.message || "Login failed. Please check your credentials and try again.")
        }
    }


    if(loading){
        return (<main> <h1>Loading.......</h1></main>)
    }


  return (
<main>
    <div className="form-container">
        <h1>Login</h1>

        <form onSubmit={handlesubmit} >
            {error && <p className="auth-error" role="alert">{error}</p>}
            <div className="input-group">
                <label htmlFor="Email">Email</label>
                <input onChange={(e)=>setEmail(e.target.value)} type="email" id='email' placeholder='Enter email address' />
            </div>

            <div className="input-group">
                <label htmlFor="password">Password</label>
                <input onChange={(e)=>setPassword(e.target.value)} type="password" id='password' placeholder='Enter email password' />
            </div> 
            <button className='button primary-button'> Login</button>
        </form>

        <p>Dont have an account? <Link to={"/register"}> Register</Link></p>
    </div>
</main>
)
}

export default Login