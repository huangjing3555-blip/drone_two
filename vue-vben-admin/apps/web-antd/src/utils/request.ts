import axios from 'axios'
import { ElMessage } from 'element-plus'

// 创建 axios 实例
const request = axios.create({
  baseURL: '/api', // 根据实际后端配置修改
  timeout: 10000
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 可在此加入 token 逻辑
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    ElMessage.error(error?.response?.data?.message || '请求出错')
    return Promise.reject(error)
  }
)

export default request
