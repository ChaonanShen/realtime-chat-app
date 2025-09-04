### client 端基本搭建

创建 vite 项目 npm create vite@latest realtime-chat-app -- --template react-ts

按照https://ui.shadcn.com/docs/installation/vite安装component库

```bash
npm install react-router-dom
npm install axios
npm install zustand
npm install react-icons
npm install react-lottie
npm install emoji-picker-react -- 表情包
npm install socket.io-client
npm install moment
```

建立 pages 目录，里面有 auth profile chat 分别代码登录认证、选头像、聊天界面，里面都有个 index.jsx 写页面

Router 让所有页面都先转到 auth 认证页面

（安装 Tailwind CSS IntelliSense 的 vscode 插件，方便显示一些内容）

多用用 vscode 的 toggle word wrap 自动换行功能

shadcn 库里的 tabs 正好用于认证

```bash
npx shadcn@latest add tabs # 像是创建个菜单
npx shadcn@latest add input
npx shadcn@latest add sonner # 跳出一个弹窗
npx shadcn@latest add avatar
npx shadcn@latest add tooltip
npx shadcn@latest add dialog
npx shadcn@latest add scroll-area
npx shadcn@latest add command badge # https://shadcnui-expansions.typeart.cc/docs/multiple-selector#google_vignette
```

记得都要导入！

command/badge 组件是为了装 MultipleSelector 组件
![安装command badge包可能出的问题](command-badge-problem.png)
https://shadcnui-expansions.typeart.cc/docs/multiple-selector \
这个组件能选择多个物品，比如建群时先返回所有联系人，然后能选中一批人

Tabs 是点一下切换内容的，比如 Login 和 Signup 切换下界面，不是那种 Button，Button 是处理点击事件 - Tabs 似乎就是不同的菜单

总体上有 auth profile chat 三个页面（src/pages）

注册 登录逻辑梳理

zustand 状态管理库，方便在各个组件、文件之间共享状态 \
 共享用户登录信息 userInfo \
 与某人/某群组消息记录

页面刷新的处理，甚至是需要给服务端发请求看看 jwt token 是否正确

除了 signup/login 之外，其他请求都要加上 withCredentials，也即加上了 jwt token 让 server 端能认证身份

```js
const response = await apiClient.post(
  LOGIN_ROUTE,
  { email, password },
  { withCredentials: true }
);
```

聊天界面 \
两大部分，左边联系人列表 contact-container、右边消息界面 chat-container \
消息界面中主要三部分，chat-header 是顶部显示会话上下文信息和常用操作 message-bar 是底部输入框 中间就是消息展示区域 message-container

联系人列表 contact-container 最上边是 logo，最下边是 profile 和 edit profile/logout 两个 button

contact-container 在 server 端的 route/controller 专门设置个新文件

contact-container 的 direct message 部分 \
 先设置个 search contact 功能，能够访问到 firstName/lastName 或者 email 中包含搜索字段的联系人 - server 端就是在 mongodb 中进行 regex 匹配查找 \
 找到的所有用户按列表展示 （复用之前 profile 中 Avatar 设置，显示头像/名字等信息 - 这个多次复用的组件应该拿出来）

查看下载进度条一个小技巧，在 chrome 中设置速度为 3G，这样小文件也能上传下载一定时间
![alt text](change-network-speed.png)

### server 端基本搭建

里面加个 package.json
npm init --yes \
npm i express dotenv cors cookie-parser mongoose bcrypt jsonwebtoken multer socket.io \
之后还有一些细碎的小修改

用 express 等搭建服务器的过程，让人感觉这套框架很成熟（毕竟流程比较固定，甚至很多业务都比较固定）

安全提示，重要信息放在.env 中，.env 也要放入.gitignore 中

sonner 用于跳出弹窗，提示一些失败或成功消息，比如注册失败/成功

客户端直接 npm run dev 运行，服务端 npx nodemon index.js 允许修改后自动重启服务端

