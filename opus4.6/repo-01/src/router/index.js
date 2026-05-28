import { createRouter, createWebHistory } from "vue-router";

// 路由表：定义路径与页面组件的映射关系，组件均使用懒加载以优化首屏性能
const routes = [
  {
    path: "/",
    redirect: "/hwlrjsq", // 根路径重定向到货物利润计算器
  },
  {
    path: "/hwlrjsq",
    name: "hwlrjsq",
    component: () => import("@/viwe/hwlrjsq/index.vue"), // 货物利润计算器
  },
];

// 创建路由实例，使用 HTML5 History 模式（无 # 号的干净 URL）
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
