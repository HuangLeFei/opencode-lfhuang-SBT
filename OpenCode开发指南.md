# OpenCode 项目开发实战指南

本指南通过完整的项目实例，手把手教你如何使用 OpenCode 从零开始开发项目。适合编程小白快速上手。

## 安装 OpenCode

```bash
# 快速安装
curl -fsSL https://opencode.ai/install | bash

# 验证安装
opencode --version
```

---

## 实战案例1：开发一个待办事项 Web 应用

### 第1步：创建项目目录和启动 OpenCode

```bash
# 创建项目目录
mkdir todo-app
cd todo-app

# 启动 OpenCode
opencode
```

### 第2步：项目初始化

**与 OpenCode 对话：**

```
用户：帮我创建一个待办事项 Web 应用，使用 React + TypeScript
```

**OpenCode 会执行以下操作：**

1. 创建 `package.json` 文件
2. 安装 React 和 TypeScript 依赖
3. 创建基本的项目结构
4. 配置 TypeScript 和构建工具

### 第3步：创建基本组件结构

**继续对话：**

```
用户：创建应用的基本组件，包括：
1. TodoList 组件 - 显示待办事项列表
2. TodoItem 组件 - 单个待办事项
3. AddTodo 组件 - 添加新待办事项
4. App.tsx - 主应用组件
```

**OpenCode 生成的文件：**

```typescript
// src/components/TodoList.tsx
import React from 'react';
import TodoItem from './TodoItem';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

const TodoList: React.FC<TodoListProps> = ({ todos, onToggle, onDelete }) => {
  return (
    <div className="todo-list">
      {todos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={() => onToggle(todo.id)}
          onDelete={() => onDelete(todo.id)}
        />
      ))}
    </div>
  );
};

export default TodoList;
```

### 第4步：实现状态管理

**对话：**

```
用户：使用 useState hook 实现待办事项的状态管理，包括添加、删除、标记完成功能
```

**OpenCode 修改 App.tsx：**

```typescript
import React, { useState } from 'react';
import TodoList from './components/TodoList';
import AddTodo from './components/AddTodo';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [nextId, setNextId] = useState(1);

  const addTodo = (text: string) => {
    setTodos([...todos, { id: nextId, text, completed: false }]);
    setNextId(nextId + 1);
  };

  const toggleTodo = (id: number) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  return (
    <div className="app">
      <h1>待办事项</h1>
      <AddTodo onAdd={addTodo} />
      <TodoList
        todos={todos}
        onToggle={toggleTodo}
        onDelete={deleteTodo}
      />
    </div>
  );
};

export default App;
```

### 第5步：添加样式

**对话：**

```
用户：为应用添加美观的 CSS 样式，包括：
1. 现代化的设计
2. 响应式布局
3. 动画效果
4. 完成/未完成状态的视觉区分
```

**OpenCode 创建 CSS 文件：**

```css
/* src/App.css */
.app {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
  font-family:
    -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.todo-list {
  list-style: none;
  padding: 0;
}

.todo-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin: 8px 0;
  background: #f8f9fa;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.todo-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.todo-item.completed .todo-text {
  text-decoration: line-through;
  opacity: 0.6;
}
```

### 第6步：添加数据持久化

**对话：**

```
用户：使用 localStorage 实现数据持久化，让待办事项在页面刷新后依然保存
```

### 第7步：运行和测试

**对话：**

```
用户：帮我运行项目，并在浏览器中测试所有功能
```

**OpenCode 执行：**

```bash
npm start
```

---

## 实战案例2：开发一个 Node.js API 服务

### 第1步：项目初始化

```bash
mkdir user-api
cd user-api
opencode
```

**对话：**

```
用户：创建一个 Node.js + Express + TypeScript 的用户管理 API，包括：
1. 用户注册和登录
2. JWT 认证
3. CRUD 操作
4. 数据验证
5. 错误处理
```

### 第2步：设置项目结构

**OpenCode 创建的目录结构：**

```
user-api/
├── src/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── utils/
├── package.json
├── tsconfig.json
└── README.md
```

### 第3步：实现用户模型

**对话：**

```
用户：创建用户模型，包含 email、password、name 字段，使用 bcrypt 加密密码
```

### 第4步：实现认证中间件

**对话：**

```
用户：创建 JWT 认证中间件，验证 token 并提取用户信息
```

### 第5步：实现 API 路由

**对话：**

```
用户：实现以下 API 端点：
POST /api/auth/register - 用户注册
POST /api/auth/login - 用户登录
GET /api/users/profile - 获取用户信息
PUT /api/users/profile - 更新用户信息
DELETE /api/users/profile - 删除用户账户
```

### 第6步：添加输入验证

**对话：**

```
用户：使用 joi 或 express-validator 添加输入验证
```

---

## 实战案例3：开发一个 Python 数据分析项目

### 第1步：项目初始化

```bash
mkdir data-analysis
cd data-analysis
opencode
```

**对话：**

```
用户：创建一个数据分析项目，分析销售数据，包括：
1. 数据清洗和预处理
2. 探索性数据分析
3. 数据可视化
4. 生成报告
```

### 第2步：数据加载和清洗

**对话：**

```
用户：使用 pandas 加载 CSV 文件 sales_data.csv，进行数据清洗，处理缺失值和异常值
```

### 第3步：数据分析和可视化

**对话：**

```
用户：分析以下内容：
1. 月度销售趋势
2. 热销产品 Top 10
3. 客户地理分布
4. 使用 matplotlib 和 seaborn 创建可视化图表
```

---

## 常用对话模板

### 功能开发模板

```
用户：实现 [具体功能]，要求：
1. 功能描述
2. 技术要求
3. 性能指标
4. 用户体验要求
```

### Bug 修复模板

```
用户：修复以下 bug：
[错误信息或问题描述]
重现步骤：
1. 步骤1
2. 步骤2
预期结果：
实际结果：
```

### 代码审查模板

```
用户：审查以下代码：
[粘贴代码]
检查要点：
1. 代码质量
2. 性能优化
3. 安全问题
4. 最佳实践
```

### 学习请求模板

```
用户：我想学习 [技术主题]，请：
1. 解释核心概念
2. 提供简单示例
3. 说明最佳实践
4. 推荐学习资源
```

---

## 进阶技巧

### 1. 上下文管理

- 在同一会话中保持话题连贯
- 引用之前的对话内容
- 逐步构建复杂功能

### 2. 迭代开发

- 先实现基础版本
- 逐步添加功能
- 持续优化和重构

### 3. 错误处理

- 遇到错误时详细描述问题
- 提供错误信息和重现步骤
- 请求具体解决方案

### 4. 代码质量

- 要求代码注释和文档
- 请求单元测试
- 确保代码规范

---

## 总结

通过以上实战案例，你可以看到使用 OpenCode 开发项目的完整流程：

1. **明确需求** - 清晰描述项目目标
2. **分步实现** - 将复杂功能拆分为小步骤
3. **持续对话** - 通过对话逐步完善项目
4. **测试验证** - 及时测试和修复问题
5. **优化完善** - 持续改进代码质量

记住：OpenCode 是你的编程助手，保持清晰的沟通和明确的指令，就能高效完成项目开发！