静态资源托管

处理聊天消息传递 - socket.io
之前的用户登录、编辑 profile、选择聊天用户等都是离散的、非连续的、单向半双工的请求-响应模式（只能客户端主动发起，较低频）\
但实时消息传递里时效性和效率很重要，并且需要服务器主动向客户端发送消息 —— 需要 socket.io 这种持久连接方式（优先尝试 websocket，不支持则自动降级为 http 长轮询），还有心跳机制检测连接状态、支持自动重连

存储所有消息的表 Message(sender(id), recipient(id), msgType(text or file), content/fileUrl, timestamp)

如果双方用户都在线，服务端直接传送，客户端解析并展示消息 \
用户刚打开跟某个好友的面板，先在服务端检索得到双方所有历史消息并展示(这步一个 http 请求实现，实时消息用 socket.io)

注意 socket.io（client 端 SocketContext.tsx 和 server 端 socket.js 等） \
这些都只处理当前打开的好友界面或者群组界面的实时消息，其他未打卡的界面的消息目前不会直接显示 —— 未来可以增加实时消息提醒功能 \
目前就是打开某个好友/群组界面，然后 http 获取历史消息，并且这之后实时消息通过 socket.io 接收

### 本地开发

client npm run dev \
server npx nodemon index.js 修改后自动重启服务器

### 云端部署

在阿里云轻量应用服务器上尝试 \
先安装 nodejs mongodb 这些环境(阿里云 OS 用 yum，注意 nodejs 要 20 版本以上) \
然后 server 端.env 里 ORIGIN 里的 localhost 改成公有 ip \
部署的时候把生成 cookie 里 secure/sameSite 选项都去除（具体原因还未知），注意要修改.env 中的 ip 地址 \
npm run dev 运行后端，npx vite --host 运行前端 \
然后本地浏览器连接前端的 ip:port 即可

理解下整个过程，本地浏览器发送出一个请求，前端生成一个 html 然后返回，本地拿这个 html 渲染

### 一些库的使用

#### axios 库 http 请求

```js
const apiClient = axios.create({ baseURL: HOST });

// ---------- 客户端get请求 ----------
const response = await apiClient.get(GET_MESSAGES_ROUTE, {
  withCredentials: true,
  params: { id: id },
});
// 服务端处理get请求
const messagesRoutes = Router();
messagesRoutes.get("/get-messages", verifyToken, getMessages);
/*
const getMessages = async (request, response, next)中，通过request.query.id获取参数
*/

// ---------- 客户端post请求 ----------
const response = await apiClient.post(
  UPDATE_PROFILE_ROUTE,
  { firstName, lastName, color: selectedColor },
  { withCredentials: true }
);
// 服务端处理post请求
/*
const updateProfile = async (request, response, next)中，通过request.body.color获取参数
*/
```

http get 请求带参数的两种方式，一种是 getMessages 里实现的 client 端加上参数{params: xxx}然后 server 端通过 request.query.xxx 获取；一种是 getChannelMessages 里实现的在 url 加上参数

#### mongodb 使用

mongodb NoSQL 一条数据记录是 document 文档(类比 SQL 的 row 行)，一组文档的容器 collection 集合(类比 SQL 的 Table 表)，一组集合的容器叫 database(和 SQL 一样) field 字段(SQL 中的 column 列) \
格式类似 JSON，key-value 对 \
灵活的字段，同一 Collection 中不同 document 可以有不同的字段集(没有 SQL 数据库那样必须有严格的 schema)，可以任意添加新的字段（不需要像 SQL 数据库那样修改 schema 需要先改变表结构）\
\_id 字段(ObjectId)作为每个 document 的唯一主键，自动生成(也可自己指定一个唯一字段)

aggregation pipeline 是通过一系列有序阶段对数据进行处理 \
$match过滤文档 $group分组，并对每组数据使用$sum/$avg等计算统计 $sort/$skip/$limit
$lookup 执行左外连接，关联同一数据库中另一个集合

