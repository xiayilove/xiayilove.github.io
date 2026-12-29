var posts=["2026/12/28/我的第二篇文章/","2026/12/27/我的第一篇技术博客/","2026/12/26/hello-world/"];function toRandomPost(){
    pjax.loadUrl('/'+posts[Math.floor(Math.random() * posts.length)]);
  };