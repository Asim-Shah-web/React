import { redirect } from "react-router-dom";

export function getAuthToken(){
    const token=localStorage.getItem('token');
    return token;
}
export const loader=function(){
    return getAuthToken();
}
export function checkAuthLoader(){
    const token = getAuthToken();
    if(!token){
        redirect('/auth');
    }
    return null;
}