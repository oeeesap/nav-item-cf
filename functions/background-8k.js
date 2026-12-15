// 8K 背景已改外链，此处仅兼容旧地址重定向（原大文件导致 Pages 部署失败，已移除）
export function onRequest() {
  return Response.redirect('https://wallpaperbat.com/img/389651-space-universe-blue-nebula-outer-space-darkness-stars-glow.jpg', 302);
}
