import { createRouter, createWebHashHistory } from 'vue-router'

export const LAYOUT_ASSETS = () => import('@/layouts/assets/index.vue');

const router = createRouter({
  history: createWebHashHistory(), // hash模式：createWebHashHistory，history模式：createWebHistory
  routes: [
    {
      path: '/',
      redirect: '/subjectInfo'
    },
    {
      path: '/home',
      name: 'home',
      meta:{breadcrumbsName:'首页'},
      component: () => import('../views/home/index.vue')
    },
    {
      path: '/login',
      name: 'login',
      component: () => import(/* webpackChunkName: "login" */ '../views/Login.vue')
    },
    // {
    //   path: '/overview',
    //   name: 'overview',
    //   meta:{breadcrumbsName:'统计概览'},
    //   component: () => import('../views/overview/index.vue')
    // },
    {
      path: '/monitoring',
      name: 'monitoring',
      meta:{breadcrumbsName:'监测业务'},
      component: () => import('../views/monitoring/index.vue')
    },
    {
      path: '/monitoring-dashboard',
      name: 'monitoringDashboard',
      meta:{breadcrumbsName:'监测业务'},
      component: () => import('../views/monitoringDashboard/index.vue')
    },
    {
      path: '/subjectInfo',
      name: 'subjectInfo',
      meta: { breadcrumbsName: '主体信息', standaloneDashboard: true },
      component: () => import('../views/subjectInfo/index.vue')
    },
    {
      path: '/businessInfo',
      name: 'businessInfo',
      meta: { breadcrumbsName: '业务信息', standaloneDashboard: true },
      component: () => import('../views/businessInfo/index.vue')
    },
    {
      path: '/sharedInfo',
      name: 'sharedInfo',
      meta: { breadcrumbsName: '共享信息', standaloneDashboard: true },
      component: () => import('../views/sharedInfo/index.vue')
    },
    {
      path: '/dataAnalysis',
      name: 'dataAnalysis',
      meta:{breadcrumbsName:'数据分析'},
      component: () => import('../views/dataAnalysis/index.vue')
    },
    {
      path: '/regulatory',
      name: 'regulatory',
      meta:{breadcrumbsName:'监管业务'},
      component: () => import('../views/regulatory/index.vue')
    },
    {
      path: '/regulatory/legacy',
      name: 'regulatoryLegacy',
      meta: { breadcrumbsName: '监管业务' },
      component: () => import('../views/regulatory/legacy.vue')
    },
    {
      path: '/enforcement',
      name: 'enforcement',
      meta: { breadcrumbsName: '执法业务' },
      component: () => import('../views/enforcement/index.vue')
    },
    {
      path: '/assets',
      name: 'assets',
      // meta:{breadcrumbsName:'资产管理1'},
      component: LAYOUT_ASSETS,
      redirect: '/assets/government',
      children: [
        {
          "name": "government",
          "path": "/assets/government",
          "component": () => import("@/views/assets/government/index.vue"),
           meta:{breadcrumbsName:'资产管理'},
        },
        {
          "name": "govDetail",
          "path": "/assets/government/detail",
          "component": () => import("@/views/assets/government/detail.vue"),
           meta:{breadcrumbsName:'资产管理'},
        },
        {
          "name": "company",
          "path": "/assets/company",
          "component": () => import("@/views/assets/company/index.vue"),
           meta:{breadcrumbsName:'资产管理'},
        },
        {
          "name": "companyDetail",
          "path": "/assets/company/detail",
          "component": () => import("@/views/assets/company/detail.vue"),
           meta:{breadcrumbsName:'资产管理'},
        },
        {
          "name": "person",
          "path": "/assets/person",
          "component": () => import("@/views/assets/person/index.vue"),
           meta:{breadcrumbsName:'资产管理'},
        },
        {
          "name": "personDetail",
          "path": "/assets/person/detail",
          "component": () => import("@/views/assets/person/detail.vue"),
           meta:{breadcrumbsName:'资产管理'},
        }
      ],
    },
    {
      path: '/sysUser',
      name: 'sysUser',
      meta:{breadcrumbsName:'用户管理'},
      component: () => import(/* webpackChunkName: "vipmanage" */ '../views/sysUser/index.vue')
    },
    {
      path: '/weightManage',
      name: 'weightManage',
      meta:{breadcrumbsName:'权重管理'},
      component: () => import(/* webpackChunkName: "vipmanage" */ '../views/weightManage/index.vue')
    }
  ]
})

export function isMockEnabled() {
  return router.currentRoute.value.query.mock === '1'
}

router.beforeEach((to, from) => {
  if (from.query.mock === '1' && to.path !== from.path && to.query.mock === undefined) {
    return { path: to.path, query: { ...to.query, mock: '1' }, hash: to.hash }
  }
})

export default router
