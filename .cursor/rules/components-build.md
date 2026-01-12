## 业务组件生成规则

## 技术要求

1. React 19、TailwindCSS 4、TypeScript、NextJS 16
2. shadcn-ui

## 编写规范

2. 组件编写为展示组件，除了组件内部自己的 ui state，其他的一切通过 props 接收数据，抛出事件
3. 文件名采用 kebab-case 命名方式
4. 组件和函数使用 PascalCase 命名
5. props 和变量使用 camelCase 命名
6. 代码需要适当的注释说明

## 文件结构要求

对于简单组件，直接生成一个组件文件即可

对于复杂组件，需生成组件目录

1. `[component-name]/[component-name].tsx` - 主组件文件
   - 使用函数式组件
   - 从 types.ts 导入类型定义
   - 实现组件的 UI 和交互逻辑
2. `[component-name]/types.ts` - 类型定义文件
   - 定义组件的 props 接口
   - 定义组件内部使用的类型
3. `[component-name]/helpers.ts` - 工具函数文件
   - 抽离可复用的业务逻辑
   - 纯函数实现，不包含副作用
4. `[component-name]/index.ts` - 导出文件
   - 导出主组件
   - 导出相关类型定义
5. `[component-name]/[components]/xxx.tsx` - 可选，复杂组件的子组件
