import { redirect } from 'react-router-dom';
import AuthForm from '../components/AuthForm';

function AuthenticationPage() {
  return <AuthForm />;
}

export default AuthenticationPage;


export async function action(request){

  const mode=new URL(request.url).searchParams || 'login';
  if(mode!== 'login' || mode!== 'signup'){
    throw new Response(JSON.stringify({message:'Unsupported mode'}),{status:422})
  }
 const form_data=await request.formData();
 const data={
  email: form_data.get('email'),
  password: form_data.get('password'),
 }
  const response = await fetch('http://localhost:8080/'+mode,{
    method: 'POST',
    headers:{
      'Content-Type':'application/json',
    },
    body: JSON.stringify(data),
  });

  if(response.status===401 || response.status===422){
    return response;
  }

  if(!response.ok){
    throw new Response(JSON.stringify({message :'Could not authenticate user.'},{status: 500}));
  }

// manage tokens
const resData=await response.json();
const token =resData.token;
localStorage.setItem('token',token);
  return redirect('/');

}


