import axios from "axios";

const API = axios.create({
  baseURL: "http://192.168.100.210:3000"
});

export default API;