import axios from "axios";

const API = axios.create({
  baseURL: "http://192.168.106.109:3000"
});

export default API;