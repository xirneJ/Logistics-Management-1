import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import '@/styles/variables.css'
import '@/styles/global.css'
import '@/styles/element-theme.css'

import App from './App.vue'
import router, { prefetchViews } from './router'

const app = createApp(App)

// 注册全部 Element Plus 图标（模拟数据中以字符串引用图标名）
Object.entries(ElementPlusIconsVue).forEach(([key, component]) => {
  app.component(key, component)
})

app.use(createPinia())
app.use(router)
app.use(ElementPlus, { locale: zhCn })

app.mount('#app')

// 首屏渲染完成后空闲预取全部页面模块，后续点击菜单即时切换
prefetchViews()
