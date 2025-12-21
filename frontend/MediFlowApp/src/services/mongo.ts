import axios from 'axios';

export const loginMongo = async (email: string, password: string, token: string) => {
  const res = await axios.post('https://172.16.24.191:3000/api/v1/auth/login', { email, password, firebaseToken: token });
  return res.data.data.user;
};

export const registerMongo = async (userData: any, token: string) => {
  const res = await axios.post('https://172.16.24.191:3000/api/v1/auth/register', { ...userData, firebaseToken: token });
  return res.data.data.user;
};
