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




注册 登录逻辑梳理

zustand状态管理库，方便在各个组件、文件之间共享状态，比如共享用户登录信息userInfo

页面刷新的处理，甚至是需要给服务端发请求看看jwt token是否正确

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

待解决的问题，登录密码错误、注册email重复，这两个问题似乎client都没法直接接收，都会让axios报错？ - 没关系，直接try-catch语句中处理

路由这部分 手误写错两个地方查错好久：1、前端fetchUserInfo用get，后端却注册成post，导致连不通 2、登录后本来直接跳到chat，但没设置profile就先设置，但是我把跳转到profile错写成跳转到auth，结果形成了一次神奇的chat-auth无限循环 \
还是得仔细呐！

注意mongodb查询 findOne findById两个原生函数 \
findOne({email: email})就是根据email去查询（这email得是unique属性）ES6简写允许当变量名和属性名相同时只写查询对象，所以可以简写成findOne({email}) \
但findById(userId)直接传入一个字符串/ObjectId即可，写findById({userId})反而成了findById({userId: userId})，会让mongoose试图把{userId: "xxx"}转换为一个ObjectId，导致失败 —— js中函数参数有没有{}有区别呐，有{}就成了传入一个对象，没{}就只是传入一个值

这个maxAge时效的问题，缩小了但是jwt token一直是不变的，那不是没效果