## 一些能继续改进的

设置好友，好友之间消息会实时提醒，但依然是所有人都能直接发送消息，在 searchContact 中依然能检索到所有人

给群能设置头像

给群添加新成员

新的未读消息提醒 - 大概想法是，每个 channel/contact，都对应个计数，只要有实时消息(SocketContext.tsx 中处理)，就修改计数并重新渲染

## 一些问题处理记录

最开始 auth 页面显示出了很大问题，后来发现其实都是细微语法问题，比如 className 写成 clasName，比如 Tabs 类导入方式不正确 \
这些其实 ctrl+shift+i 看网页的错误消息就能知道问题！不能只看代码！（一开始还以为遇到啥配置问题、版本兼容问题，差点放弃）

奇怪的问题，明明 client 默认是 5173 端口，但是 5174 端口却也能访问网页？？但是因为 server 端 cors 只允许 5173，所以 5174 端口发送请求会被拦截

待解决的问题，登录密码错误、注册 email 重复，这两个问题似乎 client 都没法直接接收，都会让 axios 报错？ - 没关系，直接 try-catch 语句中处理

路由这部分 手误写错两个地方查错好久：1、前端 fetchUserInfo 用 get，后端却注册成 post，导致连不通 2、登录后本来直接跳到 chat，但没设置 profile 就先设置，但是我把跳转到 profile 错写成跳转到 auth，结果形成了一次神奇的 chat-auth 无限循环 \
还是得仔细呐！

注意 mongodb 查询 findOne findById 两个原生函数 \
findOne({email: email})就是根据 email 去查询（这 email 得是 unique 属性）ES6 简写允许当变量名和属性名相同时只写查询对象，所以可以简写成 findOne({email}) \
但 findById(userId)直接传入一个字符串/ObjectId 即可，写 findById({userId})反而成了 findById({userId: userId})，会让 mongoose 试图把{userId: "xxx"}转换为一个 ObjectId，导致失败 —— js 中函数参数有没有{}有区别呐，有{}就成了传入一个对象，没{}就只是传入一个值

这个 maxAge 时效的问题，缩小了但是 jwt token 一直是不变的，那不是没效果

有个重大信息泄露问题：退出聊天后，换一个人登录，发现上一个聊天面板还在！所以要退出后自动关闭聊天面板，或者登录后自动把面板换成空的 - 是什么引起的，登录后 useAppStore 里的内容不应该都是空的吗

现在测试的几个问题：\
似乎 logout 后就不能登录了？？ - 似乎是两个老账号有这个问题，新账号没这么问题，准确说是加入 logout 前登录并设置 profile 的账号会出问题 - 原作者似乎也有这问题，他注册了个新账号就不管了，或许我也把旧帐号删除就好了 \
似乎第一次登录账号，在 profile 中选择图片后不能立刻显示 - 这个问题似乎是 profileSetup 逻辑问题，只要先修改好 firstName/lastName，云端 profileSetup 才为 true，这样上传图像才能本地显示 \
在 chrome 上 login 居然没有显示密码按钮，但是 edge 上有 - edge 上也是偶尔有偶尔无 \
似乎同一个 instance，每个请求都执行了两次，感觉很奇怪 比如很多 useEffect 语句都搞了两次，这正常吗 - 在大多数情况下 RESTful API(除了 HTTP 的 post/patch 会创建/更新资源外)都是幂等的所以多次调用跟一次调用一样 —— 但是用到 post/patch 地方就完了，比如创建群，一下子就创建了两个，完蛋 - 有时候又这问题了

## 一些更远的问题

比如现在每个 http 请求基本都要访问下 mongodb 数据库，肯定不能接收，得有缓存 - 这个怎么做，有啥成熟框架 - 怎么加上缓存的？应该要用某种对业务代码影响较小的办法处理吧

![alt text](features.png)
