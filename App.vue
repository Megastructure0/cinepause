<script>
import db from "./utils/database.js";
export default {
  onLaunch: function () {
    db.init("site");
    db.init("setting");
  },
  onShow: function () {},
  onHide: function () {},
};
</script>

<style lang="scss">
@import "uview-ui/index.scss";

page,
uni-page-body,
body {
  background-color: #0a0b0e;
}

page {
  color: $cp-text;
  font-size: 28rpx;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC",
    "HarmonyOS Sans SC", "Helvetica Neue", "Microsoft YaHei", sans-serif;
  -webkit-font-smoothing: antialiased;
}

view,
text,
image,
input,
scroll-view {
  box-sizing: border-box;
}

image {
  display: block;
}

input,
textarea {
  background-color: transparent;
  outline: none;
}

/* 页面基础容器 */
.cp-page {
  min-height: 100vh;
  background-color: $cp-bg;
  color: $cp-text;
  overflow-x: hidden;
}

/* 状态栏占位 */
.status-bar {
  height: var(--status-bar-height);
  width: 100%;
}

/* 文字工具 */
.cp-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cp-clamp-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

/* 深色 Toast（覆盖 uView 默认浅色底） */
.u-toast {
  background-color: rgba(28, 31, 39, 0.96) !important;
  color: #f4f0e6 !important;
  border: 1rpx solid rgba(244, 240, 230, 0.1);
  box-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.45);
}
</style>