import axios from "axios";


const api= axios.create({
    baseURL: import.meta.env.VITE_API_URL || (
        import.meta.env.DEV ? "http://localhost:3000" : "https://ai-job-hunt-zt1c.onrender.com"
    ),
    withCredentials:true
})
export async function register({ username, email, password }) {
  try {
    const response = await api.post(
      "/api/auth/register",
      {
        username,
        email,
        password,
      }
    );

    return response.data;
  } catch (err) {
    console.log(err);
  }
}

export async function login({ email, password }) {
  const response = await api.post(
    "/api/auth/login",
    {
      email,
      password,
    }
  );
  return response.data;
}

export async function logout() {
  try {
    const response = await api.get("/api/auth/logout");
  } catch (err) {
    console.log(err);
  }
}


export async function getMe(){
    try{
        const response= await api.get("/api/auth/get-me")

        return response.data
    }catch(err){
        console.log(err)
    }
}
