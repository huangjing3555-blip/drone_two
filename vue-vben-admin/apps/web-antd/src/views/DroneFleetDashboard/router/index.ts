import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../components/Dashboard.vue'
import TaskManagement from '../components/TaskManagement.vue'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard
  },
  {
    path: '/tasks',
    name: 'TaskManagement',
    component: TaskManagement
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router 