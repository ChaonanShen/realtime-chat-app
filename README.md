### client端基本搭建
创建vite项目 npm create vite@latest realtime-chat-app -- --template react-ts

按照https://ui.shadcn.com/docs/installation/vite安装component库

npm install react-router-dom \
npm install axios \
npm install zustand

建立pages目录，里面有auth profile chat分别代码登录认证、选头像、聊天界面，里面都有个index.jsx写页面

Router让所有页面都先转到auth认证页面

（安装Tailwind CSS IntelliSense的vscode插件，方便显示一些内容）

多用用vscode的toggle word wrap自动换行功能

shadcn库里的tabs正好用于认证 \
npx shadcn@latest add tabs -- 像是创建个菜单\
npx shadcn@latest add input \
npx shadcn@latest add sonner -- 跳出一个弹窗 \
记得都要导入！

Tabs是点一下切换内容的，比如Login和Signup切换下界面，不是那种Button，Button是处理点击事件 - Tabs似乎就是不同的菜单

zustand状态管理库，方便在各个组件、文件之间共享状态

### server端基本搭建
里面加个package.json
npm init --yes \
npm i express dotenv cors cookie-parser mongoose bcrypt jsonwebtoken \
之后还有一些细碎的小修改

用express等搭建服务器的过程，让人感觉这套框架很成熟（毕竟流程比较固定，甚至很多业务都比较固定）

安全提示，重要信息放在.env中，.env也要放入.gitignore中

sonner用于跳出弹窗，提示一些失败或成功消息，比如注册失败/成功


## 一些问题处理记录
最开始auth页面显示出了很大问题，后来发现其实都是细微语法问题，比如className写成clasName，比如Tabs类导入方式不正确 \
这些其实ctrl+shift+i看网页的错误消息就能知道问题！不能只看代码！（一开始还以为遇到啥配置问题、版本兼容问题，差点放弃）

奇怪的问题，明明client默认是5173端口，但是5174端口却也能访问网页？？但是因为server端cors只允许5173，所以5174端口发送请求会被拦截

待解决的问题，登录密码错误、注册email重复，这两个问题似乎client都没法直接接收，都会让axios报错？